// SAMPLE data: real, verified source pages (checked 2026-12-03); trend titles and notes are ours.
// The workspace ("Fieldnote", AI meeting notes for small teams) is invented; the sources are not.
export type SampleSource = { url: string; title: string; site: string; date: string | null };
export type SampleTrend = {
  id: string;
  title: string;
  kind: "competitor" | "community" | "topic";
  strength: "strong" | "middle" | "weak";
  refusal?: string;
  note: string;
  angle: string;
  sources: SampleSource[];
  parts?: { sources: number; recency: number; movement: number; fit: number }; // sample stand-in, see sample-types.ts
};

export const SAMPLE_TRENDS: SampleTrend[] = [
  {
    id: "t-notion-notetaker",
    title: "Notion builds its own notetaker into the workspace",
    kind: "competitor",
    strength: "strong",
    note: "Four sites, all since Dec 1. Fits: a big workspace tool moving into meeting notes.",
    angle: "Notes that live where the work lives: what a small team gains from a notetaker that is not tied to one big suite.",
    parts: { sources: 40, recency: 20, movement: 20, fit: 4 }, // 84, the team's demo score (SAMPLE)
    sources: [
      {
        url: "https://www.notion.com/releases/2026-12-01",
        title: "Introducing: Notion Notetaker",
        site: "notion.com",
        date: "2026-12-01",
      },
      {
        url: "https://techorcoffee.com/blog/notion-launches-notetaker-ai-meeting-notes-that-file-themselves-into-your-workspace",
        title: "Notion Launches Notetaker: AI Meeting Notes That File Themselves Into Your Workspace",
        site: "techorcoffee.com",
        date: "2026-12-01",
      },
      {
        url: "https://aiformortals.co/blog/notion-notetaker",
        title: "Notion Launches Built-In Notetaker for Meetings",
        site: "aiformortals.co",
        date: "2026-12-01",
      },
      {
        url: "https://promptwises.com/news/notion-notetaker",
        title: "Notion Notetaker: Built-In Meeting Notes, No Credits for Now",
        site: "promptwises.com",
        date: "2026-12-01",
      },
    ],
  },
  {
    id: "t-nothing-ear-note",
    title: "Nothing turns an earbud case into an AI notetaker",
    kind: "topic",
    strength: "strong",
    note: "Four outlets in the last ten days. Fits: meeting notes moving off the laptop and into hardware.",
    angle: "Your notes should follow the conversation, not the device: how Fieldnote handles in-person meetings today.",
    sources: [
      {
        url: "https://www.theverge.com/gadgets/1042162/nothing-ear-note-ai-earbuds-reveal",
        title: "Nothing offers a full look at its AI earbuds and charging case",
        site: "theverge.com",
        date: "2026-11-25",
      },
      {
        url: "https://www.engadget.com/2328122/nothings-ear-note-is-a-pair-of-earbuds-with-built-in-ai-notetaking",
        title: "Nothing's Ear (note) is a pair of earbuds with built-in AI notetaking",
        site: "engadget.com",
        date: "2026-11-23",
      },
      {
        url: "https://www.cnet.com/tech/mobile/nothing-ear-note-ai-earbuds",
        title: "Nothing's AI Earbuds Will Serve as an All-in-One Conversation Recorder",
        site: "cnet.com",
        date: "2026-11-23",
      },
      {
        url: "https://www.gsmarena.com/nothing_releases_new_images_of_the_ear_note_ai_notetaker_earbuds-news-75643.php",
        title: "Nothing releases new images of the Ear (note) AI notetaker earbuds",
        site: "gsmarena.com",
        date: "2026-11-25",
      },
    ],
  },
  {
    id: "t-zoom-bot-rules",
    title: "Zoom tightens the rules for notetaker bots",
    kind: "topic",
    strength: "middle",
    note: "Two sources, one recent and one from October. Fits: platform rules that decide how notetakers join calls.",
    angle: "What a Zoom rule change means for a small team's meeting notes, explained in plain steps.",
    sources: [
      {
        url: "https://tldv.io/blog/zoom-recording-bot-changes",
        title: "Zoom Recording Bots Are Being Pushed Out: What Changes for Gong and Other AI Notetakers",
        site: "tldv.io",
        date: "2026-12-02",
      },
      {
        url: "https://help.fellow.ai/en/articles/17201662-upcoming-changes-to-how-fellow-records-zoom-meetings",
        title: "Upcoming changes to how Fellow records Zoom meetings",
        site: "help.fellow.ai",
        date: "2026-10-14",
      },
    ],
  },
  {
    id: "t-fireflies-mcp-upload",
    title: "Fireflies lets AI assistants upload recordings",
    kind: "competitor",
    strength: "weak",
    refusal: "One source only",
    note: "Only the vendor's own changelog says so, and the entry carries no date. Wait for a second source.",
    angle: "Meeting notes your AI assistant can reach: where Fieldnote fits in an agent workflow.",
    sources: [
      {
        url: "https://docs.fireflies.ai/getting-started/whats-new",
        title: "What's New (Fireflies API)",
        site: "docs.fireflies.ai",
        date: null,
      },
    ],
  },
  {
    id: "t-granola-series-c",
    title: "Granola raises a large round to grow past notetaking",
    kind: "competitor",
    strength: "weak",
    refusal: "Date is in the past",
    note: "Two solid outlets, but the news is from March. Too old to post about now.",
    angle: "Why small teams do not need an enterprise AI platform to keep good meeting notes.",
    sources: [
      {
        url: "https://techcrunch.com/2026/03/25/granola-raises-125m-hits-1-5b-valuation-as-it-expands-from-meeting-notetaker-to-enterprise-ai-app",
        title: "Granola raises $125M, hits $1.5B valuation as it expands from meeting notetaker to enterprise AI app",
        site: "techcrunch.com",
        date: "2026-03-25",
      },
      {
        url: "https://thenextweb.com/news/granola-series-c-meeting-ai-enterprise-context",
        title: "London's Granola raises $125M to turn meeting recordings into enterprise AI infrastructure",
        site: "thenextweb.com",
        date: "2026-03-25",
      },
    ],
  },
];
