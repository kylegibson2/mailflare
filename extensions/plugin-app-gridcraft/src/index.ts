import { definePlugin } from "@mailflare/plugin-sdk";

/**
 * The GridCraft tile (local change, LOCAL-CHANGES.md §8): one screen that sends the browser to
 * https://gridcraft.kylegibson.net, so the app grid can hold a tile for an app Mailflare cannot serve itself.
 */
export default definePlugin({
	id: "app-gridcraft",
	version: "1.0.0",
	mailflare: ">=0.5.0",
	name: "GridCraft",
	description: "Spreadsheets in the GridCraft editor.",
	capabilities: [],
});
