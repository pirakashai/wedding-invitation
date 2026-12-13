/* =========================================================================
   Reception Invitation 2 "Our Journey" — EDITABLE CONTENT
   Change wording, captions and pictures here. Nothing in r2.js needs editing.
   Pictures live in reception/v2/assets/.
   Facts below must match CONFIG in ../index.html (Reception Invitation 1):
   tools/check_r2.js fails if they drift apart.
   The reception time, reply-by date and song are NOT written here: they come
   from the portal for each guest (guest time > group time > default time).
   ========================================================================= */
window.R2 = {
  reception: {
    bride: { en: "Shageepana", full: "Shageepana Pathmanathan" },
    groom: { en: "Pirakash", full: "Pirakash Thavapirakasam" },
    date: "2027-01-23",                    // Saturday 23 January 2027 (Sri Lanka time)
    defaultTime: "18:00",                  // used only when the portal can't be reached
    hours: 4,                              // length of the evening, for calendar invites
    venue: {
      name: "Nadsathira Mahal",
      area: "Kodikamam",
      mapUrl: "https://maps.app.goo.gl/aDR4De1fQqrUuD6q8"
    },
    contacts: [
      { name: "Shageepana", phone: "+94 77 038 0764" },
      { name: "Pirakash",   phone: "+94 77 650 0674" }
    ],
    // Fallbacks only (portal values win)
    rsvpBy: "2026-12-29",
    rsvpByText: "29 December 2026"
  },

  /* ---- P01 opening: text-free artwork; these are live elements ---- */
  opening: {
    monogram: ["S", "&", "P"],
    heading: "Reception invitation",
    button: "Open invitation",
    welcomeBack: "Welcome back"
  },

  /* ---- Words on each page. Keys match data-t="..." in index.html ---- */
  text: {
    // P02 greeting: wording of the live Reception Invitation 1
    "p02.label": "Reception invitation",
    "p02.dear": "Dear",
    "p02.generic": "family & friends",
    "p02.message": "With the blessings of the Almighty and our families,<br>we joyfully invite you<br>to celebrate our wedding reception",

    "p03.caps": "Our story began",
    "p03.title": "Three hours<br>apart",
    "p03.leftTime": "11:00 PM",  "p03.leftDate": "24th January",
    "p03.rightTime": "2:00 AM",  "p03.rightDate": "25th January",
    "p03.caption": "Two little beginnings,<br>one beautiful journey.",

    "p04.caps": "First meeting",
    "p04.title": "Where it<br>all began",
    "p04.caption": "A school quiz competition brought us together.",

    "p05.caps": "Head Prefects",
    "p05.title": "Side by<br>side",
    "p05.caption": "From friends to Head Prefects, we grew together at Chavakachcheri Hindu College.",

    "p06.caps": "A/L studies",
    "p06.title": "Learning<br>together",
    "p06.caption": "Through our A/L studies, we encouraged each other to follow our dreams.",

    "p07.caps": "Graduation",
    "p07.title": "Dreams<br>fulfilled",
    "p07.caption": "From shared notebooks to graduation gowns, the joy of every achievement was sweeter because we had each other.",

    "p08.caps": "Our professions",
    "p08.title": "Two paths,<br>one journey",
    "p08.caption": "She chose to heal, he chose to build. Through every new chapter, we continued to grow together.",

    "p09.caps": "Our journey",
    "p09.title": "15 Years of<br>Togetherness",
    "p09.sub": "10 Years of Love",
    "p09.list": "Best Friends<br>Best All Round Students of the Year<br>Best Couple",

    "p10.caps": "Our reception",
    "p10.title": "Two hearts,<br>one forever",

    "p11.caps": "Save the date",
    "p11.title": "Our big day",
    "p11.timeCaps": "Your reception time",
    "p11.countCaps": "Counting down to our reception",
    "p11.countNote": "Your presence is our greatest blessing.",
    "p11.countDone": "Tonight we celebrate together.",

    "p12.caps": "The venue",
    "p12.title": "Join us at",

    "p13.caps": "RSVP",
    "p13.title": "Will you join us?",
    "p13.intro": "Kindly let us know, so we can prepare to welcome you.",

    "p14.caps": "We're here for you",
    "p14.title": "How can we help<br>you be with us?",
    "p14.note": "Travel, a place to stay, anything at all, just message us.",

    "p15.title": "Thank you",
    "p15.message": "We look forward to celebrating this beautiful evening with you."
  },

  /* ---- RSVP and closing words (same as Reception Invitation 1) ---- */
  rsvp: {
    yes: "Joyfully attending", no: "Sadly can't come",
    meals: "Meals for your party", veg: "Vegetarian", nonveg: "Non-vegetarian",
    name: "Your name", wish: "A wish for the couple (optional)", wishPh: "Wishing you a lifetime of happiness",
    send: "Send reply", sending: "Sending…", later: "Later", change: "Change my reply", replyNow: "Reply now", view: "View invitation",
    errChoose: "Choose whether you can attend.",
    errMeals: "Add how many vegetarian or non-vegetarian meals.",
    errName: "Enter your name.",
    errMax: "If more of you are coming, please call us.",
    errNet: "Couldn't send. Check your connection and try again.",
    replyYes: "You're blessing us in person", replyNo: "Your blessings reach us from afar",
    yourReply: "Your reply",
    doneYesTitle: "See you there!", doneNoTitle: "We'll miss you",
    doneYes: "We can't wait to celebrate with you at {time}.",
    doneNo: "Thank you for your love and blessings. We'll carry your wishes with us on the day. If plans change, even a little, we'd love to have you with us. You can change your reply any time.",
    thanksNo: "Thank you for your love and blessings. We'll carry your wishes with us on the day.",
    closedTitle: "Let's talk",
    closed: "Our reply date has passed. Apologies for the inconvenience. Please let us know directly, and we'll gladly take care of it.",
    closedWb: "Replies have closed. To change anything, please contact us directly.",
    addCal: "Add to calendar", directions: "Get directions",
    wedding: "Open the wedding invitation",
    calTitle: "Wedding reception of {bride} & {groom}"
  },

  images: {
    openingStill: "assets/opening-still.webp",
    openingMotion: "assets/opening-motion.mp4",   // 8 s silent loop (approved V04 motion, optimised 0.7 MB). "" = still only.
    venue: ""                                       // "" = ornamental diamond (V04). Optional: "../images/venue.jpg" (Reception 1 picture)
  },
  motion: { opening: true, sway: true }
};
