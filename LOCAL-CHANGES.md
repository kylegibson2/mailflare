# Local changes to this fork

Changes Kyle asked for on top of upstream Mailflare. Mailflare auto-update
is ON in this install: every upstream release lands on its own and replaces
this tree, which wipes every change below (it happened on 2026-12-11 with
v0.6.0, on 2026-12-27 with v0.6.5, and on 2026-12-29 with v0.7.1–v0.7.3).
After each auto-update, check each change and re-carry the ones that are
gone. This file itself is wiped too; restore it from the pre-update commit.

Re-carried onto v0.7.4 on 2027-01-01: the auto-update to v0.7.4 landed
2026-12-31 and wiped the tree again. Every change below was checked
against v0.7.4 and restored — the vendored plugin pins are unchanged
(app-email 1.1.1, app-calls 1.0.2), upstream did not touch the four core
files in §2, §3 and §6 between v0.7.3 and v0.7.4, and the notes-agent
endpoint's core imports all still resolve in v0.7.4.

## 1. Tighter message list (2026-12-10) — carried on v0.7.3 by vendoring the plugin (2026-12-29)

Compact message rows at two lines (sender + time, subject):

- Removed the preview/snippet line (third line) from the compact row, and
  the now-unused preview value computed for it.
- Row vertical padding py-3 -> py-1.5.
- Subject line top margin mt-1 -> mt-0.

File: extensions/plugin-app-email/src/system/components/messages/message-folder-page.tsx
(the wide desktop row is untouched; it is already a single line).

Why a vendored plugin: the message list lives in the app-email plugin
(coworkinc/plugin-app-email) and the build downloads each plugin fresh at
the version pinned in mailflare.config.json — no fork file carries the
edit. Kyle approved vendoring the plugin on 2026-12-28.

How the vendored copy survives the build: the whole plugin at the pinned
release (tag v1.2.0) is committed at extensions/plugin-app-email,
byte-identical to upstream except the one file above. In the build,
scripts/fetch-plugins.mjs adopts a plain folder sitting at
extensions/plugin-<id>: it is renamed to extensions/plugin-app-email@1.2.0,
and because its package.json version equals the pin (1.2.0) and its
mailflare.repository matches (coworkinc/plugin-app-email), nothing is
downloaded over it; the build then uses that folder. Verified locally with
the build's own fetch step on 2026-12-29, the same way as on 2026-12-28.
Do not put a .git inside the vendored folder (git cannot carry a .git
path, and none is needed).

The pin goes with it: mailflare.config.json pins app-email to 1.2.0.
If a future update ever pins app-email to a different version, the build
will download that release fresh and the tight list silently reverts.
Re-vendor the newly pinned release and re-apply the edit above instead of
just bumping the vendored package.json version.

Moved onto app-email 1.2.0 on 2027-01-01, at Kyle's word: upstream v0.7.4
pins app-email 1.2.0, whose headline change is shift-click range select
in the message list. The whole vendored plugin is now the v1.2.0 release
with the same one-file edit re-applied on top, and the
mailflare.config.json pin went 1.1.1 -> 1.2.0 with it, so shift-click
range select is included in this build. The edit applied cleanly:
upstream's 1.2.0 changes to message-folder-page.tsx (the shift-click
handlers and range selection) do not touch the compact-row lines the
edit changes, and the preview value the edit removes is still computed
only for that row (the wide row calls getMessagePreview itself).

## 2. Upgrade button removed (2026-12-10) — re-applied on v0.7.3, 2026-12-29

File: src/components/license-indicator.tsx

- The component now renders nothing, so the UPGRADE pill no longer appears
  in the dashboard, admin, calendar or drive headers. The "Powered by
  Mailflare" version text in the sidebar is untouched. Asked for by Kyle
  on 2026-12-10.

## 3. Admin Branding, Licenses and Accounts entries removed (2026-12-29)

Files: src/app/(admin)/admin/page.tsx, src/components/admin-nav.tsx

- The Branding, Licenses and Accounts cards are removed from the admin
  system page, and their links are removed from the admin sidebar.
  Domains and Admin API keys stay.
- UI removal only: the pages, routes and APIs underneath are untouched,
  and no account or data was changed. Kyle's own profile, security,
  app-password and credential settings live in the user settings area,
  not in the admin Accounts section, and are unaffected.

## 4. Spam filter: switched to SpamML at Kyle's pick (2026-12-29) — supersedes the same-day SpamLite decision

**Override past decision**: §4 as written this morning (2026-12-29,
"SpamLite stays — do not let the config flip it") → reversed the same day
at Kyle's explicit pick ("A. Switch, observe mode first, then score").

mailflare.config.json now names "email-spamml": "0.2.1"; the
"email-spamlite": "0.1.0" entry is removed.

