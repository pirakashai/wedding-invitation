# Backlog

Changes agreed but not built yet.

## Done
- Settings > Preview: open every invitation type and reply state with a made-up guest, nothing saved — 7 Dec 2026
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

## (Done) "Mark as not sent" should also reset the reply
Added 1 Dec 2026.
- Today "Mark as not sent" only clears the sent date. A guest who had already replied still gets the
  "Welcome back" screen when the invitation is sent again.
- Change: "Mark as not sent" (Remind menu and edit screen) also resets the reply for every event the guest
  is invited to: status back to Pending, veg/non-veg to 0, wish message and reply source/time cleared.
- If the guest had already replied, show a confirmation first: "This also clears their reply (Coming · 3 people). Continue?"
- Do it in the Apps Script too, so the reset is the same however it is triggered.
- Result: re-sending opens the normal invitation with "Specially for …", not "Welcome back".

## (Done) Portal navigation: one "Guests" tab with Shageepana / Pirakash / Shared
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

## (Done) Phone Back button should go to the previous screen, not close the portal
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
- The invitation keeps its current navigation (no Back change there).

## (Done) Invitation: page-turn on every forward move, with a page-turn sound
Added 1 Dec 2026.
- Swipe up uses the same page-turn effect as swipe right-to-left (today it lifts the page away).
  Tapping the arrow, the mouse wheel and keyboard arrows also turn the page.
- A short, soft paper page-turn sound plays with every turn.
  - Made in the browser with Web Audio (a quick filtered "rustle"), so no sound file to load and
    nothing copyrighted. A recorded free-to-use (CC0) page-turn sound is an alternative if the made
    one doesn't sound real enough.
  - Quieter than the song, and it plays under it.
  - The music button also mutes the page sound, so a guest who turns music off gets silence.
  - Going back to a previous page: a lighter, shorter sound (or none).

## (Replaced) Opening screen: add the venue, small calendar and map icons, less text over the picture
Replaced 1 Dec 2026 by the golden rule: nothing about the events shows before the invitation is opened.
The date, venue and icons now appear only on the Welcome back screen.
Added 1 Dec 2026.
- Under "Friday, 22 January 2027" add the venue line: "Thalsevana Beach Resort, Kankesanthurai",
  on the first-time opening screen and on Welcome back.
- Welcome back: remove the big "Add to calendar" and "Get directions" buttons. Instead:
  - a small round calendar icon at the end of the date line (opens Add to calendar)
  - a small round map-pin icon at the end of the venue line (opens Google Maps directions)
  - icons shown only to guests who are coming; others see the plain lines.
- Keep "Change my reply" and "View invitation" as they are.
- Tighten the text block so more of the painting shows: smaller gaps, text kept in the calm middle area,
  "Welcome back" no longer running over the temple.

## Wedding invitation: page turn freezes on iPhone, then jumps to the next page (no smooth turn, no sound)
Added 1 Dec 2026. Reported on iPhone (opened from WhatsApp).
- Fix applied 1 Dec 2026 to wedding and reception (no scrolling or fade during the turn, perspective inside the
  animation, back face hidden, sound engine woken on every swipe, iPhone silent switch no longer mutes page sounds).
  Waiting for confirmation on a real iPhone.
- Second finding, 1 Dec 2026: iPhones with Reduce Motion on (Settings, Accessibility, Motion) switched every
  animation off, but the old page was still held on screen for the length of the turn: exactly "stuck, then
  jump". Now those phones get a short soft fade (0.45 s) instead. If the iPhone does not use Reduce Motion
  and still freezes, investigate further.
- What happens: on swipe (sideways or up), the page sits still, then the next page suddenly appears. No turning
  motion and no page sound.
- Checked in a desktop test browser (Chromium): the turn does run there (the page rotates over 0.8 s), so the
  problem is specific to iPhone / Safari (WebKit), which is what WhatsApp's viewer uses.
- Likely causes, to confirm on a real iPhone:
  1. Each page is a full-screen scrolling box (overflow-y:auto) with a large background picture. Safari has to
     build a new layer for that picture before it can rotate it in 3D, which takes long enough that the turn is
     over before it shows: hence "stuck, then jump". Fix: pre-build the layer (will-change:transform on pages)
     and turn a lightweight snapshot of the page instead of the scrolling box.
  2. The turn rotates past 90 degrees without backface-visibility:hidden, so on Safari the back of the page can
     flash or be skipped. Fix: add backface-visibility:hidden and end the turn at about -95 degrees with a fade.
  3. The section's own fade/slide transition and the turn animation both act on the same page; on Safari they
     can cancel each other. Fix: switch off the section transition while the turn animation runs.
  4. Sound: the page sound uses Web Audio, which an iPhone mutes when the silent switch is on (the song is not
     muted the same way). Check with the silent switch off first. If it still fails, resume the audio engine on
     every swipe (Safari can suspend it after the first tap).
- The reception uses the same method, so check it on the iPhone at the same time and apply the same fix to both.

## (Done) Move between the two invitations without leaving the page
Added and done 1 Dec 2026. Only for guests invited to both events; nobody else ever sees these links.
- Wedding: "Open the reception invitation" on the thank-you page, after sending a reply, and on Welcome back.
- Reception: "Open the wedding invitation" in the same three places.
- Uses the guest's own link, so their name and reply carry over.

## (Done) Opening screens: painting first, then the text and buttons fade in
Added and done 1 Dec 2026. Wedding, reception and both-events opening screens wait until the background
painting has loaded, pause about 1 second, then fade the monogram and buttons in (at most 6 s on a slow connection).

## (Done) Batch from 2 Dec 2026
Built 2 Dec 2026 with the choices: calendar 8.00 to 11.00; 7.45 am note "Poojas and sacred ceremonies"; not-coming wording A.
1. Script headings clipped (both invitations): the "P" of S heart P on opening screens on first load; the top of
   the "S" in Shageepana on the reception couple page; the "T" of "The date" on the reception date page.
   Cause: script letters reach outside the space the font reserves, and the first measurement uses a fallback font.
   Fix: extra padding around script headings and re-measure once the script font has loaded; move the couple
   names on the reception a little lower.
2. Wedding timeline: replace "8.00 am Guests arrive" with "7.45 am Rituals begin" (note: keep or drop "Welcome with nadhaswaram"? ask).
3. Wedding RSVP: the pinned Send reply covers the wish box. Fix: compact meal counters (two slim rows) so the form
   fits; the button only pins on very small phones.
4. After a guest has replied, do not ask "Will you join us?" again (RSVP page and thank-you page, both invitations):
   - Coming: "See you there!" / "We can't wait to celebrate with you" + Add to calendar, Get directions, Change my reply.
   - Not coming: "We'll miss you" / "If plans change, even a little, we'd love to have you with us. You can change
     your reply any time." + Change my reply.
5. Wedding calendar entry: 7.45 am to 11.00 am (or 8.00 to 11.00, user to choose) instead of the one-hour muhurtham slot.
6. "Join us at" (reception venue page): the "J" is clipped. Same fix as item 1.
7. Not-coming wording, both invitations: replace "Thank you for being with us in spirit" (sounds like a farewell).
   Options: A "Thank you for your love and blessings. We'll miss you, and we'll carry your wishes with us on the day."
   B "Thank you for your warm wishes. You'll be in our hearts on our special day."
   C "Thank you for letting us know. We'll miss you, and we hope to celebrate with you soon." (user to choose)
