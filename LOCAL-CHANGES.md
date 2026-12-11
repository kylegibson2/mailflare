# Local changes to this fork

Changes Kyle asked for on top of upstream Mailflare. The Admin update flow
replaces this tree with upstream's newest release, which wipes these changes;
re-apply them after each update.

## 1. Tighter message list (2026-12-10)

File: src/components/messages/message-folder-page.tsx, compact row only
(the wide desktop row is already a single line):

- Removed the preview/snippet line (third line) from the compact row, and
  the now-unused preview value computed for it.
- Row vertical padding py-3 -> py-1.5.
- Subject line top margin mt-1 -> mt-0.

Result: each row is two lines (sender + time, subject) at about half the
previous height. Approved by Kyle on 2026-12-10 (he asked for a more compact
email list; Mailflare has no density setting).
