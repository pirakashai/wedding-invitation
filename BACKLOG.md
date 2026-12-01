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

## Portal navigation: one "Guests" tab with Shageepana / Pirakash / Shared
Added 1 Dec 2026. Problem: Shared guests show under both Pirakash and Shageepana, so both of you
may send them the invitation.
- Bottom tabs become: **Overview · Guests · Cards · Settings**.
- **Guests** tab: a switch at the top: **Shageepana · Pirakash · Shared · All** (bride first).
  - Shared guests appear only under **Shared** (and All), never under a person's list.
  - Group chips, search and status filters stay as they are inside each list.
  - The app remembers the last list you used on that device.
- **"Sent by"** for every invitation: the first time on a device, the portal asks "Who is using this
  phone? Shageepana / Pirakash" (changeable in Settings). Every Send, Remind and card given records the
  name, and the row shows "Sent by Pirakash · 2 Dec". A Shared guest already sent by one of you shows
  that clearly, so the other doesn't send again.
- **Cards** tab: the Physical invitations list (grouped Shageepana / Pirakash / Shared) and the
  No phone number list, moved out of the Overview so they're one tap away.
- **Overview** keeps the totals, adds a small "Shageepana · Pirakash · Shared" breakdown,
  and the "Waiting for a reply" list.

## Phone Back button should go to the previous screen, not close the portal
Added 1 Dec 2026.
- Cause: the portal changes screens inside one page without telling the browser, so the phone's Back
  has no "previous screen" to go to and leaves the portal.
- Fix (browser History API): every screen change adds a step to the page's history:
  opening a guest, the Remind menu, switching tabs/lists, opening Cards or No phone number.
  Back then closes the open guest/menu, or returns to the previous list or tab.
- On the home screen (Overview), Back shows "Leave the wedding portal?" with Stay / Leave.
  Leave exits; Stay keeps you there.
- The X / close button of the app or browser closes straight away, with no question.
- Unsaved edits in a guest's screen: Back asks "Discard changes?" before closing it.
- Optional, same idea for the invitation: Back goes to the previous invitation page instead of
  leaving, and on the first page it leaves normally (no question for guests).
