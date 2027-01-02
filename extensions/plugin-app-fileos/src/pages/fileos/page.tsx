"use client";

import { useEffect } from "react";

/**
 * Sends the browser straight to FileOS Cloud at https://fileos-cloud.kylegibson.workers.dev. This address exists only so the app
 * grid can hold a tile for it: Mailflare's build refuses a tile whose address is not one of
 * its own (local change, LOCAL-CHANGES.md §8).
 */
export default function FileOSCloudPage() {
	useEffect(() => {
		window.location.replace("https://fileos-cloud.kylegibson.workers.dev");
	}, []);
	return null;
}
