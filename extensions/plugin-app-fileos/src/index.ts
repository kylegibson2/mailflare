import { definePlugin } from "@mailflare/plugin-sdk";

/**
 * The FileOS Cloud tile (local change, LOCAL-CHANGES.md §8): one screen that sends the browser to
 * https://fileos-cloud.kylegibson.workers.dev, so the app grid can hold a tile for an app Mailflare cannot serve itself.
 */
export default definePlugin({
	id: "app-fileos",
	version: "1.0.0",
	mailflare: ">=0.5.0",
	name: "FileOS Cloud",
	description: "Files in FileOS Cloud.",
	capabilities: [],
});
