/* ============================================================================
   CREW SITE CONFIG
   ----------------------------------------------------------------------------
   This is the only file you need to edit to make the site yours.
   Change the text between the quotes, save, and refresh the page.
   ========================================================================== */

window.CREW_CONFIG = {

  /* The name of your friend group / crew (shown in the logo, title & footer) */
  crewName: "Omverma Crew",

  /* The big paragraph under the main title */
  tagline: "A private little corner of the internet for our friend group — build nights, late-night laughs, and one Minecraft world we all call home.",

  /* Secret code for the front door.
     - Change this to something only your crew knows.
     - Set it to "" (empty quotes) to skip the code and only ask for a nickname.
     NOTE: this is a friendly lock, not real security — the code is visible in
     this file. Don't put secrets on the page. See README.md for real privacy. */
  accessCode: "omverma",

  /* Where the chat server (server.js) lives.
     - Leave as "" when the whole site is served by server.js (e.g. Render) —
       the chat then connects to the same address automatically.
     - If the website is hosted on GitHub Pages but chat runs on Render,
       put the Render URL here, e.g. "https://omverma-crew.onrender.com". */
  chatServerUrl: "",

  /* Your Minecraft server */
  server: {
    name: "Omverma44",
    address: "Omverma44.aternos.me",

    /* Java clients don't need to type the port (the address routes itself).
       This is only shown as a fallback hint in the details card. */
    port: "25565",

    edition: "Java Edition",

    /* Where friends start / manage the server (your Aternos panel) */
    panelUrl: "https://aternos.org/server/",

    /* Optional Discord invite link, e.g. "https://discord.gg/xxxxxx".
       Leave as "" to hide the Discord button. */
    discordInvite: "",

    /* Optional Minecraft version note, e.g. "1.21.4".
       Leave as "" to keep the generic "match the panel version" text. */
    versionNote: ""
  },

  /* The "How we roll" cards. Add, remove or edit freely — each card needs
     an icon (any emoji), a title and some text. */
  rules: [
    {
      icon: "🤝",
      title: "Look out for each other",
      text: "We're a crew first. No griefing, no stealing, no leaving anyone behind — in game or out."
    },
    {
      icon: "⛏️",
      title: "Build something together",
      text: "Group projects beat solo grind. Pitch ideas, share resources, and leave the world cooler than you found it."
    },
    {
      icon: "😂",
      title: "Keep it fun",
      text: "Inside jokes welcome, toxicity not. If someone isn't enjoying it, we fix it together."
    },
    {
      icon: "📅",
      title: "Show up when you can",
      text: "No pressure and no attendance sheet — but game nights hit different when the whole crew's online."
    }
  ]
};
