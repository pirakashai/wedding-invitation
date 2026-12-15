/* =========================================================================
   Invitation 2 "Our Journey" — EDITABLE CONTENT
   Change wording, captions and pictures here. Nothing in v2.js needs editing.
   Pictures live in v2/assets/. Text marked {name} etc. is filled in for each guest.
   ========================================================================= */
window.V2 = {
  /* ---- Wedding facts. Must match CONFIG in ../index.html (Invitation 1).
          tools/check_v2.py fails if the two drift apart. ---- */
  wedding: {
    bride: { en: "Shageepana", full: "Shageepana Pathmanathan" },
    groom: { en: "Pirakash", full: "Pirakash Thavapirakasam" },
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
      // Pirakash 13 Dec: the correct name is "Holiday Resort" (Invitation 1 still says "Beach Resort").
      // Map link unchanged (it already searches for Holiday Resort).
      mapUrl: "https://www.google.com/maps/search/?api=1&query=Thalsevana+Holiday+Resort+Kankesanthurai"
    },
    timeline: [
      { time: "7.45 am",  title: "Rituals begin",      note: "Poojas and sacred ceremonies" },
      { time: "9.25 am",  title: "Muhurtham",          note: "Thaali kattu within the auspicious time" },
      { time: "9.45 am",  title: "Blessings & photos", note: "Come and bless the couple" },
      { time: "10.00 am", title: "Kalyaana Saapaadu",  note: "Traditional virunthu" }
    ],
    contacts: [
      { name: "Shageepana", phone: "+94 77 038 0764" },
      { name: "Pirakash",   phone: "+94 77 650 0674" }
    ],
    // Fallbacks only. The real reply-by date and song come from the portal for each guest.
    rsvpBy: "2026-12-15",
    rsvpByText: "15 December 2026",
    music: "../music/Oru-Venal-Puzhayil.mp3"
  },

  /* ---- P01 opening. The art is a text-free plate; these are live elements. ----
     Monogram: the accepted V04 visual shows "P & S"; Invitation 1 and the portal use "S ♥ P".
     Awaiting Pirakash's confirmation. Change the three parts here only. */
  opening: {
    monogram: ["S", "&", "P"],
    heading: "Wedding Invitation",
    button: "Open Invitation",
    welcomeBack: "Welcome back"
  },

  /* ---- Words on each page. Keys match data-t="..." in index.html. ---- */
  text: {
    "p02.pillaiyar": "உ",
    "p02.sivamayam": "Sivamayam",
    "p02.kural1": "அன்பும் அறனும் உடைத்தாயின் இல்வாழ்க்கை",
    "p02.kural2": "பண்பும் பயனும் அது",
    "p02.kuralRef": "Thirukkural · 45",
    "p02.meaning": "When a home holds love and virtue, it has found both its true nature and its purpose.",

    "p03.label": "Wedding invitation",
    "p03.dear": "Dear",
    "p03.generic": "family & friends",
    "p03.message": "With the blessings of the Almighty and our families,<br>we joyfully invite you<br>to celebrate our wedding",

    "p04.caps": "Born in June 1996",
    "p04.title": "Three hours<br>apart",
    "p04.caption": "<b>Born just three hours apart,</b> two little hearts began their journey long before they knew each other.",

    "p05.caps": "First meeting",
    "p05.title": "Where it<br>all began",
    "p05.caption": "A school quiz competition brought us together.",

    "p06.caps": "Head Prefects",
    "p06.title": "Side by<br>side",
    "p06.caption": "From friends to Head Prefects, we grew together at Chavakachcheri Hindu College.",

    // P07 wording may still be refined during preview review (no picture change needed).
    "p07.caps": "A/L studies",
    "p07.title": "Learning<br>together",
    "p07.caption": "Through our A/L studies, we encouraged each other to follow our dreams.",

    "p08.caps": "Graduation",
    "p08.title": "Dreams<br>fulfilled",
    "p08.caption": "From shared notebooks to graduation gowns, the joy of every achievement was sweeter because we had each other.",

    "p09.caps": "Our professions",
    "p09.title": "Two paths,<br>one journey",
    "p09.caption": "She chose to heal, he chose to build. Through every new chapter, we continued to grow together.",

    "p10.caps": "Our journey",
    "p10.title": "15 Years of<br>Togetherness",
    "p10.sub": "10 Years of Love",
    "p10.list": "Best Friends<br>Best All Round Students of the Year<br>Best Couple",

    "p11.caps": "Our wedding",
    "p11.title": "Two hearts,<br>One forever",

    "p12.caps": "Save the date",
    "p12.title": "Our big day",
    "p12.muhurtham": "Muhurtham",
    "p12.countCaps": "Counting down to the muhurtham",
    "p12.countNote": "Your presence is our greatest blessing.",
    "p12.countDone": "Today we begin our journey together.",

    "p13.caps": "The venue",
    "p13.title": "Join us at",
    "p13.directions": "Get directions ↗",

    "p14.caps": "On the day",
    "p14.title": "Order of the day",

    "p16.caps": "RSVP",
    "p16.title": "Will you join us?",
    "p16.intro": "Kindly let us know, so we can prepare to welcome you.",

    "p15.caps": "We're here for you",
    "p15.title": "How can we help you be with us?",
    "p15.note": "Travel, a place to stay, anything at all, just message us.",

    "p17.title": "Thank you",
    "p17.message": "We look forward to celebrating this blessed day with you."
  },

  /* ---- RSVP wording (same as Invitation 1) ---- */
  rsvp: {
    yes: "Joyfully attending", no: "Sadly can't come",
    meals: "Meals for your party", veg: "Vegetarian", nonveg: "Non-vegetarian",
    name: "Your name", wish: "A wish for the couple (optional)", wishPh: "Wishing you a lifetime of happiness",
    send: "Send reply", sending: "Sending…", later: "Later →",
    errChoose: "Choose whether you can attend.", errMeals: "Add how many vegetarian or non-vegetarian meals.",
    errName: "Enter your name.",
    errNet: "Couldn't send. Check your connection and try again.",
    doneYesTitle: "See you there!", doneNoTitle: "We'll miss you",
    doneYes: "We can't wait to celebrate with you.",
    doneNo: "Thank you for your love and blessings. We'll carry your wishes with us on the day. If plans change, even a little, we'd love to have you with us. You can change your reply any time.",
    thanksYes: "We can't wait to celebrate with you.",
    thanksNo: "Thank you for your love and blessings. We'll carry your wishes with us on the day.",
    replyYes: "You're blessing us in person", replyNo: "Your blessings reach us from afar",
    change: "Change my reply", view: "View invitation",
    closedTitle: "Let's talk",
    closed: "Our reply date has passed. Apologies for the inconvenience. Please let us know directly, and we'll gladly take care of it.",
    closedWb: "Replies have closed. To change anything, please contact us directly.",
    reception: "Open the reception invitation",
    replyNow: "Reply now", yourReply: "Your reply",
    addCal: "Add to calendar", directions: "Get directions"
  },

  /* ---- Pictures ---- */
  images: {
    background: "assets/page-background-divider-free.webp",
    openingPlate: "assets/opening-plate.webp",
    openingTop: "assets/opening-top.webp",
    openingBottom: "assets/opening-bottom.webp",
    // Animated backgrounds (DI-01-A05). Set a video to "" to go back to the still artwork for that screen.
    // DI-04-IMP-006 R01: the supplied 1080x1920 opening video (monogram and "Wedding Invitation" are part of the picture), used as delivered. The poster is a fallback only (reduced motion, blocked or failed playback, very slow load); it is never shown first.
    openingVideo: "assets/opening-1080.mp4", openingPoster: "assets/opening-poster.webp", openingBaked: true,
    dateVideo: "", datePoster: "",   // DI-04-IMP-006 R03: Save the Date uses the same divider-free page background as every other page
    // Moving Vanakkam (short silent video, plays once on the thank-you page). Set to "" to show only the still picture.
    vanakkamAnim: "assets/p17-vanakkam.mp4"
  },

  /* ---- Gentle movement: lamp flames, sea glints, birds, drifting petals. false = still pictures only. ---- */
  motion: { ambient: true, bellSway: false }
};
