<!-- Source: https://kiro.dev/docs/billing/related-questions.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Related questions

> Frequently asked questions about Kiro billing, subscriptions, and payment issues.

Find answers to common questions about Kiro billing, credit usage, plan upgrades, and payment timing.

## What is a credit?

A credit is a unit of work in response to user prompts. Simple prompts can consume less than 1 credit. More complex prompts, such as executing a spec task, typically cost more than 1 credit. Different models consume credits at different rates — for example, running a prompt with Opus 4.8 costs more credits than running it with Auto. See the [models page](https://kiro.dev/docs/models.md) for current rates. Credits are metered to the second decimal point, so the least number of credits a task can consume is 0.01 credits.

## What paid plan should I choose if I'm not sure about my future usage?

| Your situation | Choose | What you pay for the rest of this month |
|------|------|------|
| You don't know how much you'll use | Pro as your first upgrade | $0. If you run out of plan credits, purchase add-on credits to keep working. |
| You already know you need more than Pro | Pro+, Pro Max, or Power as your first upgrade | The difference between that plan's prorated price and the prorated Pro price. |
| You outgrow your plan after your first upgrade | The next plan up | A fee prorated for the time left in the month. You don't get a second free month. |

Prefer Pro as your first upgrade when your usage is uncertain, and move up a plan when you consistently run out of plan credits. See [First-time upgrade from Free](https://kiro.dev/docs/billing.md#first-time-upgrade-from-free) and [Starting on a bigger plan](https://kiro.dev/docs/billing.md#starting-on-a-bigger-plan).

## What paid plan should I choose once my Kiro usage is stable?

Kiro's pricing is designed to let you work comfortably without micromanaging usage or worrying about surprises. Once your usage settles into a pattern, choose the smallest subscription plan that reliably covers a typical month, with a little headroom. That makes your default experience predictable: if you prefer a fixed bill, don't purchase add-on credits and your usage will pause at the cap; if you prefer continuity during occasional spikes, have add-on credits available. If those spikes become frequent, or your month-end add-on credit spend starts to approach the price difference to the next tier, moving up will usually lower your total cost while keeping things simple.

## What happens when I reach the monthly limit of my plan?

Using up your plan credits is not the same as using up every credit in your balance. When your plan credits are exhausted, Kiro continues with the other credits you hold. If your first upgrade gave you trial credits, Kiro uses them after your plan credits; they stay available until they expire, 12 months after you receive them. Requests pause only when you have no credits left, until your plan credits reset at the start of the next month or you purchase add-on credits.

The **Kiro Free** tier has fixed monthly limits and doesn't support add-on credits. If you hit a Free limit, you can upgrade to a paid plan
for immediate additional capacity.

On paid plans, you can purchase add-on credits to continue working uninterrupted beyond your included limits. You can also upgrade 
to a higher plan at any time. The upgrade takes effect immediately, with the fee and credits prorated for the time left in the month.

## I'm near month-end. Should I upgrade now or purchase add-on credits?

If you're on a paid plan and only have a few days left, purchasing add-on credits is often the simplest way to finish the month 
unless your month-to-date add-on credit spend is approaching the price difference to the next tier. When that "breakeven" point 
is reached, upgrading will usually lower your total bill and raise your limits immediately. If you upgrade, Kiro prorates
the higher plan's fee and credits for the time left in the month. You don't get a second free month.

## How does the free trial work?

When you upgrade from the Kiro Free tier to a paid plan for the first time, the rest of that month on Pro is free. If your first upgrade is to Pro, your first bill arrives on the first of the following month. If your first upgrade is to Pro+, Pro Max, or Power, you pay only the difference between that plan's prorated price and the prorated Pro price. You also get 500 trial credits on any paid plan: Pro, Pro+, Pro Max, or Power. Kiro uses your plan credits first, then your trial credits. Trial credits expire 12 months after you receive them. See [First-time upgrade from Free](https://kiro.dev/docs/billing.md#first-time-upgrade-from-free).

## How does proration work during the initial month that I upgrade from the Kiro free tier to paid plan?

Kiro prorates plan fees and plan credits to the second, based on the exact time you upgrade. Because your first month on Pro is free, a first upgrade to Pro costs $0 for the rest of the month, and you receive Pro's prorated credits plus 500 trial credits. A first upgrade to Pro+, Pro Max, or Power costs the difference between that plan's prorated price and the prorated Pro price. See [How proration works](https://kiro.dev/docs/billing.md#how-proration-works) for the formula and worked example, and [Starting on a bigger plan](https://kiro.dev/docs/billing.md#starting-on-a-bigger-plan) for a table of all four paid plans.

## How does proration work after the first upgrade?

The free trial applies only to your first upgrade. If you upgrade again later, your fee and credits are prorated for the time left in the month, and you don't get a second free month.

## What happens to my add-on credits if I upgrade during the middle of the month?

Add-on credits you purchased before upgrading remain in your balance. The upgrade itself is prorated for the time left in the month, and you don't get a second free month. See [Upgrading again](https://kiro.dev/docs/billing.md#upgrading-again).

## When does Kiro bill me?

Kiro bills on a calendar month. Your billing month starts at 12:00 a.m. (UTC) on the first day of the month and ends at 11:59 p.m. (UTC) on the last day. The exact timing of your monthly charge will depend on your local timezone. If your first upgrade from the Free tier is to Pro, the rest of that month is free and your first bill arrives on the first of the following month. Any add-on credit purchases appear as separate line items on your month's bill.

## Why might a single action span more than one credit?
Some actions require much more context or generate more output than average, such as working across a large codebase or executing a highly complex build. When that happens, the total token usage can exceed the limit for a single request, and Kiro will count it as more than one credit. You'll see the count right after the interaction finishes.

## How does Kiro help optimize my costs?

Kiro is engineered to minimize redundant LLM work. Kiro reuses context where possible and applies provider-level efficiencies, such as token-efficient tool use and prompt caching when available, to cut underlying token spend without adding friction to your workflow. You pay by request, not by token, and efficiency gains are passed through Kiro's pricing plan design rather than asking you to micromanage prompts.

## With which tools can I use my Kiro subscription?

Kiro subscriptions can be used with Kiro IDE, Kiro CLI, Kiro Web, Kiro Crew, ACP compatible IDEs, and automation in software development (ex: reviews during CI/CD). Use through third-party automation harnesses (such as OpenClaw) that route requests outside of Kiro's native interfaces is not permitted.

## Which countries or regions are supported for paid plans?

When signing in with social login or AWS Builder ID, you can purchase a Kiro paid plan with a billing address in Afghanistan, Algeria, Angola, Antigua and Barbuda, Argentina, Armenia, Aruba, Australia, Austria, Azerbaijan, Bangladesh, Belgium, Belize, Bermuda, Bhutan, Bolivia, Bosnia and Herzegovina, Botswana, Brazil, Brunei, Bulgaria, Burkina Faso, Burundi, Cambodia, Canada, Cape Verde, Cayman Islands, Central African Republic, Chad, Chile, China, Colombia, Comoros, Congo, Cook Islands, Costa Rica, Croatia, Curacao, Cyprus, Czech Republic, Democratic Republic of the Congo, Denmark, Djibouti, Dominica, Dominican Republic, East Timor, Ecuador, El Salvador, Equatorial Guinea, Eritrea, Estonia, Ethiopia, Falkland Islands, Fiji, Finland, France, French Guiana, Gabon, Gambia, Germany, Gibraltar, Greece, Greenland, Grenada, Guatemala, Guinea, Guinea-Bissau, Guyana, Haiti, Honduras, Hong Kong SAR, Hungary, India, Indonesia, Iraq, Ireland, Israel, Italy, Jamaica, Japan, Jordan, Kiribati, Kosovo, Latvia, Lebanon, Lesotho, Liberia, Libya, Lithuania, Luxembourg, Macao, Macedonia, Madagascar, Malawi, Malaysia, Maldives, Mali, Malta, Mauritania, Mexico, Mongolia, Montenegro, Morocco, Mozambique, Myanmar, Namibia, Nauru, Nepal, Netherlands, New Zealand, Nicaragua, Niger, Norway, Palestinian Territories, Panama, Papua New Guinea, Paraguay, Philippines, Poland, Portugal, Qatar, Romania, Rwanda, Saint Kitts and Nevis, Saint Lucia, Saint Vincent and the Grenadines, Samoa, San Marino, Seychelles, Sierra Leone, Singapore, Slovakia, Slovenia, Solomon Islands, Somalia, South Africa, South Korea, South Sudan, Spain, Sri Lanka, Swaziland, Sweden, Switzerland, Tajikistan, Tanzania, Thailand, Togo, Tonga, Trinidad and Tobago, Tunisia, Turkmenistan, Tuvalu, United Arab Emirates, United Kingdom, United States of America, Uruguay, Uzbekistan, Vanuatu, Vatican City State, Venezuela, and Yemen. More countries or regions will be added soon.

Enterprise plans are purchased and billed through AWS rather than by billing address, so supported locations follow the AWS Regions where you set up your Kiro profile and can differ from the list above. See [Enterprise billing](https://kiro.dev/docs/enterprise/billing.md) for details.

## How can I retrieve my User ID?

You can find your User ID in the usage dashboard. In the dashboard, your User ID is displayed next to your email address and sign-in method. Look for the "User ID" label with a copy icon that allows you to easily copy your unique identifier for support or billing purposes.

  [Video](https://kiro.dev/videos/user-id.mp4)
