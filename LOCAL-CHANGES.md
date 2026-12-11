# Local changes to this fork

Changes Kyle asked for on top of upstream Mailflare. The Admin update flow
replaces this tree with upstream's newest release, which wipes these changes;
re-apply them after each update. (First applied on v0.5.8 on 2026-12-10,
wiped by the v0.6.0 update on 2026-12-11, re-applied the same day at the
paths below — v0.6.0 moved the email UI into packages/plugin-app-email.)

## 1. Tighter message list (2026-12-10)

File: packages/plugin-app-email/src/system/components/messages/message-folder-page.tsx,
compact row only (the wide desktop row is already a single line):

- Removed the preview/snippet line (third line) from the compact row, and
  the now-unused preview value computed for it.
- Row vertical padding py-3 -> py-1.5.
- Subject line top margin mt-1 -> mt-0.

Result: each row is two lines (sender + time, subject) at about half the
previous height. Approved by Kyle on 2026-12-10 (he asked for a more compact
email list; Mailflare has no density setting).

## 2. Second inbox switcher beside the search field (2026-12-10)

File: packages/plugin-app-email/src/pages/(dashboard)/layout.tsx

- A second MailboxSelector (the avatar/account menu used to switch inboxes)
  is rendered immediately after the MailSearchInput in the mail header, in
  addition to the original at the far right. Both share the same mailbox
  selection state. Asked for by Kyle on 2026-12-10.

## 3. Upgrade button removed (2026-12-10)

File: src/components/license-indicator.tsx

- The component now renders nothing, so the UPGRADE pill no longer appears
  in the dashboard, admin, calendar or drive headers. The "Powered by
  Mailflare" version text in the sidebar is untouched. Asked for by Kyle on
  2026-12-10.
