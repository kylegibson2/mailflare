import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { meetingLinks } from "@/db/schema";
import { requireSessionUser } from "@/lib/api/auth";
import { appGate } from "@/lib/apps/gate";
import { hasValidSessionMutationOrigin } from "@/lib/auth/origin";
import { getEnv } from "@/lib/cloudflare";
import { findPlugin } from "@/lib/plugins/host";
import { createPluginSettings } from "@/lib/plugins/settings";

/**
 * The note-taker for a call (local change, LOCAL-CHANGES.md §7). A separate Worker
 * (mailflare-notes-agent) joins the room as a visible participant named "Jerry — notes"
 * and transcribes what is said. This route is the bridge: it mints the agent's
 * RealtimeKit token with the same account credential the video provider uses, then
 * tells the agent Worker to join, leave, or report on a room.
 *
 * Set NOTES_AGENT_URL and NOTES_AGENT_KEY on this Worker to enable it. While either
 * is missing, GET answers `configured: false` and the Calls page hides its buttons.
 */

const AGENT_NAME = "Jerry — notes";
const AGENT_PRESET = "agent";

type AgentConfig = { url: string; key: string };

function agentConfig(env: CloudflareEnv): AgentConfig | null {
	const source = env as unknown as Record<string, string | undefined>;
	const url = (source.NOTES_AGENT_URL ?? "").trim().replace(/\/+$/, "");
	const key = (source.NOTES_AGENT_KEY ?? "").trim();
	return url && key ? { url, key } : null;
}

async function agentCall(env: CloudflareEnv, roomId: string, suffix: "agent" | "notes", init: RequestInit): Promise<Response> {
	const config = agentConfig(env);
	if (!config) throw new Error("The note-taker is not set up.");
	return fetch(`${config.url}/meetings/${encodeURIComponent(roomId)}/${suffix}`, {
		...init,
		headers: { "X-Agent-Key": config.key, "Content-Type": "application/json" },
	});
}

async function readNotes(env: CloudflareEnv, roomId: string): Promise<{ connected: boolean; count: number }> {
	const response = await agentCall(env, roomId, "notes", { method: "GET" });
	if (!response.ok) throw new Error(`The note-taker answered ${response.status}.`);
	const notes = (await response.json()) as { connected?: unknown; count?: unknown };
	return { connected: notes.connected === true, count: typeof notes.count === "number" ? notes.count : 0 };
}

/** One of the account's ready rooms, with the provider's room id the note-taker joins by. */
async function roomFor(env: CloudflareEnv, userId: string, linkId: string) {
	const [row] = await getDb(env)
		.select({ id: meetingLinks.id, provider: meetingLinks.provider, providerRoomId: meetingLinks.providerRoomId, status: meetingLinks.status })
		.from(meetingLinks)
		.where(and(eq(meetingLinks.id, linkId), eq(meetingLinks.userId, userId)))
		.limit(1);
	return row && row.status === "ready" && row.providerRoomId ? row : null;
}

