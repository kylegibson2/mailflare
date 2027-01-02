import { definePlugin } from "@mailflare/plugin-sdk";

/**
 * The PdfCraft tile (local change, LOCAL-CHANGES.md §8): one screen that sends the browser to
 * https://pdfcraft.kylegibson.net, so the app grid can hold a tile for an app Mailflare cannot serve itself.
 */
export default definePlugin({
	id: "app-pdfcraft",
	version: "1.0.0",
	mailflare: ">=0.5.0",
	name: "PdfCraft",
	description: "PDF tools in PdfCraft.",
	capabilities: [],
});
