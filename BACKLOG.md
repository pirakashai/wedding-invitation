# Backlog

Changes agreed but not built yet.

## Done
- Bride's name first (S ♥ P, Shageepana & Pirakash) — 30 Nov 2026

## (Done) Bride's name first (Tamil custom)
Added 16 Nov 2026.
- Monogram: "P ♥ S" → "S ♥ P" (opening screen and anywhere else it shows).
- Names: "Pirakash & Shageepana" → "Shageepana & Pirakash" everywhere:
  - invitation: opening screen, couple page (bride's name and full name first), thank-you page, page title
  - Google Calendar event title ("Wedding of Shageepana & Pirakash")
  - WhatsApp invitation and reminder messages (sign-off), in portal Settings
  - portal header and login screen
  - contact cards: Shageepana first, then Pirakash

## "Mark as not sent" should also reset the reply
Added 1 Dec 2026.
- Today "Mark as not sent" only clears the sent date. A guest who had already replied still gets the
  "Welcome back" screen when the invitation is sent again.
- Change: "Mark as not sent" (Remind menu and edit screen) also resets the reply for every event the guest
  is invited to: status back to Pending, veg/non-veg to 0, wish message and reply source/time cleared.
- If the guest had already replied, show a confirmation first: "This also clears their reply (Coming · 3 people). Continue?"
- Do it in the Apps Script too, so the reset is the same however it is triggered.
- Result: re-sending opens the normal invitation with "Specially for …", not "Welcome back".
