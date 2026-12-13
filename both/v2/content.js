/* =========================================================================
   Combined Invitation 2 "Champagne Romance" (DI-03) — EDITABLE CONTENT
   For guests invited to BOTH the wedding and the reception: one shared story,
   two event reveals, two event pages, two independent replies, one closing.
   Change wording and pictures here. Nothing in c2.js needs editing.
   Facts below must match Wedding Invitation 2 (../../v2/content.js) and
   Reception Invitation 2 (../../reception/v2/content.js): tools/check_c2.js
   fails if they drift apart.
   Per guest and NOT written here: reception start time, both reply-by dates,
   replies closed, songs. They come from the portal (Apps Script) on every open.
   ========================================================================= */
window.C2 = {
  wedding: {
    date: "2027-01-22",
    dateText: "Friday, 22 January 2027",
    muhurthamStart: "2027-01-22T09:25:00+05:30",
    muhurthamEnd: "2027-01-22T10:25:00+05:30",
    calStart: "2027-01-22T07:00:00+05:30",
    calEnd: "2027-01-22T11:00:00+05:30",
    muhurthamText: "9.25 am – 10.25 am",
    venue: {
      name: "Thalsevana Holiday Resort",
      area: "Kankesanthurai, Jaffna",
      mapUrl: "https://www.google.com/maps/search/?api=1&query=Thalsevana+Holiday+Resort+Kankesanthurai"
    },
    rsvpBy: "2026-12-29", rsvpByText: "29 December 2026"      // fallbacks only (portal values win)
  },
  reception: {
    date: "2027-01-23",                    // Saturday 23 January 2027 (Sri Lanka time)
    defaultTime: "18:00",                  // used only when the portal can't be reached
    hours: 4,                              // length of the evening, for calendar invites
    venue: { name: "Nadsathira Mahal", area: "Kodikamam", mapUrl: "https://maps.app.goo.gl/aDR4De1fQqrUuD6q8" },
    rsvpBy: "2026-12-29", rsvpByText: "29 December 2026"      // fallbacks only (portal values win)
  },
  couple: {
    bride: { en: "Shageepana", full: "Dr. Shageepana Pathmanathan" },
    groom: { en: "Pirakash", full: "Pirakash Thavapirakasam" }
  },
  contacts: [
    { name: "Shageepana", phone: "+94 77 038 0764" },
    { name: "Pirakash",   phone: "+94 77 650 0674" }
  ],

  /* ---- P01 opening: live text over the approved Champagne Romance background ---- */
  opening: { monogram: ["S", "&", "P"], heading: "Wedding & Reception", button: "Open invitation", welcomeBack: "Welcome back" },

  /* ---- Words on each page (approved V04). Keys match data-t="..." in index.html ---- */
  text: {
    "p02.caps": "Together with our families",
    "p02.dear": "Dear",
    "p02.generic": "family & friends",
    "p02.message": "We joyfully invite you to celebrate our wedding and reception and be a part of our life’s beautiful journey.",

    "p03.caps": "Our beginnings",
    "p03.title": "Two little stars",
    "p03.leftTime": "11:00 PM",  "p03.leftDate": "24th January",
    "p03.rightTime": "2:00 AM",  "p03.rightDate": "25th January",
    "p03.caption": "Born three hours apart,<br>two little beginnings, one beautiful journey.",

    "p04.caps": "First meeting",   "p04.title": "Where it all began",
    "p04.caption": "A school quiz competition brought us together.",
    "p05.caps": "Head Prefects",   "p05.title": "Side by side",
    "p05.caption": "From friends to Head Prefects, we grew together at Chavakachcheri Hindu College.",
    "p06.caps": "A/L studies",     "p06.title": "Learning together",
    "p06.caption": "Through our A/L studies, we encouraged each other to follow our dreams.",
    "p07.caps": "Graduation",      "p07.title": "Dreams fulfilled",
    "p07.caption": "From shared notebooks to graduation gowns, the joy of every achievement was sweeter because we had each other.",
    "p08.caps": "Our professions", "p08.title": "Two paths, one journey",
    "p08.caption": "She chose to heal, he chose to build. Through every new chapter, we continued to grow together.",

    "p09.caps": "Our journey",
    "p09.title": "15 Years of Togetherness",
    "p09.sub": "10 Years of Love",
    "p09.list": "Best Friends<br>Best All Round Students of the Year<br>Best Couple",

    "p10.caps": "Our wedding",   "p10.title": "Two hearts, One forever",
    "p11.caps": "Our reception", "p11.title": "A lifetime together",

    "p12.caps": "Save the date", "p12.title": "Wedding",
    "p12.timeCaps": "Muhurtham",
    "p13.caps": "Save the date", "p13.title": "Reception",
    "p13.timeCaps": "Your event time",
    "event.joinCaps": "Join us at",
    "event.blessing": "Your presence is our greatest blessing.",

    "p14.caps": "RSVP", "p14.title": "Will you join us?",

    "p15.caps": "With love", "p15.title": "Thank you",
    "p15.message": "We look forward to celebrating with you."
  },

  /* ---- RSVP and closing words (same words as the live invitations) ---- */
  rsvp: {
    wedding: "Wedding", reception: "Reception",
    yes: "Joyfully attending", no: "Sadly can’t come",
    meals: "Meals for your party", veg: "Vegetarian", nonveg: "Non-vegetarian",
    name: "Your name", wish: "A wish for the couple (optional)", wishPh: "Wishing you a lifetime of happiness",
    send: "Send replies", sendOne: "Send reply", sending: "Sending…", later: "Later",
    change: "Change", changeReplies: "Change my replies", replyNow: "Reply now", view: "View invitation",
    pending: "Awaiting your reply",
    errChoose: "Choose whether you can attend.",
    errNone: "Choose whether you can attend the wedding, the reception or both.",
    errMeals: "Add how many vegetarian or non-vegetarian meals.",
    errName: "Enter your name.",
    errMax: "If more of you are coming, please call us.",
    errNet: "Couldn't send. Check your connection and try again.",
    replyYes: "You're blessing us in person", replyNo: "Your blessings reach us from afar",
    savedOne: "Saved",
    doneYes: "We can't wait to celebrate with you.",
    doneNo: "Thank you for your love and blessings. We'll carry your wishes with us. If plans change, you can change your reply any time.",
    thanksNo: "Thank you for your love and blessings. We'll carry your wishes with us on the day.",
    closedEv: "Replies have closed. Please contact us directly and we'll gladly take care of it.",
    closedWb: "Replies have closed. To change anything, please contact us directly.",
    closedShort: "Replies have closed",
    addCal: "Add to calendar", directions: "Directions",
    calWedding: "Wedding of {bride} & {groom}",
    calReception: "Wedding reception of {bride} & {groom}"
  },

  images: {
    openingStill: "assets/opening-still.webp",       // approved Champagne Romance background (fallback, reduced motion)
    openingPoster: "assets/opening-poster.webp",     // first frame of the motion, shown while it starts
    openingMotion: "assets/opening-motion.mp4",      // 8 s silent loop, 0.86 MB. "" = still only
    closingStill: "assets/closing-couple-still.webp",// last frame of the closing clip (eyes open, palms joined)
    closingMotion: "assets/closing-couple.mp4"       // 4.9 s silent, plays once. "" = still only
  },
  motion: { opening: true, closing: true, sway: true }
};
