import { definePlugin } from "@mailflare/plugin-sdk";

/**
 * The EtherCalc tile (local change, LOCAL-CHANGES.md §8): one screen that sends the browser to
 * https://ethercalc.kylegibson.net, so the app grid can hold a tile for an app Mailflare cannot serve itself.
 */
export default definePlugin({
	id: "app-ethercalc",
	version: "1.0.0",
	mailflare: ">=0.5.0",
	name: "EtherCalc",
	description: "Shared spreadsheets, edited together live.",
	capabilities: [],
});
