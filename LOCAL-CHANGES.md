# Local changes to this fork

Changes Kyle asked for on top of upstream Mailflare. The Admin update flow
replaces this tree with upstream's newest release, which wipes these changes;
re-apply them after each update. (First applied on v0.5.8 on 2026-12-10,
wiped by the v0.6.0 update on 2026-12-11 and re-applied the same day, wiped
again by the v0.6.5 update on 2026-12-27; status per change below.)

## 1. Tighter message list (2026-12-10) — NOT carried on v0.6.5

Was: compact message rows at two lines (sender + time, subject) — preview
line removed, row padding py-3 -> py-1.5, subject margin mt-1 -> mt-0, in
the message folder page's compact row.

Why it is not carried: through v0.6.0 the fork tracked the email plugin's
code under packages/plugin-app-email and the edit lived there. v0.6.5
abolished that: /packages/ is gitignored and the build downloads each
plugin fresh at the version pinned in mailflare.config.json, so there is
no fork file left to edit — the plugin's own message-folder-page.tsx still
ships py-3 / mt-1 / the preview line. Carrying this change now would mean
forking or vendoring the plugin itself, a bigger step that needs Kyle's
own go-ahead. The list is back to the taller three-line rows until then.

## 2. Second inbox switcher beside the search field (2026-12-10) — dropped

Removed on 2026-12-11 at Kyle's word. Do not re-add.

## 3. Upgrade button removed (2026-12-10) — re-applied on v0.6.5, 2026-12-27

File: src/components/license-indicator.tsx

- The component now renders nothing, so the UPGRADE pill no longer appears
  in the dashboard, admin, calendar or drive headers. The "Powered by
  Mailflare" version text in the sidebar is untouched. Asked for by Kyle on
  2026-12-10.
