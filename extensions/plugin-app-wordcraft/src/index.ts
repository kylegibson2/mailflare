import { definePlugin } from "@mailflare/plugin-sdk";

/**
 * The WordCraft tile (local change, LOCAL-CHANGES.md §8): one screen that sends the browser to
 * https://wordcraft.kylegibson.net, so the app grid can hold a tile for an app Mailflare cannot serve itself.
 */
export default definePlugin({
	id: "app-wordcraft",
	version: "1.0.0",
	mailflare: ">=0.5.0",
	name: "WordCraft",
	description: "Documents in the WordCraft editor.",
	capabilities: [],
});
