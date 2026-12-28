# Local changes to this fork

Changes Kyle asked for on top of upstream Mailflare. The Admin update flow
replaces this tree with upstream's newest release, which wipes these changes;
re-apply them after each update. (First applied on v0.5.8 on 2026-12-10,
wiped by the v0.6.0 update on 2026-12-11 and re-applied the same day, wiped
again by the v0.6.5 update on 2026-12-27; status per change below.)

## 1. Tighter message list (2026-12-10) — carried on v0.6.5 by vendoring the plugin (2026-12-28)

Compact message rows at two lines (sender + time, subject):

- Removed the preview/snippet line (third line) from the compact row, and
  the now-unused preview value computed for it.
- Row vertical padding py-3 -> py-1.5.
- Subject line top margin mt-1 -> mt-0.

File: packages/plugin-app-email/src/system/components/messages/message-folder-page.tsx
(the wide desktop row is untouched; it is already a single line).

Why a vendored plugin: since v0.6.5 the message list lives in the
app-email plugin (coworkinc/plugin-app-email), /packages/ is gitignored,
and the build normally downloads each plugin fresh at the version pinned
in mailflare.config.json — no fork file carries the edit. Kyle approved
vendoring the plugin on 2026-12-28.

How the vendored copy survives the build: the whole plugin at the pinned
release (tag v1.0.3, commit f0e215073a8313c24a7858b1eb663f5c8a4e486c) is
committed at packages/plugin-app-email, byte-identical to upstream except
the one file above. scripts/fetch-plugins.mjs downloads a plugin only
when the folder is missing or its package.json disagrees with the pin;
a folder whose version equals the pin (1.0.3) and whose
mailflare.repository matches (coworkinc/plugin-app-email) is left in
place, and the resolver then builds from that folder. Verified locally
with the build's own fetch step on 2026-12-28: the other twelve plugins
downloaded, this one was left untouched. Do not put a .git inside the
vendored folder (git cannot carry a .git path, and none is needed).

After each upstream update, check this change explicitly:

- If the update replaces the tree, the vendored folder is wiped with it;
  restore packages/plugin-app-email from the pre-update commit.
- If mailflare.config.json ever pins app-email to a version other than
  1.0.3, the build will replace the vendored folder with the fresh
  download and the tight list silently reverts. Re-vendor the new pinned
  release and re-apply the edit above instead of just bumping the
  vendored package.json version.

## 2. Second inbox switcher beside the search field (2026-12-10) — dropped

Removed on 2026-12-11 at Kyle's word. Do not re-add.

## 3. Upgrade button removed (2026-12-10) — re-applied on v0.6.5, 2026-12-27

File: src/components/license-indicator.tsx

- The component now renders nothing, so the UPGRADE pill no longer appears
  in the dashboard, admin, calendar or drive headers. The "Powered by
  Mailflare" version text in the sidebar is untouched. Asked for by Kyle on
  2026-12-10.