/** The agent's RealtimeKit token: reuse its participant in the room, or add it with the agent preset. */
async function mintAgentToken(env: CloudflareEnv, roomId: string): Promise<string> {
	const source = env as unknown as Record<string, string | undefined>;
	const accountId = (source.CF_ACCOUNT_ID ?? "").trim();
	const token = (source.CF_VIDEO_TOKEN ?? "").trim() || (source.CF_TOKEN ?? "").trim();
	const plugin = findPlugin("calls-cloudflare");
	const saved = plugin ? await createPluginSettings(env, plugin).get().catch(() => ({}) as Record<string, unknown>) : {};
	const appId = (source.CF_VIDEO_APP_ID ?? "").trim() || (typeof saved.appId === "string" ? saved.appId.trim() : "");
	if (!accountId || !token || !appId) throw new Error("Cloudflare video is not set up, so the note-taker cannot join.");
	const base = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/realtime/kit/${encodeURIComponent(appId)}`;
	async function call<T>(path: string, init: { method: string; body?: unknown }): Promise<T> {
		const response = await fetch(`${base}${path}`, {
			method: init.method,
			headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
			body: init.body === undefined ? undefined : JSON.stringify(init.body),
		});
		const body = (await response.json().catch(() => null)) as { success?: boolean; data?: T; errors?: { message?: string }[] } | null;
		if (!response.ok || body?.success === false) throw new Error(body?.errors?.[0]?.message ?? `Cloudflare answered ${response.status}.`);
		return (body?.data ?? {}) as T;
	}
	const listed = await call<unknown>(`/meetings/${encodeURIComponent(roomId)}/participants`, { method: "GET" });
	const participants = (Array.isArray(listed) ? listed : []) as { id?: unknown; name?: unknown; preset_name?: unknown }[];
	const agent = participants.find((p) => p.preset_name === AGENT_PRESET || p.name === AGENT_NAME);
	if (agent && typeof agent.id === "string") {
		const refreshed = await call<{ token?: unknown }>(`/meetings/${encodeURIComponent(roomId)}/participants/${encodeURIComponent(agent.id)}/token`, { method: "POST" });
		if (typeof refreshed.token === "string") return refreshed.token;
		throw new Error("Cloudflare did not return a note-taker token.");
	}
	const created = await call<{ token?: unknown }>(`/meetings/${encodeURIComponent(roomId)}/participants`, {
		method: "POST",
		body: { name: AGENT_NAME, preset_name: AGENT_PRESET, custom_participant_id: `agent-${roomId}` },
	});
	if (typeof created.token === "string") return created.token;
	throw new Error("Cloudflare did not return a note-taker token.");
}

/** The note-taker's state for one of the account's calls: `GET ?id=<call id>`. */
async function getHandler(request: Request) {
	const env = getEnv();
	const auth = await requireSessionUser(env, request);
	if (auth.error) return auth.error;
	const linkId = new URL(request.url).searchParams.get("id");
	if (!linkId) return Response.json({ error: "id is required" }, { status: 400 });
	if (!agentConfig(env)) return Response.json({ configured: false, connected: false, count: 0 }, { headers: { "Cache-Control": "no-store" } });
	const row = await roomFor(env, auth.user.id, linkId);
	if (!row) return Response.json({ error: "Call not found" }, { status: 404 });
	try {
		const notes = await readNotes(env, row.providerRoomId as string);
		return Response.json({ configured: true, ...notes }, { headers: { "Cache-Control": "no-store" } });
	} catch {
		return Response.json({ configured: true, connected: false, count: 0, unreachable: true }, { headers: { "Cache-Control": "no-store" } });
	}
}

/** Adds the note-taker to one of the account's calls: `POST { id }`. */
async function postHandler(request: Request) {
	const env = getEnv();
	const auth = await requireSessionUser(env, request);
	if (auth.error) return auth.error;
	if (!hasValidSessionMutationOrigin(request)) return Response.json({ error: "Invalid origin" }, { status: 403 });
	if (!agentConfig(env)) return Response.json({ error: "The note-taker is not set up." }, { status: 409 });
	const body = (await request.json().catch(() => null)) as { id?: unknown } | null;
	if (typeof body?.id !== "string") return Response.json({ error: "id is required" }, { status: 400 });
	const row = await roomFor(env, auth.user.id, body.id);
	if (!row) return Response.json({ error: "Call not found" }, { status: 404 });
	if (row.provider !== "cloudflare") return Response.json({ error: "The note-taker only joins Cloudflare calls." }, { status: 400 });
	const roomId = row.providerRoomId as string;
	try {
		const token = await mintAgentToken(env, roomId);
		// The start answer can be cut short even when the agent did join; the notes read below is the proof.
		await agentCall(env, roomId, "agent", { method: "POST", body: JSON.stringify({ token }) }).catch(() => undefined);
		let notes = { connected: false, count: 0 };
		for (let attempt = 0; attempt < 4; attempt++) {
			if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, 1500));
			notes = await readNotes(env, roomId).catch(() => notes);
			if (notes.connected) break;
		}
		if (!notes.connected) return Response.json({ error: "The note-taker did not connect. Try again." }, { status: 502 });
		return Response.json({ configured: true, ...notes }, { headers: { "Cache-Control": "no-store" } });
	} catch (error) {
		return Response.json({ error: error instanceof Error ? error.message : "The note-taker could not join." }, { status: 502 });
	}
}

/** Removes the note-taker from one of the account's calls: `DELETE ?id=<call id>`. */
async function deleteHandler(request: Request) {
	const env = getEnv();
	const auth = await requireSessionUser(env, request);
	if (auth.error) return auth.error;
	if (!hasValidSessionMutationOrigin(request)) return Response.json({ error: "Invalid origin" }, { status: 403 });
	if (!agentConfig(env)) return Response.json({ error: "The note-taker is not set up." }, { status: 409 });
	const linkId = new URL(request.url).searchParams.get("id");
	if (!linkId) return Response.json({ error: "id is required" }, { status: 400 });
	const row = await roomFor(env, auth.user.id, linkId);
	if (!row) return Response.json({ error: "Call not found" }, { status: 404 });
	await agentCall(env, row.providerRoomId as string, "agent", { method: "DELETE" }).catch(() => undefined);
	return new Response(null, { status: 204 });
}

export const GET = appGate("app-calls", getHandler);
export const POST = appGate("app-calls", postHandler);
export const DELETE = appGate("app-calls", deleteHandler);
