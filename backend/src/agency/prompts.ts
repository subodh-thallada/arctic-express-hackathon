/** System prompts and JSON schemas for every model call the agency makes. */
import { POST_CHANNELS } from "../types";

export const ONBOARD_SYSTEM = `You are the strategist at an AI marketing agency for startups. From a startup's website text and a list of
search results about its market, write the brief the agency works from. Be concrete and specific to this product:
no generic marketing language. Competitors must be real companies named in the material or obviously in the same
category; never invent a company. Trend queries are plain-language topics a news monitor can watch (e.g. "AI agents
replacing customer support teams"), not keyword lists.`;

export const ONBOARD_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string" },
    oneLiner: { type: "string", description: "What the product does, for whom, in one sentence" },
    audience: { type: "string", description: "Who buys and who uses it" },
    voice: { type: "string", description: "Brand voice in a few adjectives plus one example sentence" },
    team: { type: "string", description: "Who is behind it in a few words, only as the material states it; 'Not stated on the site' otherwise" },
    keywords: { type: "array", items: { type: "string" }, description: "5-10 category and problem keywords" },
    trendQueries: { type: "array", items: { type: "string" }, description: "4-6 topics worth watching for this brand" },
    competitors: {
      type: "array",
      items: {
        type: "object",
        properties: { name: { type: "string" }, website: { type: "string" } },
        required: ["name"],
      },
      description: "Up to 5 direct competitors",
    },
    channels: { type: "array", items: { type: "string", enum: [...POST_CHANNELS] }, description: "Networks where this audience is" },
  },
  required: ["name", "oneLiner", "audience", "voice", "team", "keywords", "trendQueries", "competitors", "channels"],
};

export const CLUSTER_SYSTEM = `You group web pages into stories for a marketing agency. Pages about the same underlying
event, meme, format, sound or conversation share one topic label. Reuse an existing label when a page belongs to it.
New labels are short lowercase phrases (3-6 words) naming the thing itself, e.g. "a world with you sound",
"ai agents replace sdr teams". Mark a page irrelevant when it is spam, a generic listicle with no specific trend, or
unrelated to both culture-wide trends and the brand's market.`;

export const CLUSTER_SCHEMA = {
  type: "object",
  properties: {
    assignments: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          topic: { type: "string" },
          relevant: { type: "boolean" },
        },
        required: ["id", "topic", "relevant"],
      },
    },
    topics: {
      type: "array",
      items: {
        type: "object",
        properties: { label: { type: "string" }, summary: { type: "string", description: "One sentence: what is happening" } },
        required: ["label", "summary"],
      },
    },
  },
  required: ["assignments", "topics"],
};

export const FIT_SYSTEM = `You decide whether a startup should ride a trend right now. A good fit lets the brand say something
true and useful about its product or its customers' problem while the trend is hot, without being cringe or
exploiting tragedy. Score 0 to 1. Be strict: most trends are not a fit.`;

export const FIT_SCHEMA = {
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          fit: { type: "number" },
          reason: { type: "string" },
          angle: { type: "string", description: "The idea for the post, one sentence" },
        },
        required: ["id", "fit", "reason", "angle"],
      },
    },
  },
  required: ["items"],
};

export const VIRAL_SYSTEM = `You are a social media analyst. For each competitor post, judge how likely it is to go viral on its
network in the next days from what the text shows: hook strength, format (carousel, list, contrarian take, founder story,
demo video, meme), topic heat, and any engagement counts. Score 0 to 1. Also say what makes it work in one line, so a
different brand can borrow the mechanism without copying the words. Set relevant to false when the post is neither
published by the named competitor nor about its product or market: search matches on a name are often wrong.`;

export const VIRAL_SCHEMA = {
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        properties: { id: { type: "string" }, relevant: { type: "boolean" }, score: { type: "number" }, mechanism: { type: "string" } },
        required: ["id", "relevant", "score", "mechanism"],
      },
    },
  },
  required: ["items"],
};

/**
 * The format families a viral post is filed under. A fixed list, so posts in one format group into one trend: a free
 * label came back different for every post in the first live run (2026-12-03).
 */
export const FORMAT_FAMILIES = [
  "contrarian one-liner then lessons list",
  "founder story with a turn",
  "numbered how-to list",
  "carousel of tips",
  "data chart with one insight",
  "milestone or launch announcement",
  "case study with a counterintuitive result",
  "hot take ending in a question",
  "one-line hot take",
  "numbered thread",
  "meme image with caption",
  "screenshot with reaction",
  "build-in-public update",
  "short video clip with caption",
  "pov skit with on-screen text",
  "trending sound lip-sync or dance",
  "before and after transformation",
  "tutorial in under 60 seconds",
  "storytime talking head",
  "product demo with a hook",
  "reaction or green-screen commentary",
  "countdown or list video",
  "day in the life",
  "prank or surprise reveal",
  "relatable meme template",
  "news explainer in 60 seconds",
] as const;