What the switch shelves, deletes nothing: SpamLite's trained tables
(spam_token_stats, spam_reputation, spam_feedback) sit unused by SpamML
(spam_reputation still feeds core's basic sender-history checks), and the
external lookups SpamLite wired in (Spamhaus DQS, abuse.ch URLhaus,
domain age — keys stay saved in app_settings) go dormant, because SpamML
does no external lookups. Scoring after the switch is core basic checks
plus SpamML's signals. Rollback is one commit: restore the
email-spamlite entry, remove email-spamml — training and keys revive
as-is.

SpamML starts in observe mode: a settings record
(plugin_records, plugin_id email-spamml, collection $settings, record
default, data {"mode":"observe"}) was written to D1 before this deploy
landed, so the model counts but moves nothing until the mode is flipped
to score at Kyle's word. Its per-mailbox learner is seeded from the
messages already in MailFlare that Kyle marked (41 spam, 1 ham on
kyle@kylegibson.net; 1 ham on kyle@kylecgibson.dev), written as learned
records in the plugin's own storage shape.

The old trap still applies in reverse: never "align the config to
upstream defaults" casually — whichever spam provider is named here is
a decision, not a side effect.

## 5. Second inbox switcher beside the search field (2026-12-10) — dropped

Removed on 2026-12-11 at Kyle's word. Do not re-add.

## 6. Inbox switcher list sorted by domain, then email (2026-12-29)

At Kyle's word. In src/components/mailbox-selector.tsx the INBOXES list
(otherMailboxes) is sorted by hostname, then by full address, instead of
arriving in creation order. Display order only — the selected mailbox
still sits on top, and nothing else that lists mailboxes changed.

## 7. Add note-taker button on the Calls page (2026-12-29)

At Kyle's pick ("Build the Add note-taker button into the calls page").
Every call on the Calls page gets an "Add note-taker" button. It attaches
the listening agent built on 2026-12-29 (the separate Worker
mailflare-notes-agent, which joins the room as a visible participant
named "Jerry — notes" and transcribes). While the agent is in the room
the button reads "Note-taker on (N)" with a "Remove note-taker" button
beside it; the count is the transcript lines heard so far and refreshes
while it stays on.

Files:

- extensions/plugin-app-calls — the whole app-calls plugin vendored at
  its pinned release (tag v1.0.2), byte-identical to upstream except
  src/pages/calls/page.tsx (the button, a NoteTakerButton component in
  the meeting row) and src/pages/calls/page-utils.ts (the three calls to
  the endpoint below). Same adoption mechanics as §1: the folder's
  package.json version equals the mailflare.config.json pin (1.0.2) and
  its mailflare.repository matches (coworkinc/plugin-app-calls), so the
  build uses the folder and downloads nothing over it. No .git inside.
  If a future update pins app-calls to a different version, re-vendor
  the newly pinned release and re-apply these two file edits.
- src/app/api/calls/notes-agent/route.ts — new core endpoint, behind
  the same session auth and app gate as /api/calls/meetings. GET reports
  the agent's state for one of the account's calls, POST mints the
  agent's RealtimeKit token (the "agent" preset participant, created or
  refreshed through the Cloudflare API with CF_ACCOUNT_ID and
  CF_VIDEO_TOKEN/CF_TOKEN — the same credential the video provider
  uses; the RealtimeKit app id comes from CF_VIDEO_APP_ID or the Calls
  settings, exactly as the provider resolves it) and tells the agent
  Worker to join, DELETE tells it to leave.

The button's labels are plain English in the plugin file, not
language-file keys — this is the fork's own addition.

Enabling it is install state, not code: the endpoint reads
NOTES_AGENT_URL and NOTES_AGENT_KEY from the Worker's variables (set on
the "mailflare" Worker on 2026-12-29, pointing at
mailflare-notes-agent.kylegibson.workers.dev with that Worker's control
key). While either variable is missing the endpoint answers
configured: false and the buttons never render.

## 8. Suite tiles in the app grid (2027-01-01)

Phase 1 of the MailFlare suite plan, at Kyle's pick of the redirect
route (2027-01-01). Mailflare's build refuses an app tile whose address
does not start with "/" (validateApps in
scripts/resolve-plugins-utils.mjs), so a tile cannot point straight at
an outside app, and Kyle declined patching that core check. Instead
each tile is a tiny local app plugin whose only screen sends the
browser on to the real app:

| Tile | Address in Mailflare | Opens |
| --- | --- | --- |
| EtherCalc | /ethercalc | https://ethercalc.kylegibson.net |
| WordCraft | /wordcraft | https://wordcraft.kylegibson.net |
| PdfCraft | /pdfcraft | https://pdfcraft.kylegibson.net |
| NoteCraft | /notecraft | https://notecraft.kylegibson.net |
| GridCraft | /gridcraft | https://gridcraft.kylegibson.net |
| FileOS Cloud | /fileos | https://fileos-cloud.kylegibson.workers.dev |

Files, per app (app-ethercalc shown; the other five are the same shape
with their own id, name, address and target):

- extensions/plugin-app-ethercalc — the whole plugin: package.json,
  icon.png (a generated letter tile), src/index.ts (the plugin
  definition), src/pages.tsx and src/pages/ethercalc/page.tsx — a
  client screen whose only job is window.location.replace to the
  target, so the hop shows no page of its own. menu is true because
  the launcher grid only shows menu apps (plugin-app-launcher renders
  the apps with menu set), so the six tiles also appear in the sidebar
  app list; order 100-105 puts them after the built-in apps.
- mailflare.config.json — one pin per plugin in the community shape,
  "kylegibson2/coworkinc-app-ethercalc": "1.0.0". Each folder's
  package.json version equals its pin and its mailflare.repository
  matches the pin's repository, so the build adopts the folder and
  downloads nothing — those repositories do not exist on GitHub and
  never need to. Same adoption mechanics as §1 and §7. No .git inside.

Re-carry after an auto-update: restore this file, the six folders
under extensions/ (plugin-app-ethercalc, plugin-app-wordcraft,
plugin-app-pdfcraft, plugin-app-notecraft, plugin-app-gridcraft,
plugin-app-fileos) and the six pins in mailflare.config.json; nothing
else. If upstream ever lets a tile point at an https address, these
six plugins can be replaced by direct tiles and this section dropped.
