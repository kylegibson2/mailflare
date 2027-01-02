"use client";

import { useEffect } from "react";

/**
 * Sends the browser straight to NoteCraft at https://notecraft.kylegibson.net. This address exists only so the app
 * grid can hold a tile for it: Mailflare's build refuses a tile whose address is not one of
 * its own (local change, LOCAL-CHANGES.md §8).
 */
export default function NoteCraftPage() {
	useEffect(() => {
		window.location.replace("https://notecraft.kylegibson.net");
	}, []);
	return null;
}
