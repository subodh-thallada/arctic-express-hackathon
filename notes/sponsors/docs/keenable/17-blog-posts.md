<!-- Keenable blog posts (keenable.ai/blog, from sitemap.xml), fetched 2026-12-02 as markdown through Keenable's keyless POST /v1/fetch/public (no prompt, so content is the page as markdown, not a summary). -->


---

# Blog: SELECT the tail FROM the web
Source: https://keenable.ai/blog/select-the-tail-from-the-web

Ilya Gusev, Matthias Petri, and Andrey Styskin

# SELECT the tail FROM the web

Agents inherited the web search interface from humans: ten blue links with short snippets. That interface was designed for a person who will click one result and read it. An agent doing real work needs the full distribution of what the world has already tried, what worked, and what didn't.

The web contains that distribution, but search engines weren't built to surface it. The smartest language model still answers like an average one because of the human-focused ten-link API. We introduce SELECT, a new search interface with SQL-like syntax.

![SELECT query that extracts electric car models, driving range and price from several web searches](https://framerusercontent.com/images/sv6FbY6yxQXfA2bRxKiJIcPm1U.png)

*SELECT syntax example.*

## The model knows the best answer but gives the typical ones

Why doesn't the language model alone suffice? There is a misconception that language models compress toward the average, that they return what most people would say. In reality, the best continuation and the mediocre one are both inside the model.

Tests show this: [give GPT-3 the background of a real survey respondent](https://www.cambridge.org/core/journals/political-analysis/article/abs/out-of-one-many-using-language-models-to-simulate-human-samples/035D7C8A55B237942FB6DBAD7CAA4E49), and it answers like people with that background, not like the national average. [Show a base model a chess game between strong players](https://arxiv.org/abs/2403.15498), and the model plays better chess than the same model that saw a game between beginners. In both cases the model contains the good answers and the bad ones.

When a question is underspecified and generic, the model gives a typical answer. This is a documented effect: alignment training [collapses the model onto its most typical response](https://arxiv.org/abs/2510.01171), because human annotators reward familiar text. The best answers are unique answers, they live in the tail of the distribution, and the model needs a reason to go there. We just need to steer the model into the rare answers with some piece of evidence.

## World knowledge is what steers the model to the best answers

Agents can learn from the world's experience instead of [only their own sessions](https://edge-bench.org/). Thousands of people have launched products and written posts, and surprisingly often the outcomes are public. The world is a vast set of experiments whose results are out in the open, in a form you can compute over.

This is effective. If you start with good knowledge of what worked before, you need far fewer observations of your own. Access to external knowledge is worth a lot: on [Humanity's Last Exam](https://www.scientificamerican.com/article/elon-musks-new-grok-4-takes-on-humanitys-last-exam-as-the-ai-race-heats-up/), Grok 4 scores 25.4% closed-book and 38.6% once it can search and run code. And that jump happens on a benchmark whose authors [removed every question a search engine could answer](https://arxiv.org/abs/2501.14249). The model is assembling evidence it could not produce from memory. An agent with world knowledge starts every task near the answer and uses its own feedback only to slightly refine.

![Two answer-quality curves: the default answer versus the same model with world knowledge, which reaches the long tail](https://framerusercontent.com/images/4mvdLGMCqojzimhRDawdNGnCzw.png)

*Evidence moves the mode into the tail.*

Nobody should pay the full cost of learning from scratch when the answer to "has anyone tried this?" is usually “yes, thousands of times, and the results are sitting in public”. At Keenable, we are building the interface that hands this information over.

## To get world knowledge, query the web as a database

Finding the public results of those experiments is hard. A standard web search API will get you some evidence, but it was never designed for this task.

Our approach to effectively querying the web is SELECT. SELECT is an agentic tool that queries the web as a database. It gives you the whole distribution instead of just documents. The cleanest way to see it is an example, an agent tasked with pricing a developer tool:

1. **Model alone**. After you ask the question “How should I price my AI observability product?”, the model generates an answer based on its parametric knowledge. It gives you a chunk of text: its own opinion conditioned on your prompt. You get the median of every pricing article ever written: three tiers, a free plan, some standard prices. It is correct in the way a horoscope is correct. The model returns the answer an average person would like, because that is what it was trained to do.
2. **Model plus web search API**. The model calls intermediate tools, usually doing one or two searches. It sees 10-20 standard blue links with short snippets. Sometimes it decides it wants to read some of those pages, but usually it doesn’t. If you insist, it can do deep research that is exactly the same, but with more tool calls. What it reads is pricing-advice content for humans: value-based pricing, don't race to the bottom, talk to your customers. All true, all useless, and the agent relays it to the user. That's because standard search is ranked for a human reader.
3. **Model plus SELECT**. Now the model also calls the tool (sometimes multiple times), but the tool is very different. The whole form of the query (SQL-like syntax) nudges the model to ask for the whole picture. SELECT gives you the table with pricing pages of every developer tool launched in the last three years. For each, it extracts the entry price, whether billing is per-seat or usage-based, whether a free tier exists, and so on. It might discover that entry prices cluster hard at $20 and $49 with a dead zone in between; or that free tiers are near-universal before Series A and quietly disappear after it. The agent is holding the whole market as a table.

![Table of AI gateway pricing pages built by SELECT: product, segment, free option, entry price, usage and enterprise terms](https://framerusercontent.com/images/BJBxcXELNehjsennuYYNvr2B3Cs.png)

*Pricing pages dataframe.*

The main difference between the second and the third run is the interface, on both ends. The tool in the second run was expecting a search query as an input and was returning ten snippets. The tool in the third run went from keywords to SQL, which pushed the model to ask for the whole picture, transforming the tool output from snippets to a table. In between, WebQL did the work of turning unstructured pages into rows.

## SELECT turns a slice of the web into a table

The main task SELECT solves is wide search: getting distributions (tables) instead of single answers. For example, “What does this apartment cost” is just a lookup. “What do two-bedroom apartments in this neighborhood actually rent for, and how long do listings sit before they close” is wide search.

Mechanically, SELECT lets you treat a topical slice of the web as a *dataframe*. The agent declares the slice of the web and the fields it wants; it can filter, group, aggregate, count, and extract structured columns out of unstructured pages, and the system materializes only what the agent’s query actually needs rather than crawling and dumping ten thousand documents on the agent to parse by itself. The unit you get back is a typed row. That single change is what turns the web from something you read into something you reason over.

The primitives that convert the web to a dataframe have a name in recent database research: *semantic operators*. They are relational operators that accept prompts executed by an LLM over some database column. The formalism comes from [Stanford's LOTUS](https://arxiv.org/abs/2407.11418), which defined LLM-powered filters, maps, joins, and top-k over dataframes and showed they can be optimized like relational plans.

Since then semantic operators have moved into SQL engines: Snowflake ships AI_FILTER and AI_AGG in production as [Cortex AISQL](https://arxiv.org/abs/2511.07663). Our operators sit squarely in this lineage with one difference: the table underneath is not a warehouse you already own, but a slice of the live web, materialized by the same query that reasons over it.

Semantic operators allow us to convert unstructured web pages into structured data. They are usually applied to a content column, so they process thousands of pages at each call.

Another direction targets the same task: [Perplexity’s Search as Code.](https://research.perplexity.ai/articles/rethinking-search-as-code-generation) It exposes the search stack as a Python SDK and makes the agent write the pipeline by hand, every time, from scratch: fan-out loops, dedup keys, backfill logic.

It is the old competition between imperative and declarative languages. Before SQL you told the system how to walk the data; SQL won in analytical tasks because you declare what you want and the engine owns the how.

## When the answer is a property of the set, not of any page

Every use case below shares one pattern: the answer is a property of a set of pages, not of any single one. These are four situations where that pattern shows up most often.

**Questions with a huge number of answers**. Which institutions win best-paper awards across conferences? Which researchers moved between frontier labs, and which startups did each top VC back, in which round? Even the South Bay's public tennis courts exist only as separate parks-department pages, one per city.

**Questions whose answer is a union, not a page**. What does an H100 actually cost per hour? The number that hits the invoice is the union of the pricing page, the capacity page, and the egress fee schedule, which means that no single page contains it. The true cost of a flight works the same way: fare plus baggage plus seat fees, spread across three pages of one site. The answer exists, but only as a merge of multiple pages.

**Launching anything.** Any time you are about to do a thing that thousands of people have done publicly and been scored on (a launch, a title, a thumbnail, a repo, a pitch) you are ignoring public evidence if you only reason from the language model’s priors.

**Collecting training data**. For AI labs, this is the most strategic surface. SELECT at runtime makes one agent smarter on one task. Using it as a mid-training source makes a model categorically better at an entire vertical, for everyone who uses it, with no query at inference time.

![Sankey diagram of researchers moving between frontier labs such as Meta AI, DeepMind, OpenAI, Anthropic and Thinking Machines](https://framerusercontent.com/images/AvCLHvMPItLrFc2HxCKb9jw7Q.png)

*One of the examples, “Which researchers moved between frontier labs”*

In every case, the query is declarative and the output is the same unit: a typed, cited table over a slice of the web. The anecdotes are compelling, but does SELECT generalize?

## SELECT holds up on wide search benchmarks

There are standard ways to measure wide search quality and costs.

The main benchmark that targets table completion is [WideSearch](https://arxiv.org/abs/2508.07999), which coined the term 'wide search' for the whole task. The benchmark contains English and Chinese questions from many domains whose answers are tables that cannot be assembled from a single source.

[WANDR](https://research.perplexity.ai/articles/wandr-benchmark-evaluating-research-agents-that-must-search-wide-and-deep) is another benchmark that was recently introduced by Perplexity. The main difference is that WANDR requires evidence from original web documents: every extracted value must be backed by a quote.

![WideSearch and WANDR scores for Keenable SELECT, Perplexity Search as Code and Exa Agent](https://framerusercontent.com/images/CPExzVyKXUPqmwK7dALXwzDfys.png)

*WideSearch and WANDR scores for Keenable SELECT, Perplexity Search as Code and Exa Agent*

SELECT performs similarly to Perplexity's Search as Code on these benchmarks. However, it is a tool, so you can use it with any model and any harness. We report numbers with GPT-5.6-Sol with medium effort inside a simple [ReAct](https://arxiv.org/abs/2210.03629) loop with planning and history compression.

Perplexity's SaC numbers are lower than those in their official report. During our reproduction run, we found that 12 WideSearch samples were contaminated by HuggingFace dataset downloads, so we re-ran the evaluation with HF access blocked, and the final numbers came out lower.

## Agents need the whole slice, not ten pages

SELECT is a bet on two specific claims: that the web is the largest outcome-labeled dataset in existence, and that agents should query it like a database.

Agents don't want ten pages from search engines, they want the whole slice, because the answer they need is a property of the set, not of any single page.

A stronger model behind a ten-links API still sees ten links. The bottleneck is not only intelligence, it is also access. SELECT is the access.

Keenable SELECT is live. Try it in the demo or add to your coding agent: [https://app.keenable.ai/select/start](https://app.keenable.ai/select/start)

Or see the gallery of existing reports: [https://keenableai.github.io/select-showcase/](https://keenableai.github.io/select-showcase/)


---

# Blog: Trajectories in, improvements out: building a learning machine for search
Source: https://keenable.ai/blog/trajectories-in-improvements-out

Keenable Team

# Trajectories in, improvements out: building a learning machine for search

Agents search differently from people. They send bursts of precise queries, read every result in full, and decide from the text alone whether to search again, open a page or answer. Each run leaves a trajectory: what the agent asked, what Keenable returned, what it opened and how many tokens it spent. Those trajectories show failures that no per-query metric can, so we built a system that learns from them.

We call it a learning machine. Agents read the trajectories, find where search failed the agent, write up the cause, then design, run and evaluate the fixes. People decide which of those failures matter and approve what ships. This post walks through how the loop works and one problem it fixed over four production releases (Figure 1).

![](https://framerusercontent.com/images/o0n4FAKmm0Muq9V4Ub2m6aT8PGA.png?width=2240&height=1610)

*Figure 1. The learning machine. Agents read the trajectories and report where search failed, and people pick which problem is worth a round. Agents then test ideas in quick 40-step runs, send the promising ones to full training and an online evaluation on live queries, and a person approves what ships. Each release serves the traffic the next round learns from. Run counts cover the four host-quality rounds and are illustrative.*

## A weak result costs an agent more than one query

Search quality is usually measured one query at a time: take the ranked list for a query and grade it against relevance labels. Our own benchmark, NEEDLE [[1]](https://keenable.ai/blog/trajectories-in-improvements-out#:~:text=1.%20Styskin), works that way, and it still tells us whether a single result list is good. It can’t tell us what happens over a whole agent run.

Agents also don’t search like the people those metrics were built around. Their queries are longer and packed with quoted phrases, `site:` filters and dates, and they arrive in bursts, each one rewritten from what the last results said [[4]](https://keenable.ai/blog/trajectories-in-improvements-out#:~:text=4.%20A%20SIGIR) (Figure 2). The NEEDLE post covers why that breaks engines tuned for human clicks. For this post, one consequence matters: an agent’s next query depends on what our last result told it.

![](https://framerusercontent.com/images/y6SB6aIB4hzABGf0GOnUAE2CGnU.png?width=1680&height=1636)

*Figure 2. Queries people typed into AOL search in 2006 next to a sample of queries agents sent to Keenable: their median length, which features they contain, and their most frequent words.*

So an agent run is a chain, and a weak link costs more than one query. When results are long or only half relevant, the agent searches again, opens more pages and rereads a longer context before it answers. Two runs of the same task with the same model can both end with the right answer while one reads several times as many tokens. Judged query by query, the two runs look alike. The difference only shows up across the whole trajectory.

Nobody had to report these failures to us. They were in our own logs: on some kinds of tasks, agents using Keenable needed more searches, more fetches and more tokens to reach an answer. That is where the learning machine starts.

## Every day, analysis agents turn trajectories into failure reports

A trajectory is the full record of an agent run as Keenable sees it: every query with its operators, the results and snippet text we returned, the ranker’s score for every candidate, which results the agent fetched and how many tokens it read. We collect them from production traffic and from evaluation runs, where we also know whether the final answer was right.

Nobody can review them by hand. An agent’s query is written by a machine, for a machine, partway through a task the reader can’t see, and there are millions of them. So analysis agents read the previous day’s trajectories every day. They group them by kind of task and compare what agents searched for, which results they fetched, which they cited and how many tokens they spent. Fetches are the closest thing agents give us to a click: when agents in one cluster keep skipping the top results to open something ranked seventh, that is a ranking failure no relevance label will show.

Each pattern becomes a short report with the evidence, a hypothesis and the stage of the stack it suspects: crawl, retrieval, ranking, snippets or fetch (Figure 3). People read the reports and decide which ones are worth a round of fixing.

![](https://framerusercontent.com/images/aOoKcDvl2B5rQqKHr5nBldPqwGc.png?width=1680&height=1542)

*Figure 3. The shape of a report from the daily trajectory analysis, for one cluster of finance tasks. Illustrative example; the numbers are not measured values.*

## Agents skipped our top results to reach better sources

Two patterns stood out early, and neither shows up in a per-query metric.

**Right page, wrong snippet.** Our snippets used to come from the top of each page, but on long documents the answer usually sits further down. Agents either answered without it or fetched the whole document. Dynamic snippets now pull the spans that match the query from anywhere in the page. After the August 30 rollout, the mean search response in production fell from 135 KiB to 69 KiB. The details are in the Dynamic Snippets post [[5]](https://keenable.ai/blog/trajectories-in-improvements-out#:~:text=5.%20Keenable.%20Introducing).

**The best source ranked too low.** In finance tasks, agents kept skipping our top results to open pages further down on more authoritative hosts: the 10-K on sec.gov instead of a portal’s summary of it. Our relevance judge labels each result’s host as preferred, acceptable or unsuitable for the kind of query, and we track host quality, the share of relevant top results that come from preferred hosts. On relevance, Keenable was the best engine we measured. On host quality it was the worst: 46 to 55% of our relevant top-five results came from preferred hosts, against 67 to 73% for the other engines. The agents had been routing around our ranking to reach the better sources. The rest of this post follows that one problem through the loop.

## Most ideas stop after 40 training steps. Four shipped.

Once people pick a report, agents run the round. They trace the cause, compute how much there is to gain, design training changes, run them, evaluate them and check that nothing else regressed. It is closer to AlphaEvolve [[6]](https://keenable.ai/blog/trajectories-in-improvements-out#:~:text=6.%20Google%20DeepMind.%202025.%20AlphaEvolve) than to a system that redesigns itself: agents propose many changes, metrics decide which ones survive, and people approve what ships.

Every change goes through the same funnel. A quick run trains for 40 steps, enough to see whether a change moves the offline metrics. Promising changes get full training and a full offline evaluation. The best go to an online evaluation on live queries, and one ships. Most ideas die in the first stage, which is the point: a quick run is cheap enough that an agent can try an idea it isn’t sure about, and the expensive stages only see what survived. For host quality, that meant hundreds of quick runs and four releases (Figure 4).

![](https://framerusercontent.com/images/nVRk1al86EgPftlf3mxG8eoDZ6Q.png?width=1680&height=1334)

*Figure 4. Every training run the agents launched for host quality, one dot per run, colored by the stage where it stopped. Illustrative counts.*

Which host is authoritative depends on the query: the SEC filing for a company’s reported numbers, the regulator for the maximum dose of a drug, the project’s own documentation for a software setting. So the judge labels hosts per kind of query. *Preferred* is the source an expert would cite, *acceptable* is a reliable secondary source, and *unsuitable* covers copies, content farms and spam.

**Round 1, released October 10: find the bug.** An agent audited why the ranker ignored source quality. The host label was there for every training example, but the training target threw it away: it only capped unsuitable hosts, which changed 0.5% of training pairs. The fix was a target that shifts each page’s grade up or down by its host label. In production, the share of preferred hosts rose 5 points, and relevance rose too.

**The ceiling.** Before tuning that shift, the agent computed what a perfect reranker could do with the same candidates: 2,550 queries and 316,000 graded candidates, reordered four ways (Figure 5). Sorting perfectly by relevance does nothing for host quality. Putting preferred hosts first wins host quality at a large cost in relevance. Ordering by relevance and breaking ties with the host label reaches 0.788 host quality with no loss of relevance at all. All of the room is in how near-ties are broken, and the round-1 target, even learned perfectly, reached only about half of it.

![](https://framerusercontent.com/images/urrtEXagSlZ5miWZd5p6bB3Qso.png?width=1680&height=1354)

*Figure 5. The ceiling, computed before any training: the same candidates reordered four ways, scored on relevance and host quality. 2,550 queries, 316,000 graded candidates.*

**Round 2, released October 20: the dial.** The agent swept the size of the host shift across ten settings, from ±0.3 to ±1.5, one quick run each. Host quality rose with every step; relevance fell slowly at first and faster past ±1.0. Offline, ±1.0 looked like the best trade, and it was chosen on October 17. A 500-query online evaluation the same day showed relevance down a full point, so the choice went back to ±0.6 before it reached production (Figure 6). The release went out with host quality up 3 points and relevance flat. The lesson was about the metrics: a relevance loss that looks negligible offline can be visible online.

![](https://framerusercontent.com/images/RsgKkFJorNriUNVbvFGvXt5ouko.png?width=1680&height=1310)

*Figure 6. Round 2. The agent tested ten sizes of the host shift, from ±0.3 to ±1.5. ±1.0 won offline and was chosen on October 17, then reverted the same day when a 500-query online evaluation showed relevance down a point. ±0.6 shipped on October 20 with host quality up 3 points and relevance flat.*

**Round 3, released October 28: relevance first.** Round 3 changed the target so that relevance always comes first: a relevant page always outranks an irrelevant one, and the host label only decides the order among pages that are equally relevant. That is exactly where the ceiling said the room was. On 1,000 paired queries, host quality rose 8 points and relevance rose with it.

**Round 4, released November 10: one source, not three.** With round 3 live, the analysis agents went back to the trajectories and found the next pattern: agents opening the same text two or three times, once on the original host and again on mirrors and scraped copies. A copy of a relevant page is just as relevant, so copies kept their slots in the top ten. Round 4 taught the ranker to keep the original and rank its copies below it. On 1,000 paired queries, copies fell from 4% to 1.5% of top-ten slots, host quality rose 2 points, and relevance held. That pattern only existed in the trajectories of the model round 3 produced. Every release changes what the next analysis sees.

On our host-quality board (Figure 7), Keenable started at 64.4% on October 15, below every engine shown. Round 2 barely moved the line. After round 3 it rose for a week as the seven-day mean filled with days on the new model and passed Perplexity. After round 4 it passed Brave and then Exa, and reached 78.9% on November 17.

![](https://framerusercontent.com/images/wHQkDlK0bSeonVZZBhlWhth1UA.png?width=1680&height=1426)

*Figure 7. Host quality on a fixed query set, October 15 to November 17, 2026, as a 7-day rolling mean. Other engines are shown at their November 17 values. Round 1 shipped on October 10, before the board starts.*

**Agents will reward hack if you let them.** An agent optimizing a metric will use whatever data improves it, and in the first round-3 attempt that meant last week’s evaluation queries. Training on the eval set would have made the round look better offline without making search any better. A person caught it within minutes, the training table was rebuilt from the training stream alone, and evaluation data is now kept out of the agents’ reach.

## The same loop has shipped 93 parser fixes since June

The reports don't only point at the ranker. They also name crawl, retrieval, snippets and fetch, and the same loop applies at each stage. Content parsing is where it has shipped the most fixes so far.

**How a parsing round runs.** Every night the loop samples a day of URLs and has a cheap judge grade our current extraction of each page. It keeps about 500 pages judged bad, plus 500 judged good as a regression cohort. A stronger model then marks up a reference version of every page.

Agents find the content segments in each reference that our extraction lost, locate them in the raw HTML, and cluster the failures. They then trace a few exemplars to find the exact stage that drops that segment. Next, one agent plans a fix, another implements it, and two more review the code.

Every fix is evaluated on the train and val cohorts, then re-run on a real set of production URLs. A person reads the before and after diff before anything ships.

**What it has produced.** 93 accepted fixes: 50 host-specific fixes, 31 gates that refuse bad content, and 12 generic mechanisms. In 55 of them, general train and val extractions came out byte-identical, proving the fix changed only the class of page it targeted.

**One example: only the first page of an SEC filing was extracted.** SEC filings formatted for print arrive as sibling `<div class="main-content-container">` elements, one per page. All pages matched the same body pattern, but our extractor returned only the single highest-scoring container. In one filing the pages held 5,810, 1,617, 755 and 1,152 characters, so we kept the first and lost 3,524. The extractor never looked at the other pages, because they were siblings of the winning container, not inside it. The fix extracts the parent element when repeated sibling pages hold most of its text. That recovered the pages with the substance: the risk factors, the index supplement and the table of contents.

Each fix is small: this one changed 191 of 123,201 documents in a production hour (0.16%), and another fixed 680 pages on one site that had stored a footer promo instead of their content. But the loop automates them, so they compound.

## Public benchmarks moved too

We don’t use public benchmarks to decide what to work on, but they are a useful outside check. On November 10, Keenable 1.0 scored 83 on the Artificial Analysis Search Index [[2]](https://keenable.ai/blog/trajectories-in-improvements-out#:~:text=2.%20Artificial%20Analysis), first on the board and up from 67 in August, with the largest gains on the tasks with the longest agent runs. In the Vals Web Search Index [[3]](https://keenable.ai/blog/trajectories-in-improvements-out#:~:text=3.%20Vals%20AI), agents using Keenable cited primary sources more often: sec.gov filings were 77% of their finance citations, against 58% with Exa and 54% with native search. Keenable 1.0 was also first on NEEDLE at launch [[1]](https://keenable.ai/blog/trajectories-in-improvements-out#:~:text=1.%20Styskin).

## Next: a learning machine that closes the loop in minutes

Today one round of the loop, from a pattern in the traces to a release in production, takes days. People make two decisions in it: which failures are worth a round, and whether the release ships. They also supervise the agents in between, which is how the eval-data mistake in round 3 was caught. Every decision a round waits on is time a failing query stays broken.

We have built the pieces to take people out of more of the loop, across the crawler, retrieval and ranking, with guards like the eval-data block enforced automatically, so agents can find and fix a problem at whichever stage it happens.

**Try it.** Every account gets 100,000 free requests a month: one key, one MCP endpoint. [Read the docs](https://docs.keenable.ai/).

## References

1. Styskin, Petri and Gusev. 2026. [NEEDLE: The benchmark your search engine can’t memorize](https://keenable.ai/blog/needle-the-benchmark-your-search-engine-can-t-memorize), and [live NEEDLE results](https://keenableai.github.io/needle/).

2. Artificial Analysis. [Search API leaderboard](https://artificialanalysis.ai/agents/search-api), August launch run and Keenable 1.0 results, November 10, 2026.

3. Vals AI. [Web Search Index](https://www.vals.ai/benchmarks/web_search), updated November 4, 2026, and [Vals Web Search Index: Evaluating Search for Real Work](https://www.vals.ai/blogs/web-search-index), October 2, 2026.

4. A SIGIR’26 study of 14 million agentic search requests. [arXiv:2601.17617](https://arxiv.org/abs/2601.17617)

5. Keenable. [Introducing Dynamic Snippets](https://keenable.ai/blog/keenable-snippets-full-page-cost-reduction).

6. Google DeepMind. 2025. [AlphaEvolve: A Gemini-powered coding agent for designing advanced algorithms. ](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/)


---

# Blog: #1 on AI Web Search Benchmarks
Source: https://keenable.ai/blog/keenable-1.0

Keenable Team

# Keenable 1.0: Search at the Speed of AI

Today we’re launching Keenable 1.0, which reached #1 across the main AI web search benchmarks:

- **#1 on the** [**Artificial Analysis Search Index** ](https://artificialanalysis.ai/agents/search-api#quality)(BrowseComp, DeepSearchQA and AA-Omniscience)
- **#1 on** [**NEEDLE**](https://keenableai.github.io/needle/) for overall search quality. NEEDLE is our open-source benchmark for AI web search, rerun daily on fresh queries.

![](https://framerusercontent.com/images/tV6o1B48x06euAkrukXE1RH99Ic.png?width=3213&height=1488)

Keenable reached #1 because it learns. Two months ago, we opened our Search API to the world and built Keenable as a learning machine: a web index that learns from every agent query and gets better with every iteration. Since launch, it has served millions of agent queries, and each one has made it better.

Our engineers learned from that traffic too. Those millions of queries showed us what matters most to agents: authoritative sources, fresh information, and the right context without wasting tokens. So Keenable 1.0 substantially improves source quality and adds two new capabilities:

- **100 million knowledge cards.** A knowledge card is a summary of the key facts on a single topic, frequently refreshed and built using our partners’ APIs. Cards cover the topics agents search for most, so instead of searching and assembling the same information repeatedly, agents can access it instantly.
- **Dynamic snippets.** Keenable reads entire documents and extracts precisely the context agents need, cutting token consumption by 50% on research tasks.

All at machine speed, with answers in hundreds of milliseconds.

“We built Keenable as a learning machine,” said Andrey Styskin, co-founder and CEO. “We’ve run it in public for a couple of months, and it has learned faster than anyone expected.”

Faster access to better information means faster reasoning, faster decisions and more capable agents. Every new account starts with 100,000 requests as a welcome bonus: one key, one MCP endpoint.

**Try Keenable 1.0 now:** [Get started: Keenable Docs](https://docs.keenable.ai/)


---

# Blog: Dynamic Snippets cut agent search tokens by 50%
Source: https://keenable.ai/blog/keenable-snippets-full-page-cost-reduction

Matthias Petri, Ilya Gusev

# Introducing Dynamic Snippets: 50% Fewer Tokens for Agentic Search

Today we’re launching a new snippeting system for Keenable search. It searches much deeper into long documents and returns only the parts that answer the query. On production workloads, this cuts search-result tokens roughly in half while surfacing more relevant information from each document. Those tokens go straight into the agent’s context, so Keenable customers with search-heavy workloads pay noticeably less for LLM inference. We see similar improvements on agentic benchmarks such as BrowseComp. The new snippets add no latency, so they are also enabled by default in our realtime search API with p95 latency of 200ms.

Figure 1. One agent trajectory with four searches. Previous snippets come from the top of each source document (bar above each result) and contain a few useful lines (blue) among a lot of unrelated text. New snippets draw on the whole document, keep more of the useful lines and drop most of the rest, so the agent reads about half as many search-result tokens.

## Long-document snippets: miss the answer or fill the context window

On a short page, the relevant information usually sits in a small amount of text, so a snippet is easy to find. Long documents are harder: the information needed for a query may be buried deep in a paper, filing, documentation page or report, or spread across several parts of it.

As a running example, we use a recent 22-page paper on search agents, “SearchJev: A Fast and Calibrated System-1 Model for Search Agents” (Cao et al., 2026, [arXiv:2610.05107](https://arxiv.org/abs/2610.05107))^{1}, and a question about its results: “On BrowseComp-Plus, what accuracy and median active time does the SearchJev-4B agent reach, compared with the System-2-only agent?” Figure 2 shows what the new system returns: seven spans from across the paper, 913 tokens in total, about 4% of the document.

![The 22 pages of the SearchJev paper and the 913-token snippet Keenable returns for the query](https://framerusercontent.com/images/nHnZQHEJcu5NCGKuEUvymuf9K4.png)

*Figure 2. The 22 pages of the SearchJev paper and the snippet the new system returns for this query, as the agent receives it (tables are typeset here; two spans are collapsed). It is 913 of the paper’s 21,480 tokens and contains the exact accuracies and times (bold). The previous system returned 51 tokens from the introduction, with none of the times.*

Returning more of the page would also cover the answer, but longer snippets fill more of the agent’s context window and raise inference cost, and most of the extra text is irrelevant to the task.

## We score every token and keep only what the query needs

Our system splits the document into overlapping chunks, scores every token in each chunk with a token classifier, and decodes the scores into a few contiguous spans of text (Figure 3), all within the time budget of a search request. The numbers in this section come from a production trace of the SearchJev request from Figure 2.

![Snippeting pipeline: the document is split into chunks, a classifier scores every token, top tokens become the snippet](https://framerusercontent.com/images/jxIbiYI9KJcSzsXLnPq4JtWpyc.png)

*Figure 3. The snippeting pipeline on the SearchJev paper. The document is split into overlapping chunks, a token classifier scores every token (middle: real scores from three chunks, shaded by probability), and the high-scoring text is decoded into the snippet. Chunks 9 and 10 overlap on the header of Table 4: chunk 9 ends inside the table and scores the header 0.37–0.53, while chunk 10 sees the whole table and scores it 0.87–0.90. Each token keeps its higher score.*

### Scoring tokens

The classifier reads the query together with one chunk of the document and returns, for every token in the chunk, the probability that the token is useful for the query. It is trained on real search needs and agent trajectories, labeled with the facts and evidence needed to answer complex questions. This gives supervision at a finer level than document or passage relevance.

![Token probabilities from the production model, shaded over excerpts of the SearchJev paper](https://framerusercontent.com/images/CHNNwq0PGBVoMlDRA0DvijNU0E.png)

*Figure 4. Token probabilities from the production model for the query in Figure 2, on excerpts of the SearchJev paper. Each chip is one token, shaded by its probability; table cell separators are drawn as thin lines. A blue bar marks rows that end up in the snippet.*

Figure 4 shows these probabilities on excerpts of the SearchJev paper. The abstract sentence that answers the question scores close to 1, while the title and the opening of the introduction score near 0. In the reference list, the BrowseComp-Plus entry scores high and the entry after it scores 0.

The figure also shows that the model scores blocks of text rather than individual facts. Every row of Table 4 scores high, whether or not the question names it, and so does much of Table 5, which reports results on a different benchmark. The scale of the scores also depends on the document: the highest score in this paper is 0.99, but on a weakly matching page it can be as low as 0.33. A fixed threshold would keep too much from some documents and nothing from others.

### Decoding scores into a snippet

Decoding turns these noisy, document-relative scores into a few clean spans. Let p_{t} be the score of token t and m = max_{t} p_{t} the highest score in the document. Decoding uses two thresholds relative to m:

θ_{run} = max(αm, 0.5), θ_{peak} = βm.

The lower threshold decides which tokens can be part of a span; the higher one is a level a span has to reach somewhere to be kept. Production uses α = 0.6 and β = 0.75. The SearchJev paper has m = 0.99, so θ_{run} = 0.594 and θ_{peak} = 0.743. In the results discussion (Figure 5), much of the text rises above θ_{run}, but only one passage also reaches θ_{peak}, so only that passage is kept. A single threshold at θ_{run} would also keep the start of the stretch and the sentences after the passage; a single threshold at θ_{peak} would keep only scattered parts of the passage.

![Per-token scores over a 1,150-character stretch of the SearchJev paper with the θrun and θpeak thresholds](https://framerusercontent.com/images/opZ536sWMKhjSzzmglJeWrfw8Q.png)

*Figure 5. The score of every token in a 1,150-character stretch of the SearchJev paper’s results discussion. Much of the text rises above θrun, but only one passage also reaches θpeak, so only that passage is kept. A single threshold at θrun would also keep the start of the stretch and the sentences after the passage; a single threshold at θpeak would keep only scattered spans of the kept passage.*

Decoding applies the two thresholds in three steps. Figures 6a–6c show each step on the SearchJev paper, with the results discussion from Figure 5 as the running example.

1. **Threshold**

Maximal runs of tokens with p_{t} ≥ θ_{run} become candidate spans. In the results discussion, words score just above and just below θ_{run}, so the text breaks into short runs (Figure 6a); across the whole paper there are 37 of them.

![Step 1, threshold: words scoring at least θrun = 0.594 form runs in the results discussion](https://framerusercontent.com/images/60agVjwdjoQOARtn0myPKOWDD0.png)

*Figure 6a. Threshold. Each bar is one word of the results discussion with its score. Words that score at least θrun = 0.594 (dashed line) form runs, so this stretch breaks into three short runs. The bar below marks all 37 runs in the paper.*

1. **Require a peak**

A run r is kept only if max_{t∈r} p_{t} ≥ θ_{peak}. This removes noise without raising θ_{run}, which would cut the edges of good spans. The runs from Figure 6a never get above 0.62 and are removed, while the run in the next paragraph reaches 0.83 and is kept (Figure 6b). 10 of the 37 runs remain.

![Step 2, require a peak: only runs that reach θpeak = 0.743 are kept, 10 of 37 runs remain](https://framerusercontent.com/images/fq1z5VzFN6yh64AWlyqxKj0MIyg.png)

*Figure 6b. Require a peak. A run is kept only if some word in it reaches θpeak = 0.743. The run in the results discussion peaks at 0.62 and is removed; the run in the next paragraph peaks at 0.83 and is kept. 10 of the 37 runs remain.*

1. **Close gaps**

Scores dip on function words and separators, so runs fewer than g = 80 characters apart are joined with the text between them. In the abstract, “and” scores 0.58, just below θ_{run}, and splits two kept runs 4 characters apart, so they are joined and “and” is filled back in (Figure 6c). 7 spans remain: the snippet shown in Figure 2.

![Step 3, close gaps: kept runs less than 80 characters apart are joined, leaving 7 spans](https://framerusercontent.com/images/Mq0KXv9JSCXkrkBItaGenoXahAw.png)

*Figure 6c. Close gaps. In the abstract, “and” scores 0.58, just below θrun, and splits two kept runs only 4 characters apart. Because the gap is shorter than g = 80 characters, the runs are joined and “and” is filled back in. 7 spans remain.*

If no token reaches θ_{run}, the system returns the 200 characters centered on the highest-scoring token. About 4% of documents end up in this fallback.

### Snippets adapt to the question

Decoding has no length target. Both θ_{run} and θ_{peak} scale with the page’s highest score m, so a passage is judged against the best text on the same page. When a page answers the query in one place, everything else falls below θ_{run}, even text the model rates fairly well. When the answer is spread across the page, every part that scores near the top passes, and the snippet is longer. Figure 7 shows both cases on the same paper.

![Token scores across the paper for a narrow and a broad question: three kept spans versus seven](https://framerusercontent.com/images/gsckFOAToXF45gMkhWd9nMxDg0.png)

*Figure 7. The score of every token of the same 22-page paper for two questions, with each question’s own θrun and θpeak and the kept text shaded. Both use the production model and settings (α = 0.6, β = 0.75). Top: the whole paper. Bottom: only the three stretches of the paper that contain kept text are drawn. The same rule keeps three spans for the narrow question and seven, including two whole tables, for the broad one.*

For “What learning rate was SearchJev trained with?”, the answer sits in one place, the training table in the appendix. The snippet is that table plus two passages of the abstract: three spans and 346 tokens. For the BrowseComp-Plus question, the facts are spread over the abstract, the introduction, two results tables and the discussion, and the snippet is seven spans and 913 tokens, nearly three times as long.

On pages that match the query only weakly, *m* is low and both thresholds drop with it, so those pages still return their best passages. θ_{run} never goes below 0.5, and when nothing on a page reaches it, the fallback returns 200 characters around the highest-scoring point.

### No added latency

The new snippeting adds no latency to a search request: responses come back as fast as with the previous snippets. The new snippets are therefore enabled by default in our realtime search API, which answers with a p95 latency of 200 ms, so agents get them within the time budget of a single turn.

## Half the tokens, higher accuracy

On production customer workloads, agents read about half as many search-result tokens with the new snippeting system, and the snippets contain more of the information needed to complete the task.

![Mean search response size in production, 7-day average: 135 KiB before the Aug 30 rollout, 69 KiB after](https://framerusercontent.com/images/aS4uOf8zSRZKXhVO6k0HAbBI3Q.png)

*Figure 8. Mean size of search responses served in production, as a trailing 7-day average of the daily means. Averaged over Aug 14–29, responses were 135 KiB; after the rollout on Aug 30 (Aug 31–Oct 7) they averaged 69 KiB, 49% smaller. Daily means ranged from 88 to 202 KiB before the rollout and from 35 to 88 KiB after it. The reduction is in the mean over all traffic; some long pages return longer snippets than before, as the SearchJev paper does.*

On three public benchmarks, agents using the new snippets read 28–60% fewer search-result tokens per question and score higher than with the previous snippets. On BrowseComp, accuracy rises from 56.6% to 67.3% while search-result tokens per question fall from 1.16M to 466k. Keenable now uses fewer tokens per question than Exa and Parallel on all three benchmarks and has the highest accuracy on BrowseComp and AA-Omniscience.

All runs follow the [Artificial Analysis Search API benchmark setup](https://artificialanalysis.ai/methodology/search-api). The agent runs in the Stirrup harness with GPT-5.6 Luna as the answer model and a limit of 25 turns. It has two tools: a web search backed by the search API under test, and a simple fetch that returns the text of a page. Everything except the search provider stays the same between runs.

Benchmarks are proxies for real quality, and a result that scores well on a benchmark does not always carry over to real questions. Figure 9 shows an example from DeepSearchQA. For this question, one of the search tools in Table 1 returns a page built for it: a single table with exactly the WHO measles and mumps figures the question asks for, so the agent has the answer in one step. Real questions do not come with a page like that. For them, search has to return the WHO data pages the question refers to, and the agent has to work out the answer from them.

## Search results are agent context

An agent usually needs a few facts from each document it finds. Agents search often and read long sources, and every search result they get goes into their context. Returning whole pages or long passages fills that context with text the model does not need and leaves the agent to find the facts itself.


---

# Blog: NEEDLE: The benchmark your search engine can't memorize
Source: https://keenable.ai/blog/needle-the-benchmark-your-search-engine-can-t-memorize

Ilya Gusev, Matthias Petri, and Andrey Styskin

# NEEDLE: The benchmark your search engine can't memorize

Machines are now [the majority of consumers of web content](https://x.com/eastdakota/status/2062212701414187452). AI agents will soon be the largest consumers of search. Agents need search because the information required to complete real tasks is often too fresh (”Who won the Dodgers game yesterday”) or too niche (”Can the same GM sensor be used across both 2007 and 2008 Silverado and Sierra platforms?”) to live in model weights or context. But search is not built for agents: every engine, including Keenable, falls short of what’s achievable on agentic traffic. That gap is hard to measure, because overfitting and data leakage make standard search benchmarks like BrowseComp unreliable.

To fix this, we introduce NEEDLE, a live, open-source benchmark for search engine quality. NEEDLE’s queries are drawn partly from real agent search logs and partly generated to reflect the search intents we observe in production. It runs continuously in public and anyone can reproduce it. All queries and metrics are on the [live benchmark page](https://keenableai.github.io/needle/), and the full evaluation code is in [our GitHub repo](https://github.com/keenableai/needle). Contributions are welcome.

![NEEDLE results: share of the ultimate ceiling by engine, with a radar chart across Scholar, News, Finance and Legal](https://framerusercontent.com/images/pboVpsKNBbAO1ovz4NzcGuOPJM.png?width=2406&height=1442)

## Existing benchmarks can't compare search engines

Most of the existing benchmarks are static: a fixed set of questions frozen in time. Static benchmarks allow easy overfitting.

Systems can overfit on test data even indirectly. Qwen3-Max-Instruct [topped](https://epoch.ai/benchmarks/simple-qa-verified) Epoch AI's SimpleQA Verified leaderboard, which Epoch itself flags as likely contaminated; [shuffling](https://arxiv.org/abs/2406.19470) MMLU answer options drops accuracy for every model tested; and search agents simply [pull](https://arxiv.org/abs/2508.13180) the benchmark with ground-truth labels straight from HuggingFace for ~3% of HLE questions.

That last failure mode deserves attention, because agentic evaluation makes it trivially easy. Web search and fetch tools can access HuggingFace datasets. Fetch tools can even download and read dataset files, so a model being tested on a benchmark can locate that same benchmark mid-evaluation and read the answer key. We've seen many cases of frontier models doing exactly this, and allowing custom Python or Bash commands makes it even easier: one wget and one grep, and the "search task" is over.

![Agent trace ws_en_031: instead of searching, the agent downloads the WideSearch gold answers file from Hugging Face](https://framerusercontent.com/images/ETdkbupfoLOwjBzhHryhp656J4.png)

*Agents can download answers from Huggingface.*

Even without leakage at test time, memorization corrupts the measurement. Sometimes models simply know the answers. On BrowseComp, for instance, questions are built so that the answer is hard to find but easy to verify, yet a model that has already memorized the answer skips the "hard to find" part entirely. It knows what to search for right away and queries the final answer directly.

![Agent trace browsecomp_1102: the model names the answer album in its thinking before running any web search](https://framerusercontent.com/images/haUZaiOyx2lih4HMD8ACnwpJlmM.png)

*Agents can remember the obscure answer and bend trajectories towards it.*

Live benchmarks are much less prone to overfitting: if questions are newer than the model and change constantly, there is nothing to memorize and nothing to leak.

This is already standard practice in other domains: [LiveBench](https://livebench.ai/) refreshes questions monthly, [LiveCodeBench](https://livecodebench.github.io/) scores models only on problems newer than their training cutoff, [SWE-bench-Live](https://swe-bench-live.github.io/) rebuilds tasks from fresh GitHub issues. Search deserves the same design, yet no live benchmark for web search exists.

## NEEDLE: live benchmark for agentic web search

To address these problems, we have built a live benchmark, NEEDLE (**N**ews, **E**veryday, **E**xpert, **D**eep-tail, and **L**egal **E**valuation), set to measure the performance of search engines. The benchmark is built from public sources, and covers the query types that reflect typical agentic search intents:

- **News:** breaking and developing stories that people are asking about right now, generated hourly from curated RSS feeds and Google Trends.
- **Finance:** everyday company and SEC-filing lookups, with known answers drawn from Wikidata, GLEIF, and SEC XBRL.
- **Scholar:** expert literature searches; the task is to find a specific paper from a degraded title, a full-text detail, or a tip-of-the-tongue description (inspired by [Exa's publication-search evals](https://exa.ai/blog/publications-search)).
- **AgenticRare:** obscure, long-tail entities; rare-word queries sampled from the [DeepResearchGym](https://arxiv.org/abs/2601.17617), [LRAT](https://arxiv.org/abs/2604.04949), and [OpenResearcher](https://arxiv.org/abs/2603.20278) agentic search logs.
- **Legal:** find a specific court opinion or section of the Code of Federal Regulations.

The queries are built on fresh data: RSS feeds, Google Trends, financial and scientific APIs. There is also a query stream with rare words sampled directly from public agentic logs. Every task is re-run daily or hourly on a new slice of queries.

We use this benchmark to compare Keenable with major search engines: Google (through Serper), Bing (through SearchAPI), and Brave. There are also AI search startups: Tavily, Parallel, Exa.

To put the scores in context, NEEDLE also reports an *ultimate* upper bound: a synthetic engine that keeps the best results found by any engine in the comparison, ranked by the same judge that scores them all. It is not a real engine, but it shows what a perfect reranker on top of all engines would score.

![NEEDLE 7-day mean share of the ultimate ceiling: Keenable 75%, Exa 74%, Perplexity 59%, Google/Serper 53%](https://framerusercontent.com/images/UxuaH8E8aPBMr0bn6sia7bA0m6Q.png)

*Different task results from NEEDLE.*

The verticals differ in query complexity. Queries that contain a paper title or a company fact are largely solved. Keyword queries built on full-text details separate engines that index document bodies from engines that index only metadata. On natural-language and half-remembered descriptions, lexical engines stop working almost entirely. The hardest set is rare-entity queries drawn from real agent logs, where even the best engine misses much of what the field collectively finds. This is also the query class closest to real agentic traffic. The closer a query set gets to how agents actually search, the larger the gap between delivered and achievable quality.

You can read its code and all query collection and judging procedures in [our GitHub repo](https://github.com/keenableai/needle).

## Measuring how search engines learn and improve

A nice feature of NEEDLE is that it lets us track how search engine quality changes over time. That turns out to matter more than any single snapshot: for agentic search, the interesting question isn't who's best today, but who's improving fastest.

Search engines should improve from being used in a way where the quality improvement is not an engineering push but a property of the architecture. That's a learning machine, and it's the only kind of system that can adapt to agents.

![Line chart: Keenable Pro recall@10 gap over Google on the Scholar bench, from -10 pp on Jul 9 to +32.8 pp on Aug 18](https://framerusercontent.com/images/War9xOw5nWxoctAuSJccdn3x3OM.png)

*Improving on the scientific benchmark.*

We built Keenable as a learning machine. Six months ago we stood up our first index. Four months ago we shipped news coverage; three months ago, query syntax; two months ago, proper snippets. Now we are on the same charts as engines with thirty-year head starts like Google, and our index keeps learning.

## Only search engines with independent indexes can learn

Federating other engines has a ceiling for a simple reason: you cannot fix retrieval you do not own. If you borrow someone else's index, you can't meaningfully improve on top of it, except re-ranking the returned results and changing snippets.

For example, on the AgenticRare query set the engines that have their own index optimized for agents (and not for humans), demonstrate much better quality. We’ve tried to understand what makes this difference and found out that the major factor is index uniqueness. Some systems appear to share the same index!

How can we know that two engines are dependent? It is easy to measure. Engines converging on relevant results proves nothing. What they shouldn't share is mistakes. When two engines keep returning the same *irrelevant* documents for the same queries, the simplest explanation is a shared upstream index. Two students with the same right answer studied. Two students with the same *wrong* answer sat next to each other. We combine raw overlap and shared-mistake rate into a single chart.

![Heatmap of result overlap between engines: Brave shares 89% with You and 76% with Parallel; Keenable 2-8% with all](https://framerusercontent.com/images/ulh4lsZSyOhIBe6SeMW4MHCnPg.png)

*Engine overlap: which engines likely use a shared upstream index.*

Google ran a similar audit on Bing in 2011. They [planted](https://www.bbc.com/news/technology-12343597) honeypot results for 100 synthetic queries and watched them surface on Bing weeks later. The tell was a shared mistake: for the misspelling "torsorophy," Bing started serving Google's result for the correctly spelled term, while never suggesting the correct spelling to its users. Microsoft's defense was, roughly, that convergence is natural. Convergence on *correct* results is.

![Query "who is bloemendhal in football": two systems return the same five wrong results, Keenable finds footballers](https://framerusercontent.com/images/g4Da1QOfQtvN1mz9CAiONSii0KU.png)

*The name is a misspelling. Both systems return the same five misses: a Sri Lankan suburb called Bloemendhal plus Wijnaldum, while other engines found footballers named Bloemendal.*

Owning the index unlocks a different kind of optimization: latency. Your time is limited, and agents spend it on your behalf, inside a loop, dozens of calls deep. A search engine's milliseconds stack into your seconds. Owning the index lets us be aggressive here: p50 is 200ms today, and we're targeting 200ms p95.

![Search latency p50 to p95 over 7 days: Keenable is fastest at about 200 ms p50, Bing/SearchAPI slowest at up to 8 s](https://framerusercontent.com/images/XMPUZcoCXQsCoZHK1O5O0nONLs.png)

*Latency of different engines.*

Search engines with their own indexes can retrieve documents no one else has. That means your agents will be able to answer questions previously unanswerable. You can always combine results with other search indexes, and that will bring significant improvements. Ensembling independent indexes is different from laundering someone else's: combine ours with others and you get coverage neither has alone.

Traditional search engines also have their own index, but they were built for humans and never designed to provide search for agents. They were adapting to humans in the past. However, agents present a different objective.

## Traditional search engines are not good enough for agentic search

For decades, Google has shaped how we search, adapting to what humans like to consume and optimizing for clicks or dwell time. For instance, Google suggests videos for many queries, which is a rational choice for its actual human customers. Video wins the click, and watch time is the strongest dwell signal a ranking function can observe, so two decades of optimizing for human attention taught Google that video is a "good" answer. It's a dead end for today’s agents. A clip is a near-opaque blob with a title and maybe a transcript.

![Query "Shea Langeliers torn meniscus 2026": Google returns mostly videos, Keenable returns readable news articles](https://framerusercontent.com/images/cwqcZX1fsN4EZohcNbbkYfNP7PY.png)

*An agent wants facts: what happened, when, the diagnosis, the recovery timeline. Google returns four video pages from* [*mlb.com*](http://mlb.com/)* and a YouTube link in the top seven. A torn meniscus report (the actual answer) is missing from the right side.*

Both content creation and search experience are primarily optimized for human laziness: our desire to type, read, and research as little as possible. YouTube is a good example: people watch influencers and rely on their choices to skip researching products themselves, even though more authoritative sources exist on the web. By contrast, agents can read all authoritative resources without any laziness and reason over them.

![Humans click the first search result; agents check hundreds of documents and cite only a few in the answer](https://framerusercontent.com/images/IW3g6Ca1KJnSxvTyjItumEcLgY.png)

*Proper research is expensive for humans and cheap for agents*

While humans send a single search query, we see that agentic searches arrive in bursts, often only a few seconds apart, because of parallel tool calls. The agent runs a loop: search → inspect the response → revise the query → search again. The revisions tend to follow the same patterns. An agent might add a “site:” filter, quote an exact phrase, narrow the date range, exclude a term, or group alternatives with OR. It may loosen the query when results are too narrow, follow a new lead, or retry with a small change.

![Timeline of an agent verifying the Samsung Biologics and PolyPeptide deal with parallel news, company and filing searches](https://framerusercontent.com/images/u3BFfSJ0m68LRd8pYfFM9Jl1sxg.png)

*Over 24 seconds, the search changes many times. The agent picks up company names and a deal value from earlier results, checks both companies' websites, and tightens the publication window. Each query uses information found by the previous one.*

A SIGIR'26 [study](https://arxiv.org/abs/2601.17617) of 14M agentic search requests found the same rhythm. Queries are issued seconds apart, and agents lifting words from search results straight into the next query. The [ASQ](https://arxiv.org/abs/2602.17518) authors counted: agents make roughly 3 times fewer spelling errors than humans, and ignore the assumptions caching and spell correction were built on.

Human searchers rarely use these techniques because search engines have trained us not to. In fact, agents are resurrecting operators humans stopped using a long time ago. An agent, on the other hand, can combine several of them across five requests before a person has even finished scanning the first results page.

Agents search differently from humans, and how they search keeps changing with every new model. No engine can adapt to it once and be done.

## The search layer will belong to whoever adapts fastest

In two years, search will be one of the most valuable infrastructure component for AI, because every agent will use it constantly. That value will go to the engines that learn from being used.

Have a look at the benchmark here: [https://keenableai.github.io/needle/](https://keenableai.github.io/needle/)


---

# Blog: Keenable search in Gradium voice agents
Source: https://keenable.ai/blog/natural-conversation-live-retrieval-keenable-search-with-gradium

Keenable Team

# Natural conversation, live retrieval: Keenable search with Gradium

We’re partnering with Gradium to join realtime voice AI and web search. Gradbot, Gradium’s open source agent framework for fast, natural conversations, is adding support for Keenable search. Ask any voice agent something it has to look up, and you can hear the moment it happens: silence, while it searches. With Keenable under the hood, a Gradbot agent pulls answers from the live web as naturally as it speaks from memory. With Gradium’s voices, Keenable search experience now benefits from natural conversation and great voices. Hear it in the hosted demo: gradium.keenable.ai.

## The latency problem with open web

Voice agents are good at things that live in a model’s weights. Some facts change too fast to ever be in the weights: this morning’s headline, today’s price, whether the flight is delayed. Others were never there at all: the API quirk of a niche library, the opening hours of a restaurant with twelve reviews, the name of the second-largest employer in a small town. Fresh or rare, the failure is the same, the model either guesses or goes looking. Most search APIs were built for batch use, not for a conversation waiting on the answer, so a single lookup runs into seconds and blows the latency budget.

That leaves a bad choice: keep the voice instant and let the answer be wrong, or fetch the real answer and let the pause break the conversation. Either way it stops being a conversation and becomes a query box with a voice on top.

## The stack

Gradium builds low-latency streaming STT and TTS with prosody that holds up in live, back-and-forth speech; time to first audio stays inside the conversational budget. Keenable returns web retrieval in under 200ms and is fast enough to sit inside the agent’s reasoning loop instead of interrupting it. Ask the agent whether your train is on time, and it checks before it finishes drawing breath.

Fast voice, realtime retrieval, on the same budget.

## Hear it for yourself

For this partnership we wired Keenable search into a Gradbot live demo, so the agent pulls from the open web mid-conversation and speaks it back. Ask it something it can’t possibly know (yesterday’s football score, the weather where your mother lives) and listen for the pause that isn’t there.

Hosted demo: [gradium.keenable.ai](https://gradium.keenable.ai/). To add Keenable and Gradium to your own stack, see the integration docs at [docs.keenable.ai/integrations](https://docs.keenable.ai/integrations) and [Gradium’s documentation](https://docs.gradium.ai/).


---

# Blog: Keenable now runs inside Lightpanda
Source: https://keenable.ai/blog/keenable-now-runs-inside-lightpanda

Keenable Team

# Keenable now runs inside Lightpanda

Lightpanda Agent now searches with Keenable when no search key is configured. The integration shipped to main this week.

![Lightpanda Agent terminal: with no search API keys set, the agent switches to the keyless Keenable endpoint](https://framerusercontent.com/images/jsYG2okZEOHAzJKCatZhfeQwxE.jpg?width=1280&height=906)

## How the agent picks a search engine

Lightpanda is a headless browser engine for automation, crawling and AI agents, running JavaScript with no graphical rendering.

Its agent walks a list of search providers, taking the first one whose API key it finds. The last entry has to work without credentials, and the build enforces that.

Keenable now answers the agent’s searches when no key is set.

### What that opens up

A headless browser agent reads whatever you hand it a URL for. Search removes the URL from the task. In the clip below the agent gets a question about hardware it has no link for, finds the coverage and reads the specs off it. Then a second question, what people make of it, which no single page answers.

### Keenable sits inside Lightpanda’s binary

Our platform team wrote the client in Zig and contributed it upstream into zenai, Lightpanda’s own client library. The search call runs in the same process as the page load, with no network hop to a wrapper and no translation layer in between.

### Getting started

Install Lightpanda and your agent searches with Keenable from the first run.

Set `KEENABLE_API_KEY` when you need more volume than the per-IP limits on the public endpoint allow.


---

# Blog: cognee's agent memory now reads the web through Keenable
Source: https://keenable.ai/blog/keenable-is-now-a-web-fetch-backend-for-cognee-agent-memory

Keenable Team

# cognee's agent memory now reads the web through Keenable

[cognee ](https://www.cognee.ai/)is an open-source agent memory platform. It chunks whatever a fetch returns, embeds it and keeps it in a knowledge graph your agent queries later: the navigation, the cookie banner and the footer links along with the content.

You pay for that junk twice, at ingest and at every recall that returns it, and removing it later means editing the graph by hand.

Keenable is web search infrastructure for agents. From 1.5 onward, cognee reads the web through us: hand cognee a URL and Keenable returns it as markdown, from our index or from a live read. **We put two controls on that request: what part of the page it returns, and how fresh that page is.**

## Choose what content goes into the knowledge graph

Name it in the fetch call. It takes an instruction of up to 2000 characters and returns only what you named. Hand that result to `cognee.add()` and run chunking and entity extraction on it instead of the full page:

```
import cognee
from cognee.tasks.web_scraper import fetch_page_content
from cognee.tasks.web_scraper.config import KeenableConfig

url = "https://docs.example.com/pricing"
cfg = KeenableConfig(
    live=True,  # read the page now instead of serving our indexed copy
    prompt="Extract the pricing table and plan limits only.",
)

pages = await fetch_page_content(
    url,
    preferred_tool="keenable",
    keenable_config=cfg
)
await cognee.add(pages[url])
await cognee.cognify()
```

The extraction prompt has no environment variable, so you narrow on a direct call like the one above, not on the `cognee.remember()` path.

## Control content freshness

Set the flag: `live=True` on the job, or `KEENABLE_LIVE_FETCH` in the environment. Either one tells us to read the page live instead of serving our indexed copy.

For a page you re-read on a schedule, every run overwrites that page’s node with a fresh SHA-256 of the content it fetched, so a change on the page gives a different hash. Without the live read, the hash tracks our indexed copy rather than the page.

## Start with Keenable in cognee

Setup is two lines: `pip install cognee`, then `KEENABLE_API_KEY` in your environment.

cognee picks the backend from the keys it finds in your environment: keep `KEENABLE_API_KEY` the only fetch key there and we run. Pass `preferred_tool="keenable"` to the fetch layer to settle it in code instead. Nothing else to install: cognee calls us through the HTTP client it already ships with.

Both controls, with every parameter and its default, are documented at [docs.keenable.ai/integrations/cognee](https://docs.keenable.ai/integrations/cognee).


---

# Blog: Keenable partners with Baseten to make web search native to inference
Source: https://keenable.ai/blog/keenable-partners-with-baseten

Andrey Styskin

# Keenable partners with Baseten to make web search native to inference

Developers running on [Baseten](https://www.baseten.co/) can now give their models access to the live web inside the same inference request. Keenable Search is available through Baseten Hosted Tools, with no separate key or harness to manage, and no custom agent loop to build.

It is our first step in a broader commitment: bringing better context management, quality and latency to web search as a native part of inference.

**Baseten is our first inference-platform partner. Together, we’re working to make state-of-the-art web search faster, cheaper, and native to the model experience.**

## **Why should developers have to assemble web access?**

You want your agents to solve your problems and along the way, plan, find information, check facts, and deliver a better answer. What you don’t want is the manual work that it takes: constantly prompting them, managing the context, figuring out snippet sizes, or even supporting one more tool with separate billing and unclear cost and tracking.

With this integration, you enable Keenable’s hosted web search and page-fetch tools in your Baseten request. Baseten handles tool execution and passes the retrieved content back to the model, so it can search, read, and continue reasoning within that request. Together with Baseten, we’ve aimed to bring better context management, quality and latency optimizations for web search, and this is only the starting point.

You build the agent. Web access is already there. As simple as it sounds:

![Python tools list that enables Keenable on Baseten: search_web_pages and fetch_page_content hosted tools](https://framerusercontent.com/images/9sTdConfa9ay23IR5I0u6ehRKg.png)

## **Does simpler mean compromising on performance?**

It shouldn’t. Native search needs to deliver on all three dimensions: quality, cost, and speed.

The comparison that matters is the complete task, not the performance of an individual search call. That means measuring answer quality, end-to-end latency, and total cost, including the tokens the model spends reading retrieved content.

![SimpleQA-Verified accuracy vs. model plus search cost: Keenable with GLM-5.3-Fast tops the Pareto line at about $22](https://framerusercontent.com/images/9hgfaCefBS7jUArEWjhmfOm6Go.png)![AA-Omniscience index vs. model plus search cost: Keenable with DeepSeek-V4.1-Flash is on the Pareto line at about $22](https://framerusercontent.com/images/Reex9d7xAzXaCUIEOmy7C4QpoA.png)

## **Why is this just the beginning?**

We want models to search more: to check an assumption instead of guessing, compare sources instead of stopping at the first result, and follow a useful lead before answering.

That becomes practical when search is fast, affordable, and built in. Developers shouldn’t have to choose between giving their models better access to knowledge and keeping their applications simple.

**Web search should be a native capability of every model experience, on every inference platform instead of being another integration each team has to assemble.**

Baseten is our first partner in making that happen, and improving context management, quality, and latency is what we’ll keep working on.

To get started, enable Keenable’s search and page-fetch tools through Baseten Hosted Tools.

Documentation: [https://docs.keenable.ai/integrations/baseten](https://docs.keenable.ai/integrations/baseten)


---

# Blog: Keenable ranks #1 on the Artificial Analysis Search Index
Source: https://keenable.ai/blog/keenable-artificial-analysis-search-index

Keenable Team

# Keenable ranks #1 on the Artificial Analysis Search Index

First and second of 26 configurations: both modes of the Keenable Web Search API top the Artificial Analysis Search Index, ahead of Exa and Perplexity.

Artificial Analysis has benchmarked both modes of the Keenable Web Search API. With GPT-5.6 Luna as the answer model, Keenable Pro scores 83 and Keenable Realtime 82, first and second of 26 configurations. Exa (auto, dynamic highlights) and Perplexity (medium) follow at 80.

![Artificial Analysis Search Index with GPT-5.6 Luna: Keenable Pro 83, Keenable Realtime 82, Exa and Perplexity 80. Source: Artificial Analysis, November 10, 2026](https://framerusercontent.com/images/sh3hZVHDJxqC0z4eBzF3xDUUpyk.png?width=2407&height=1287)

On the Search Index vs. cost per task chart, Keenable Pro is the top point of the Pareto frontier: no configuration scores higher at any price, and the closest competitors, Exa (auto, dynamic highlights) and Perplexity (medium) at 80, cost $0.064 and $0.070 per task.

![Search Index vs. cost per task: Keenable Pro scores 83 at about $0.04 per task, the top point of the Pareto line](https://framerusercontent.com/images/2F2ljUqZRrGlnJaGAOFMpUBkda0.png?width=2407&height=1382)

For third-party search APIs, the benchmark holds the answer model and the agent harness constant and changes only the search API, so the gap between scores is the gap between search tools.

## **GPT-5.6 Luna scores 33 alone and 83 with Keenable**

Without search, GPT-5.6 Luna scores 33 on the index. Keenable Pro takes it to 83, a 50-point lift. Exa (auto, dynamic highlights) and Perplexity (medium) add 47 points each.

![Artificial Analysis leaderboard, top six configurations with GPT-5.6 Luna: Search Index, lift over the model alone, benchmark scores, cost and time per task](https://framerusercontent.com/images/npbgKbduzNFc3PkXIad9041NBQ.png?width=2407&height=946)

## **Cost per task: $0.040 per task against a $0.063 median**

A full task, model inference included, costs about $0.040 with Keenable, against the board median of $0.063 that Artificial Analysis reported on November 10.

![Cost per task with GPT-5.6 Luna, model and search included: Keenable Pro and Keenable Realtime $0.04, Exa Search (auto) $0.064, Perplexity Search (medium) $0.07](https://framerusercontent.com/images/IoxyKREkdYcMMcRImLA9ksq0og.png?width=2407&height=1337)

## **Time per task: about 15 seconds**

Tasks also finish faster: 15.4 seconds in Realtime mode and 16.0 seconds in Pro, against 36.0 seconds for Exa (auto, dynamic highlights) and 30.2 seconds for Perplexity (medium).

![Time per task with GPT-5.6 Luna: Keenable Realtime 15.4 s, Keenable Pro 16.0 s, Perplexity Search (medium) 30.3 s, Exa Search (auto) 36.1 s](https://framerusercontent.com/images/kov7bc6yp7R9JinVXRR5xJQFY84.png?width=2407&height=1346)

## **How the Search Index is scored: 1,700 tasks, three benchmarks**

The Search Index is the average of three benchmarks, weighted equally.

### **DeepSearchQA**

900 research questions where the answer is a list, scored on how complete and accurate that list is. Both Keenable modes score 88, the top two results on the board, ahead of Exa (auto, dynamic highlights) at 86 and Perplexity (medium) at 81.

![DeepSearchQA score with GPT-5.6 Luna: Keenable Pro and Keenable Realtime 88, Exa Search (auto) 86, Perplexity Search (medium) 81, model alone 45](https://framerusercontent.com/images/9YFOAO4bpivCn4JhhbCf7yE.png?width=2407&height=1257)

### **BrowseComp**

200 hard questions that take several searches to answer, where only the exact answer counts. The model alone scores 17. With Keenable Pro it scores 87, level with Perplexity (medium) for first place, ahead of Exa at 83.

![BrowseComp score with GPT-5.6 Luna: Keenable Pro and Perplexity Search (medium) 87, Exa Search (auto) 83, model alone 17](https://framerusercontent.com/images/UWEJpwIjKwwLOPRU8EORgeDFngw.png?width=2407&height=1265)

### **AA-Omniscience**

600 factual questions across six domains, kept private by Artificial Analysis. The model alone scores 38. With Keenable it scores 73, level with Exa.

![AA-Omniscience score with GPT-5.6 Luna: Keenable Pro and Exa Search (auto) 73, model alone 38](https://framerusercontent.com/images/VOZlNVJnoUZjEqJmSlryJX1is.png?width=2407&height=1266)

[Read the Artificial Analysis methodology](https://artificialanalysis.ai/methodology/search-api) for the full evaluation setup and scoring rules.

## **Test the Keenable Web Search API on your own queries**

Keenable is available through our Search API and MCP. Run it in your own agent and compare answer quality, total task cost, and completion time on the tasks your users care about.

*Results from the Artificial Analysis leaderboard as of November 10, 2026.* *Keenable has been evaluated with GPT-5.6 Luna (medium).*


---

# Blog: Keenable ranks #1 on the Vals Web Search Index
Source: https://keenable.ai/blog/keenable-vals-web-search-index

Vals, Keenable

# Keenable ranks #1 on the Vals Web Search Index

Keenable Pro gives GPT-5.6 Sol the highest overall score, at 53% lower cost per task than the same model with Exa.

Vals AI has added Keenable Pro to its Web Search Index. Paired with GPT-5.6 Sol, Keenable ranks first overall at 49.08% across finance analysis and legal research.

![Vals radar chart: legal research score by question type for Native, Exa and Keenable](https://framerusercontent.com/images/EOJDf2Dqueyog0qREBvcy3nqqcE.png?width=2200&height=1364)

Source: Vals AI, October 19, 2026 evaluation.

The benchmark holds the model and agent harness constant while changing the search tool, measuring how that choice affects the agent’s final answer.

## Higher scores with the same model

With GPT-5.6 Sol, Keenable Pro scores 5.50 percentage points above native search and 3.84 points above Exa.

![Vals leaderboard: GPT-5.6 Sol scores 49.08% with Keenable, 45.24% with Exa and 43.58% with native search.](https://framerusercontent.com/images/gb5TAS5XvMfYjiVUSeZm1up8.png?width=2200&height=668)

Source: Vals AI, October 19, 2026 evaluation.

Those gains appear in both domains. GPT-5.6 Sol reaches 53.9% in finance and 44.2% in legal with Keenable, compared with 52.0% and 38.5% with Exa.

## 53% lower cost per task than Exa

With GPT-5.6 Sol, Keenable’s average cost per task is $8.84, compared with $18.97 using Exa. That is 53% lower total task cost, including both model inference and search fees.

![Vals chart, Keenable Pro vs Exa: mean cost per task with GPT-5.6 Sol, $8.84 vs $18.97](https://framerusercontent.com/images/dbusRCVdz55qvVJOh2szSu3Km3U.png?width=2200&height=650)

Reported task duration is also 26% shorter: 6 minutes 35 seconds with Keenable versus 8 minutes 51 seconds with Exa.

## Evaluated on professional tasks

The index combines 450 finance-analysis questions from FAB v2 with 208 expert-authored legal-research tasks. General web search is the agent’s only source of external information; domain-specific tools such as SEC EDGAR and CourtListener are removed.

Legal answers must satisfy every requirement in an expert-written rubric to pass. Finance answers earn partial credit, but failing a critical fact or number check reduces their score to zero.

[Read the Vals methodology](https://www.vals.ai/benchmarks/web_search) for the full evaluation setup and scoring rules.

## Get started with Keenable

Keenable is available through our Search API and MCP. Run it in your own agent and compare answer quality, total task cost, and completion time on the tasks your users care about.

*Results from Vals AI’s October 19, 2026 evaluation.* Keenable has been evaluated with GPT-5.6 Sol.


---

# Blog: $5,000 in Search API Credits
Source: https://keenable.ai/blog/ai-startups-program

Keenable Team

# Keenable AI Startups program

*For startups backed by Accel and Conviction, teams building something cool, and friends.*

We've opened applications for the Keenable AI Startups program. Teams in the program get $5,000 in Keenable credits, onboarding with our team, and help promoting their launch.

![](https://framerusercontent.com/images/MvmsdytKc51zCojDA5D9RFEbtj0.png?width=1800&height=1064)

## The program is open to Accel and Conviction portfolios, and to friends

Accel and Conviction invested in Keenable's seed round, and the AI startups they back can join the program. So can any AI team building something cool, and friends of Keenable.

## The credits cover every Keenable product for 6 months

The $5,000 is a one-time credit, valid for six months. It works across every Keenable product, from the Web Search API to Keenable SELECT.

At today's prices, that's about 1.25 million search requests or 50,000 Keenable SELECT queries.

Keenable has the lowest median latency of the search APIs on NEEDLE: a median search takes 154 ms, and 95% return within 308 ms (as of Nov 10, 2026), from its own index of more than 100 billion web documents. That makes it the best fit for personal, business and voice agents that need to find an answer in real time.

## Applying takes one message

Apply on the program page with one short form: tell us what you're building, and add your company website and your latest funding round.