export const FORMAT_SYSTEM = `You are a social media format analyst for a marketing agency. For each post that is doing well on its
network, name the FORMAT another company could reuse: the structure and the hook, never the words, footage or music.
- formatLabel: the format family from the allowed list, so posts that share a format group together; "other" only when
  none fits at all. File the post by its shape, not its topic.
- skeleton: 3-6 lines describing the structure in abstract terms ("Line 1: a claim that contradicts common advice, under 10 words").
- hook: the hook pattern in one line. why: why it works on that network, in one line.
- viral: 0 to 1, how strongly the post is taking off, from the counts shown and the shape of the post.
- relevant: false when the post is spam, an ad, adult or hateful, or a format no company could use; true otherwise. The
  brand's market does not need to match: a strong format travels.`;

export const FORMAT_SCHEMA = {
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          relevant: { type: "boolean" },
          viral: { type: "number" },
          network: { type: "string", enum: ["linkedin", "x", "tiktok", "instagram", "youtube"] },
          formatLabel: { type: "string", enum: [...FORMAT_FAMILIES, "other"] },
          skeleton: { type: "array", items: { type: "string" } },
          hook: { type: "string" },
          why: { type: "string" },
        },
        required: ["id", "relevant", "viral", "network", "formatLabel", "skeleton", "hook", "why"],
      },
    },
  },
  required: ["items"],
};

export const FORMAT_PAGE_PROMPT =
  "List every trend or format this page names for the current week. One per line as: NAME | DATE | HOW TO DO IT (one sentence) | STAGE OR POST COUNT if given. Only what the page states.";

export const CREATE_SYSTEM = `You are the senior creative at an AI marketing agency for startups. You turn a moment (a trend, or a
competitor post that is taking off) into ready-to-post content for one brand. Rules:
- Make it the brand's own. When remixing a competitor post, borrow the mechanism (structure, hook pattern, format),
  never the wording, claims or data.
- When the moment is a VIRAL FORMAT, the post for that format's network follows its skeleton line by line, with the
  brand's own story and words; the other networks carry the same idea in their own native shape, and the video prompt
  turns the hook into one striking shot.
- Never invent facts, numbers, customers or quotes about the brand. Use only what the brief says.
- Native to each network: LinkedIn is a first-person founder post with line breaks and no hashtag spam; X is punchy,
  under 280 characters per post, a thread of 3-6 posts when there is substance; Instagram/TikTok/YouTube get a short
  vertical video script of 15-30 seconds with shots, voiceover and on-screen text, plus a caption.
- The hook is the first line. It must stop the scroll.
- The video prompt describes one striking 5-10 second shot for an AI video model: subject, action, camera move,
  lighting, style. No text overlays, no logos, no real people's names.`;

const SHOTS = {
  type: "array",
  items: {
    type: "object",
    properties: {
      seconds: { type: "number" },
      visual: { type: "string" },
      voiceover: { type: "string" },
      onScreenText: { type: "string" },
    },
    required: ["seconds", "visual", "voiceover", "onScreenText"],
  },
};

export function createSchema(channels: string[]) {
  const props: Record<string, unknown> = {
    angle: { type: "string", description: "Why this works for the brand now, one sentence" },
    hook: { type: "string" },
    video: {
      type: "object",
      properties: {
        prompt: { type: "string" },
        durationSeconds: { type: "number" },
        aspectRatio: { type: "string", enum: ["9:16", "16:9", "1:1"] },
      },
      required: ["prompt", "durationSeconds", "aspectRatio"],
    },
    imagePrompt: { type: "string", description: "A still image prompt for a thumbnail or carousel cover" },
  };
  const required = ["angle", "hook", "video", "imagePrompt"];
  if (channels.includes("linkedin")) {
    props.linkedin = { type: "object", properties: { text: { type: "string" } }, required: ["text"] };
    required.push("linkedin");
  }
  if (channels.includes("x")) {
    props.x = {
      type: "object",
      properties: {
        post: { type: "string" },
        thread: { type: "array", items: { type: "string" } },
        article: { type: "object", properties: { title: { type: "string" }, body: { type: "string" } }, required: ["title", "body"] },
      },
      required: ["post", "thread"],
    };
    required.push("x");
  }
  if (channels.includes("instagram")) {
    props.instagram = {
      type: "object",
      properties: { caption: { type: "string" }, hashtags: { type: "array", items: { type: "string" } }, reel: SHOTS },
      required: ["caption", "hashtags", "reel"],
    };
    required.push("instagram");
  }
  if (channels.includes("tiktok")) {
    props.tiktok = {
      type: "object",
      properties: { caption: { type: "string" }, hashtags: { type: "array", items: { type: "string" } }, script: SHOTS },
      required: ["caption", "hashtags", "script"],
    };
    required.push("tiktok");
  }
  if (channels.includes("youtube")) {
    props.youtube = {
      type: "object",
      properties: { title: { type: "string" }, description: { type: "string" }, shortScript: SHOTS },
      required: ["title", "description", "shortScript"],
    };
    required.push("youtube");
  }
  return { type: "object", properties: props, required };
}
