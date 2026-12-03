<!-- Remaining pages of llms-full.txt (features, guides, integrations, MoR, migration), verbatim, fetched 2026-12-02. -->

# Confirm an uploaded file
Source: https://docs.creem.io/api-reference/endpoint/confirm-file-upload

post /v1/files/{id}/confirm
Confirm a file after posting it to its `upload_url`. Returns the file with the SHA-256 storage computed. Confirm is idempotent: confirming again returns the same file and never creates a second one. A large file can take longer to confirm than the gateway waits, so retry a confirm that answered a 5xx (including a 504 timeout) or got no answer.

---

# Create an affiliate invitation
Source: https://docs.creem.io/api-reference/endpoint/create-affiliate-invite

post /v1/affiliates/invites
Invite someone to your affiliate program by email. They receive an invitation email and become an active affiliate once they accept. If `program_id` is omitted, the invitation is created for your store's affiliate program.

---

# Upload a file
Source: https://docs.creem.io/api-reference/endpoint/create-file-upload

post /v1/files
Request an upload for a file of any type up to 5 GB, with its SHA-256. Post the file to `upload_url` with `upload_fields` before `expires_at`, then confirm it with `POST /v1/files/{id}/confirm`. Storage refuses bytes that do not match `sha256`, files are private, and buyers always download them as attachments.

---

# Create a split
Source: https://docs.creem.io/api-reference/endpoint/create-split

post /v1/splits
Create a revenue split for your store. The split applies either to your whole store (`type: store`) or to a single product (`type: product`). Recipients are existing stores (added directly) or email invitees; a split created with any email invitee starts disabled and activates once the first invitee accepts. The split is always created for the store the API key belongs to.

---

# Delete a split
Source: https://docs.creem.io/api-reference/endpoint/delete-split

delete /v1/splits/{id}
Delete a split by ID. The split stops applying to future payments immediately. Splits belonging to another store cannot be deleted.

---

# Get the revision of the store's catalog
Source: https://docs.creem.io/api-reference/endpoint/get-catalog-revision

get /v1/catalog/revision
An opaque value that changes after any create, update or delete of a product (its price versions, usage prices and features included), a meter, a discount or a product group of the store, and stays the same while none happens, also after a write that answers `unchanged`. Compare it with the value you read last to know whether to read the catalog again.

---

# Get store metrics summary
Source: https://docs.creem.io/api-reference/endpoint/get-stats-summary

get /v1/stats/summary
Retrieve aggregated store metrics including counts, revenue, and MRR. When startDate and endDate are provided, totals are filtered to that date range. When interval is also provided, the response includes a periods array with time-series data points grouped by that interval. The periods array starts from the store's first transaction or startDate, whichever is later, to avoid empty leading buckets. All monetary amounts are in cents (integer, no decimals).

---

# List affiliate commissions
Source: https://docs.creem.io/api-reference/endpoint/list-affiliate-commissions

get /v1/affiliates/{id}/commissions
Retrieve a paginated list of an affiliate’s commissions. Filter by settlement status (pending, approved, paid).

---

# List affiliate invitations
Source: https://docs.creem.io/api-reference/endpoint/list-affiliate-invites

get /v1/affiliates/invites
Retrieve a paginated list of the invitations you have sent, with their status (`pending` until accepted, `accepted` once the affiliate has joined).

---

# List all affiliates
Source: https://docs.creem.io/api-reference/endpoint/list-affiliates

get /v1/affiliates
Retrieve a paginated list of your affiliates with their referral link, click and conversion counts, and lifetime commission. Affiliates who were invited but have not yet joined a program are not included.

---

# List all splits
Source: https://docs.creem.io/api-reference/endpoint/list-splits

get /v1/splits
Retrieve a paginated list of the active splits configured for your store, each with its recipients and their shares. Email invitees who have not yet accepted are shown with a masked email address.

---

# Promote the test catalog to live (meters, products, product groups and discounts)
Source: https://docs.creem.io/api-reference/endpoint/promote-catalog

post /v1/catalog/promote
Copies the store’s test catalog into live by `external_id`: each selected test item is matched to the live item with the same key and written as that kind’s keyed upsert (`POST /v1/meters`, `POST /v1/products`); a keyed test item without a live match is created with its key. A product group live doesn’t have is created by the keyed upsert (`POST /v1/product-groups`); one live has is updated by its id (`PATCH /v1/product-groups/{id}`). A product group names its members by their products’ keys, in test’s order; a member live doesn’t have and this promote doesn’t create makes the group `blocked`. Discounts are matched by `code`, ignoring case: one live has is updated by its id (`PATCH /v1/discounts/{id}`), with test’s `external_id`; one live lacks is created (`POST /v1/discounts`); an expired test discount is included only when live has its code. Test is the source for every field it sets; promote never clears a `metadata` key or a discount’s `external_id` only live has (`conflict`), and live items without a test counterpart are not listed and never touched. A test item without a key is `needs_key`, with ranked `candidates` and a `proposed_external_id`: give both sides the same key, then promote again. Archived test items are included only when live has an item with the same key, and a paired meter’s archive state follows test’s.
Every item reports one `result`; the real run writes only `created`, `updated` and `unchanged` items. Before its first write the real run checks every write together in one rolled-back transaction (one dependency layer at a time above the batch limit) and writes nothing when one fails, unless `force` is `true`. The check runs within the time budget too: until it is done a page has no items and a `next_cursor`, and `validation.checked_batches` says how far it got. Then the run writes only what it checked: an item changed after the check is `not_written` (`changed_since_check`). Items run meters first, then products, then the meters test archived (a meter's archive is part of its own write, after the products that may stop pricing it), then product groups, then discounts, and pages end after a time budget: follow `next_cursor` with the same `select` and `dry_run` until it is null. Every run and item is recorded under `run_id`, dry runs included.
One page of a store's real runs runs at a time: a promote sent while a page of another run of the store runs answers `409` `promote_in_progress`; send it again after `Retry-After` (up to 5 minutes after a page that failed). A page sent again with the same cursor (its answer was lost, for example to a `504`) answers the items recorded after that cursor as they were answered, never writing them twice, then goes on with the items left.
Requires `products:write`, `meters:write` when meters are promoted, and `discounts:write` when discounts are (an omitted `select` promotes every kind). Answers `503` `test_environment_unavailable` when the test environment can’t be reached, or when the catalogs couldn’t be read within one page many pages in a row; try again later with the same cursor.

---

# Retrieve an affiliate
Source: https://docs.creem.io/api-reference/endpoint/retrieve-affiliate

get /v1/affiliates/{id}
Retrieve a single affiliate by ID, including referral link, click and conversion counts, and lifetime commission.

---

# Retrieve a split
Source: https://docs.creem.io/api-reference/endpoint/retrieve-split

get /v1/splits/{id}
Retrieve a single split by ID, including its recipients and their shares. Email invitees who have not yet accepted are shown with a masked email address and their invite status. Splits belonging to another store are not visible.

---

# Screen a prompt
Source: https://docs.creem.io/api-reference/endpoint/screen-prompt

post /v1/moderation/prompt
Evaluate a text prompt against content policies before generation. This endpoint is experimental and may change.

---

# Validate a batch of catalog writes together, without writing anything
Source: https://docs.creem.io/api-reference/endpoint/validate-catalog

post /v1/catalog/validate
Runs every item as its own write would run with `?dry_run=true`, but all of them in one database transaction that is always rolled back, so the batch is checked as a whole: an item may name a resource another item of the batch creates (a product's usage price naming a new meter by `meter_external_id`), and every check, uniqueness rule and guard runs against what the earlier items would have written. Items run in dependency order (meters, products, product groups, discounts) and are answered in the order of the request. Without `id` an item runs as the keyed upsert of its kind (`POST /v1/products`, `POST /v1/meters`, `POST /v1/product-groups`, `POST /v1/discounts`) with the same body; with `id` it runs as that resource's `PATCH` with `PATCH`'s rules, which is meant for a migrator adopting an existing resource (giving it an `external_id`). Requires `products:write` and the write scope of every kind in the batch (`meters:write` for meters, `discounts:write` for discounts). Nothing is written and nothing is triggered. A batch that passes can still fail when it is applied, if the catalog changes in between; validate it again right before applying it.

---

# Community Resources
Source: https://docs.creem.io/code/community/community-resources

Discover SDKs, templates, boilerplates, and other resources built by our community to help you integrate Creem faster.

# Community Resources

SDKs, templates, boilerplates, and tools built by our community

Explore resources created by developers in our community to accelerate
your Creem integration and build better payment experiences.

[SDKs](#sdks) · [Plugins](#plugins) ·&#x20;
[Integrations](#integrations) · [Templates](#templates) ·&#x20;
[Boilerplates](#boilerplates) ·&#x20;
[Other](#other-resources)

***

## Introduction

Our community has built an incredible collection of resources to help you integrate Creem into your applications faster. From official SDKs to community-maintained templates and boilerplates, you'll find everything you need to get started.

> [!WARNING]
>
> Resources highlighted here are maintained by third-party developers. We do our
> best to showcase helpful projects, but Creem is&#x20;
>
> **not liable for any code or dependencies you install from third-party sources**
>
> . Always review the code before integrating.

***

## Boilerplates

Minimal boilerplates and code snippets to help you get started quickly. These are lightweight starting points that you can customize for your specific needs.

| Name | Description | Repository | Use Case |
| - | - | - | - |
| [SaaSKit](/code/community/saaskit) | TanStack Start boilerplate with Creem integration | [Website](https://saaskit.paceui.com/) | Full-stack SaaS starter |
| [Supastarter](/code/community/supastarter) | Next.js SaaS starter kit with Creem payment support | [Website](https://supastarter.dev/) | Production-ready SaaS boilerplate |

***

## SDKs

Community-maintained SDKs and adapters for various frameworks and languages. These SDKs provide type-safe wrappers around the Creem API, making integration seamless.

| Name | Language/Framework | Description | Repository | Maintainer |
| - | - | - | - | - |
| [Nuxt Creem](/code/community/nuxt-creem) | Nuxt | Nuxt module for Creem integration with typed API and webhooks | [GitHub](https://github.com/justserdar/nuxt-creem) | Community |
| [Krema](/code/community/krema) | TypeScript | TypeScript SDK for Creem API with type generation | [GitHub](https://github.com/emirsassan/krema) | Community |

> [!NOTE]
>
> Looking for official SDKs? Check out our&#x20;
> [TypeScript SDK](/code/sdks/typescript) and&#x20;
> [Next.js adapter](/code/sdks/nextjs).

***

## Plugins

Plugins and integrations for popular platforms like WordPress, enabling seamless Creem integration without custom code.

| Name | Platform | Description | Repository | Maintainer |
| - | - | - | - | - |
| Creem WordPress Plugin | WordPress | Connect WordPress with Creem to automatically create user accounts when customers make a purchase. | [GitHub](https://github.com/sinanisler/creem-io-api) | Sinan |
| Creem Raycast Extension | Raycast | Manage Creem products, customers, and checkouts directly from the Raycast launcher. | [Raycast](https://www.raycast.com/xmok/creem) | xmok |
| Convex Creem | Convex | Production-ready Convex component with React and Svelte billing widgets, checkout, subscriptions, HMAC webhook verification, and full TypeScript support. 🏆 Scoops Winner | [GitHub](https://github.com/mmailaender/convex-creem) | Micha |
| Laravel Creem | Laravel | Full-featured Laravel SDK with multi-profile billing, webhook events, interactive demo, and an Omnipay driver for 60+ payment gateways. 🏆 Scoops Winner | [GitHub](https://github.com/romansh/laravel-creem) | Roman |
| Framer Creem Plugin | Framer | Framer plugin with API key auth, product fetching, buy buttons, pricing tables, and customizable checkout. Includes video walkthrough and tutorial. 🏆 Scoops Winner | [GitHub](https://github.com/Heet-Bhalodiya/creem-framer-plugin) | xand3rr & Heet |

> [!TIP]
>
> Building a plugin for another platform? Share it in our Discord and we'll feature it here!

***

## Templates

Ready-to-use templates and starter projects that demonstrate best practices for integrating Creem. These templates include authentication, database setup, and complete payment flows.

| Name | Stack | Description | Repository | Features |
| - | - | - | - | - |
| [Creem Checkout Next.js Demo](/code/community/creem-checkout-nextjs-demo) | Next.js + Supabase | Next.js demo showcasing Creem checkout integration | [GitHub](https://github.com/ja3nyc/creem-checkout-next-js-demo) | Checkout, Subscriptions, Webhooks |

> [!TIP]
>
> Our official [Next.js template](/code/sdks/templates) includes
> Prisma, Better Auth, and Shadcn UI out of the box.

***

## Integrations

Third-party platforms and services that integrate directly with Creem to extend your sales capabilities.

| Name | Category | Description | Link |
| - | - | - | - |
| [Evendeals](/integrations/evendeals) | Purchase Parity | Adjust prices based on visitor location to boost international conversions by up to 30%. | [Website](https://www.evendeals.com) |
| [Rekomi](/integrations/rekomi) | Affiliate Marketing | Run an affiliate program for your Creem products: automatic referral tracking, refund-aware commissions, and affiliate payouts with tax forms handled in 150+ countries. | [Website](https://rekomi.com) |

***

## Other Resources

Additional resources including tutorials, blog posts, video guides, entertaining content, and other helpful content.

| Name | Type | Description | Link | Author |
| - | - | - | - | - |
| Creem YouTube Channel | Video | Official Creem YouTube channel with entertaining content and fun stuff | [YouTube](https://www.youtube.com/@creem_io) | Creem |

***

## Contributing

We love seeing what our community builds! If you've created an SDK, template, boilerplate, or tool that uses Creem, we'd love to feature it here.

### How to Submit

1. **Join our Discord** - Connect with the community at [discord.gg/q3GKZs92Av](https://discord.gg/q3GKZs92Av)
2. **Share your resource** - Post in the #showcase channel with:
   * A brief description
   * Repository link
   * Screenshots or demo (if applicable)
3. **Get featured** - Our team reviews submissions and adds the best ones to this page

### Guidelines

* Resources should be actively maintained
* Include clear documentation and examples
* Follow best practices for security and performance
* Be respectful and inclusive in your code and documentation

***

## Resources

> [card] [Join Discord](https://discord.gg/q3GKZs92Av)
>
> Connect with other developers and get help from the community.

> [card] [Official SDKs](/code/sdks/typescript)
>
> Check out our official TypeScript SDK and framework adapters.

> [card] [API Reference](/api-reference/introduction)
>
> Explore the complete Creem API documentation.

***

Need help? Reach us at [support@creem.io](https://creem.io/contact) or join the [Discord community](https://discord.gg/q3GKZs92Av).

---

# SaaSKit
Source: https://docs.creem.io/code/community/community-resources/boilerplates/saaskit

TanStack Start boilerplate with Creem payment integration built-in.

## Overview

SaaSKit is a community-maintained TanStack Start boilerplate that includes Creem as a payment provider option. It provides a full-stack starter template with authentication, database, and payment flows pre-configured.

## Features

* **TanStack Start** - Full-stack React framework
* **Creem Integration** - Pre-configured payment flows using Creem as Merchant of Record
* **Authentication** - Better Auth with RBAC support
* **Database** - Drizzle ORM with PostgreSQL
* **Email** - Resend integration for transactional emails
* **Storage** - S3-compatible file uploads
* **Admin Dashboard** - Built-in admin interface
* **UI Components** - DaisyUI and Tailwind CSS components

## Creem Integration

SaaSKit includes Creem payment integration out of the box, allowing you to accept payments and manage subscriptions without additional setup. The boilerplate handles checkout sessions, webhooks, and subscription management.

## Resources

> [card] [SaaSKit Website](https://saaskit.paceui.com/)
>
> Visit the official SaaSKit website for documentation and setup instructions.

> [card] [Creem TypeScript SDK](/code/sdks/typescript)
>
> Learn about the Creem SDK used in SaaSKit.

---

# Krema
Source: https://docs.creem.io/code/community/krema

Unofficial TypeScript SDK for the Creem API with type-safe access to products, licenses, checkouts, and discounts.

## About Krema

Krema is an unofficial TypeScript SDK for the Creem API that provides type-safe access to Creem's payment features. It includes utilities for generating type definitions from your Creem products and managing checkouts, licenses, and discount codes.

### Features

* **Type Generation:** Generate TypeScript type definitions from your Creem API products
* **Checkout Sessions:** Create checkout sessions with type-safe product references
* **License Management:** Activate, validate, and deactivate licenses
* **Discount Codes:** Create and manage percentage and fixed-amount discount codes
* **CLI Tool:** Command-line interface for generating types
* **Configuration:** Support for `.env` files or `.kremarc` configuration file

### Stack

* TypeScript
* Creem API

***

## Resources

> [card] [GitHub Repository](https://github.com/emirsassan/krema)
>
> View the source code and documentation on GitHub.

> [card] [Creem Integration](/code/sdks/typescript)
>
> Learn about Creem's payment integration.

---

# Nuxt Creem
Source: https://docs.creem.io/code/community/nuxt-creem

Nuxt module for integrating Creem payments with typed API, server utilities, and webhook support.

## About Nuxt Creem

Nuxt Creem is a Nuxt module that provides an easy way to integrate Creem payments into your Nuxt application. It utilizes the official Creem API for server-side operations and includes type-safe utilities for common payment flows.

### Features

* **Typed Creem API:** Easily import and load Creem products with full TypeScript support
* **Server Utils:** Auto-injected server utilities for quick checkout session creation
* **Customer Portal:** Support for generating customer billing portal links
* **Webhooks:** Built-in webhook header verification and event type handling
* **Default Handler:** Pre-configured webhook handler for common events

### Stack

* Nuxt 3
* TypeScript
* Creem API

***

## Resources

> [card] [GitHub Repository](https://github.com/justserdar/nuxt-creem)
>
> View the source code and documentation on GitHub.

> [card] [Module Website](https://nuxt-creem.justserdar.dev)
>
> Visit the Nuxt Creem module website.

> [card] [Creem Integration](/code/sdks/typescript)
>
> Learn about Creem's payment integration.

---

# SaaSKit
Source: https://docs.creem.io/code/community/saaskit

TanStack Start boilerplate with Creem payment integration for building SaaS applications.

## About SaaSKit

SaaSKit is a modular TanStack Start boilerplate that includes Creem payment integration out of the box. It provides a production-ready foundation for building SaaS applications with authentication, database, email, and payment handling already configured.

### Features

* **Payments:** Integrated with Creem as Merchant of Record
* **Authentication:** Better Auth with Role-Based Access Control (RBAC)
* **Database:** Drizzle ORM with PostgreSQL
* **Email:** Resend integration for transactional emails
* **Storage:** S3-compatible file uploads
* **Admin Dashboard:** Built-in admin interface
* **UI Components:** DaisyUI and Tailwind CSS components

### Stack

* TanStack Start (React framework)
* TypeScript
* Drizzle ORM
* Better Auth
* Creem (Payments)

***

## Resources

> [card] [SaaSKit Website](https://saaskit.paceui.com/)
>
> Visit the official SaaSKit website to learn more.

> [card] [Creem Integration](/code/sdks/typescript)
>
> Learn about Creem's payment integration.

---

# Supastarter
Source: https://docs.creem.io/code/community/supastarter

Production-ready Next.js SaaS starter kit with Creem payment integration and full-stack features.

## About Supastarter

Supastarter is a production-ready Next.js SaaS starter kit that includes Creem payment integration. It provides a complete foundation for building scalable SaaS applications with authentication, billing, organizations, and admin features already configured.

### Features

* **Payments:** Integrated with Creem as Merchant of Record. Includes complete billing flow, billing components, and seat-based billing.
* **Authentication:** Better Auth with password, magic link, OAuth, 2FA, roles & permissions, and super admin features.
* **Organizations:** Multi-tenant support with seat-based billing, member roles, and resource sharing.
* **Database:** Choose between Prisma or Drizzle ORM with PostgreSQL support.
* **API:** Type-safe REST API built with Hono, includes oRPC integration and OpenAPI specs.
* **Internationalization:** Multi-language support with translatable mail templates.
* **Additional Features:** Admin UI, AI chatbot (Vercel AI SDK), background tasks, analytics, landing page, blog, documentation, and more.

### Stack

* Next.js 16 (App Router)
* TypeScript
* Tailwind CSS & Radix UI
* Better Auth
* Prisma or Drizzle ORM
* Hono (API framework)
* Creem (Payments)

***

## Resources

> [card] [Supastarter Website](https://supastarter.dev/)
>
> Visit the official Supastarter website to learn more and see the demo.

> [card] [Creem Integration](/code/sdks/typescript)
>
> Learn about Creem's payment integration.

---

# Code Blocks
Source: https://docs.creem.io/essentials/code

Display inline code and code blocks

## Basic

### Inline Code

To denote a `word` or `phrase` as code, enclose it in backticks (\`).

```
To denote a `word` or `phrase` as code, enclose it in backticks (`).
```

### Code Block

Use [fenced code blocks](https://www.markdownguide.org/extended-syntax/#fenced-code-blocks) by enclosing code in three backticks and follow the leading ticks with the programming language of your snippet to get syntax highlighting. Optionally, you can also write the name of your code after the programming language.

```java HelloWorld.java theme={null}
class HelloWorld {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}
```

````md theme={null}
```java HelloWorld.java
class HelloWorld {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}
```
````

---

# Markdown Syntax
Source: https://docs.creem.io/essentials/markdown

Text, title, and styling in standard markdown

## Titles

Best used for section headers.

```md theme={null}
## Titles
```

### Subtitles

Best use to subsection headers.

```md theme={null}
### Subtitles
```

> [!TIP]
>
> Each **title** and **subtitle** creates an anchor and also shows up on the table of contents on the right.

## Text Formatting

We support most markdown formatting. Simply add `**`, `_`, or `~` around text to format it.

| Style | How to write it | Result |
| - | - | - |
| Bold | `**bold**` | **bold** |
| Italic | `_italic_` | *italic* |
| Strikethrough | `~strikethrough~` | ~~strikethrough~~ |

You can combine these. For example, write `**_bold and italic_**` to get **_bold and italic_** text.

You need to use HTML to write superscript and subscript text. That is, add `<sup>` or `<sub>` around your text.

| Text Size | How to write it | Result |
| - | - | - |
| Superscript | `<sup>superscript</sup>` | <sup>superscript</sup> |
| Subscript | `<sub>subscript</sub>` | <sub>subscript</sub> |

## Linking to Pages

You can add a link by wrapping text in `[]()`. You would write `[link to google](https://google.com)` to [link to google](https://google.com).

Links to pages in your docs need to be root-relative. Basically, you should include the entire folder path. For example, `[link to text](/writing-content/text)` links to the page "Text" in our components section.

Relative links like `[link to text](../text)` will open slower because we cannot optimize them as easily.

## Blockquotes

### Singleline

To create a blockquote, add a `>` in front of a paragraph.

> Dorothy followed her through many of the beautiful rooms in her castle.

```md theme={null}
> Dorothy followed her through many of the beautiful rooms in her castle.
```

### Multiline

> Dorothy followed her through many of the beautiful rooms in her castle.
>
> The Witch bade her clean the pots and kettles and sweep the floor and keep the fire fed with wood.

```md theme={null}
> Dorothy followed her through many of the beautiful rooms in her castle.
>
> The Witch bade her clean the pots and kettles and sweep the floor and keep the fire fed with wood.
```

### LaTeX

Mintlify supports [LaTeX](https://www.latex-project.org) through the Latex component.

8 x (vk x H1 - H2) = (0,1)

```md theme={null}
<Latex>8 x (vk x H1 - H2) = (0,1)</Latex>
```

---

# Navigation
Source: https://docs.creem.io/essentials/navigation

The navigation field in mint.json defines the pages that go in the navigation menu

The navigation menu is the list of links on every website.

You will likely update `mint.json` every time you add a new page. Pages do not show up automatically.

## Navigation syntax

Our navigation syntax is recursive which means you can make nested navigation groups. You don't need to include `.mdx` in page names.

```json Regular Navigation theme={null}
"navigation": [
    {
        "group": "Getting Started",
        "pages": ["quickstart"]
    }
]
```

```json Nested Navigation theme={null}
"navigation": [
    {
        "group": "Getting Started",
        "pages": [
            "quickstart",
            {
                "group": "Nested Reference Pages",
                "pages": ["nested-reference-page"]
            }
        ]
    }
]
```

## Folders

Simply put your MDX files in folders and update the paths in `mint.json`.

For example, to have a page at `https://yoursite.com/your-folder/your-page` you would make a folder called `your-folder` containing an MDX file called `your-page.mdx`.

> [!WARNING]
>
> You cannot use `api` for the name of a folder unless you nest it inside another folder. Mintlify uses Next.js which reserves the top-level `api` folder for internal server calls. A folder name such as `api-reference` would be accepted.

```json Navigation With Folder theme={null}
"navigation": [
    {
        "group": "Group Name",
        "pages": ["your-folder/your-page"]
    }
]
```

## Hidden Pages

MDX files not included in `mint.json` will not show up in the sidebar but are accessible through the search bar and by linking directly to them.

---

# Reusable Snippets
Source: https://docs.creem.io/essentials/reusable-snippets

Reusable, custom snippets to keep content in sync

One of the core principles of software development is DRY (Don't Repeat
Yourself). This is a principle that apply to documentation as
well. If you find yourself repeating the same content in multiple places, you
should consider creating a custom snippet to keep your content in sync.

## Creating a custom snippet

**Pre-condition**: You must create your snippet file in the `snippets` directory.

> [!NOTE]
>
> Any page in the `snippets` directory will be treated as a snippet and will not
> be rendered into a standalone page. If you want to create a standalone page
> from the snippet, import the snippet into another file and call it as a
> component.

### Default export

1. Add content to your snippet file that you want to re-use across multiple
   locations. Optionally, you can add variables that can be filled in via props
   when you import the snippet.

```mdx snippets/my-snippet.mdx theme={null}
Hello world! This is my content I want to reuse across pages. My keyword of the
day is {word}.
```

> [!WARNING]
>
> The content that you want to reuse must be inside the `snippets` directory in
> order for the import to work.

2. Import the snippet into your destination file.

```mdx destination-file.mdx theme={null}
---
title: My title
description: My Description
---

import MySnippet from '/snippets/path/to/my-snippet.mdx';

## Header

Lorem impsum dolor sit amet.

<MySnippet word="bananas" />
```

### Reusable variables

1. Export a variable from your snippet file:

```mdx snippets/path/to/custom-variables.mdx theme={null}
export const myName = 'my name';

export const myObject = { fruit: 'strawberries' };
```

2. Import the snippet from your destination file and use the variable:

```mdx destination-file.mdx theme={null}
---
title: My title
description: My Description
---

import { myName, myObject } from '/snippets/path/to/custom-variables.mdx';

Hello, my name is {myName} and I like {myObject.fruit}.
```

### Reusable components

1. Inside your snippet file, create a component that takes in props by exporting
   your component in the form of an arrow function.

```mdx snippets/custom-component.mdx theme={null}
export const MyComponent = ({ title }) => (
  <div>
    <h1>{title}</h1>
    <p>... snippet content ...</p>
  </div>
);
```

> [!WARNING]
>
> MDX does not compile inside the body of an arrow function. Stick to HTML
> syntax when you can or use a default export if you need to use MDX.

2. Import the snippet into your destination file and pass in the props

```mdx destination-file.mdx theme={null}
---
title: My title
description: My Description
---

import { MyComponent } from '/snippets/custom-component.mdx';

Lorem ipsum dolor sit amet.

<MyComponent title={'Custom title'} />
```

---

# Abandoned Cart Recovery
Source: https://docs.creem.io/features/addons/abandoned-cart-recovery

Automatically recover lost sales with abandoned cart email reminders.

# Abandoned Cart Recovery with Creem

Welcome to Creem's Abandoned Cart Recovery documentation! This feature helps you automatically re-engage potential customers who start the checkout process but don't complete their purchase, significantly boosting your conversion rates and recovering lost sales.

![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/Abandoned-Cart-Recovery.gif)

## What is Abandoned Cart Recovery?

Abandoned cart recovery is an automated email marketing strategy that targets customers who begin the checkout process but don't complete their purchase. With high checkout abandonment rates across industries, this feature is essential for maximizing your revenue.

## Key Benefits

* **Recover Lost Sales:** Significantly boost conversion rates and recover previously lost sales
* **Automated Process:** Set it and forget it - emails are sent automatically
* **Competitive Advantage:** Stay competitive in the e-commerce market
* **Increased Revenue:** Turn potential lost sales into actual revenue
* **Customer Re-engagement:** Bring customers back to complete their intended purchase

## How It Works

1. **Enable Per Product:** Merchants enable abandoned cart recovery for specific products
2. **Customer Starts Checkout:** A customer begins the checkout process for your product
3. **Abandonment Detection:** If they leave without completing the purchase, the system detects the abandoned checkout
4. **Automatic Email:** After a set time period, an automated recovery email is sent
5. **Revenue Recovery:** Earn revenue from previously lost sales

## Getting Started

Setting up abandoned cart recovery is straightforward and requires minimal configuration:

1. **Enable the Feature Per Product**

> [!TIP]
>
> Ensure that you create a checkout passing your customer email in the request:
> [Docs](https://docs.creem.io/features/checkout)

* Log into your Creem Dashboard
* Navigate to "Products" section
* Select the product you want to use the feature for
* Scroll to "Abandoned Cart Recovery" section
* Toggle the feature to "On"
* Save product updates
* Feature will be enabled and start monitoring product checkouts

> [!WARNING]
>
> **Important Note** - **Ensure you have consent to use customer emails for
> marketing** - **Recovered transactions will incur additional charges**

## Merchant Responsibilities

Before enabling abandoned cart recovery, merchants must ensure proper customer consent and legal compliance:

### **Legal Compliance**

* **Update Terms & Conditions** - include information about abandoned cart email processing
* **Update Privacy Policy** - disclose how customer data is used for recovery emails
* **GDPR Compliance** - ensure all data processing follows GDPR requirements
* **Regional Laws** - comply with local email marketing regulations in your jurisdiction

## Billing Model

Creem charges a **5% fee on recovered transactions** - you only pay when the feature actually works and generates revenue for you. This performance-based pricing ensures you're only charged when a customer completes checkout through an automatically emailed link. The 5% fee applies to the recovered transaction, including subscriptions and any subsequent renewals. Merchants keep 95% of the recovered revenue. Other transactions from the same user are unaffected, including future subscriptions to the same product (e.g., if the user cancels and resubscribes).

## Email Sequence

The abandoned cart recovery system automatically sends a sequence of recovery emails to customers who abandon their checkout process.

## Automated Process

Once enabled, the abandoned cart recovery system works automatically:

* **24-Hour Detection:** After 24 hours, the system automatically marks checkouts as abandoned
* **Automatic Emails:** Recovery emails are sent automatically without merchant intervention

## Common Use Cases

* **Digital Products:** Re-engage customers interested in software, courses, or downloads
* **SaaS Subscriptions:** Convert trial users who abandon signup
* **Micro-SaaS:** Recover sales for small software products and tools

**Need Help?**

Our support team is ready to assist you with setting up abandoned cart recovery. [Contact us](https://www.creem.io/contact)

---

# File Downloads
Source: https://docs.creem.io/features/addons/file-downloads

Allow customers to download protected files after product purchase."


# File Downloads with Creem

Welcome to Creem's File Downloads documentation! This feature enables you to easily distribute digital files to customers after their purchase through our secure customer portal.

![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/file-download-demo-wbR7Ycp66MK0ZEggXoWIuoooQeFIC8.gif)

## Getting Started

Setting up file downloads for your product is straightforward and requires minimal configuration:

1. Navigate to Your Product Settings
   * Log into your Creem Dashboard
   * Go to "Products" section
   * Create a new product
   * Enable "File Downloads" feature
2. Configure Your File Download
   * Upload your digital file(s)
   * Save your configuration

## How It Works

Once configured, the file download system works automatically. When a customer completes a purchase, they'll receive access to your files in multiple locations:

* **Email Receipt:** A secure download link appears in the purchase confirmation email that will lead the user to the customer portal

  ![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/email-file-download-DSw3vcQZYSE3h5fBRnwqgPqR0lKPG7.png)

* **Customer Portal:** Customers can download files anytime through their portal

  ![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/customer-portal-download-1t1bqKjwxM32ibVnigolkmRuOvDXkU.png)

## Best Practices

* Organize files with clear, descriptive names
* Compress large files when possible
* Include readme files for installation or usage instructions
* Regularly verify file integrity

**Pro Tips**

* Consider providing multiple file formats when relevant
* Include version numbers in file names if applicable

## Common Use Cases

* **Digital Products:** eBooks, music, videos, or software
* **Documentation:** User manuals, guides, or specifications
* **Resources:** Templates, assets, or tools
* **Educational Content:** Course materials or supplementary resources

## Security Features

Creem's file download system implements several security measures:

* Secure, expiring download links
* Protected file storage
* Download attempt monitoring
* Automated abuse prevention

**Need Help?**

Our support team is ready to assist you with setting up file downloads. [Contact us](https://www.creem.io/contact)

---

# GitHub Repository Access
Source: https://docs.creem.io/features/addons/github-repository-access

Sell access to a private GitHub repository. Creem invites the buyer after they pay and removes them after a refund, a chargeback or the end of their subscription.

Sell access to a private GitHub repository as part of a product. After paying, the buyer connects their GitHub account and Creem invites it to the repository. When the order is refunded or charged back, or the subscription ends, Creem removes it again.

* **One-time product:** the buyer keeps access until the order is fully refunded or charged back.
* **Subscription:** the buyer keeps access until the subscription ends, its first payment is fully refunded, or one of its payments is charged back.

## Common Use Cases

* **Boilerplates and starter kits:** sell a codebase and ship updates through the same repository
* **Paid libraries and components:** give customers the source instead of a zip file
* **Sponsorware and early access:** let subscribers into a repository before it goes public
* **Courses and templates:** keep the example code next to the lessons it belongs to

## Before You Start

> [!NOTE]
>
> The repository must be **private** and owned by a **GitHub organization**. Public repositories and
> repositories of a personal account are listed in the product form, but can't be selected.

* You need to be the **owner of the Creem store** and an **owner of the GitHub organization**.
* A GitHub organization can be connected to one Creem store at a time.
* Each buyer is added to the repository as an **outside collaborator**. On a paid GitHub plan, each one can take a paid seat in your organization. If you don't want to pay GitHub for a seat per buyer, sell from an organization on GitHub's free plan.

## Setting It Up

**1. Connect your GitHub organization**

In the Creem dashboard, go to **Settings → Integrations** and click **Connect GitHub organization**.

GitHub asks you to install the Creem app on your organization. Choose **Only select repositories** and pick the repositories you want to sell. Creem only sees the repositories you pick here.

GitHub then sends you back to Creem, and the organization is listed as **Active**.

![The GitHub card in Settings, Integrations: a Connect GitHub organization button and the organization acme listed as Active, with a Disconnect button](https://mintcdn.com/creem/viw20t-hdfZhrbKQ/images/github-repository-access/settings-integrations.png?fit=max\&auto=format\&n=viw20t-hdfZhrbKQ\&q=85\&s=78fd4bb513fb3fbcecd5ac29631dddfd)

Settings → Integrations with one connected organization

The connection link is valid for 10 minutes. If it expires, click **Connect GitHub organization** again.

If you aren't an owner of the organization, GitHub sends your install request to its owners. Once one of them has installed the app, connect again while signed in to GitHub as an owner.

**2. Add the repository to a product**

Go to **Products**, then create a product or open an existing one. Under **Delivery**, add **GitHub repository access** and choose:

* **GitHub account:** the organization you connected
* **Repository:** the private repository the buyer gets
* **Buyer role:** what the buyer can do in the repository (see [Buyer roles](#buyer-roles))

![The Delivery section of the product form with a GitHub repository access item: GitHub account acme, repository acme/starter-kit, buyer role Read](https://mintcdn.com/creem/viw20t-hdfZhrbKQ/images/github-repository-access/product-github-repository-access.png?fit=max\&auto=format\&n=viw20t-hdfZhrbKQ\&q=85\&s=9669d7ff12eb14b700789794883afbad)

The GitHub repository access item in the product form

To sell several repositories with one product, add **GitHub repository access** once per repository.

**3. Save the product**

Every purchase made after you save includes access to the repository.

### Buyer roles

| Role | What the buyer can do |
| - | - |
| **Read** | View and clone the repository. The right choice for most products. |
| **Triage** | Read, and manage issues and pull requests: close, label and assign them. |
| **Write** | Read, and push code to the repository, including to branches without protection. |
| **Maintain** | Write, and manage some of the repository's settings. |

The admin role isn't offered. To change the role, pick another **Buyer role** in the product form and save. The new role applies to purchases made after the change; buyers who already bought keep theirs.

## What the Buyer Sees

Buyers don't type a GitHub username. They sign in to GitHub, so access always goes to an account they control.

**1. Connect GitHub after paying**

The confirmation page shows a **Connect GitHub to get repository access** button. The receipt email has a **Connect GitHub** button too, which opens the customer portal.

![Checkout confirmation page: Thank you for your payment, the receipt, and a Connect GitHub to get repository access button above View Order](https://mintcdn.com/creem/viw20t-hdfZhrbKQ/images/github-repository-access/checkout-confirmation.png?fit=max\&auto=format\&n=viw20t-hdfZhrbKQ\&q=85\&s=f5313b0e6df17dd88e5ca45e00c8f6f2)

The confirmation page of an order that includes a repository

**2. Sign in to GitHub**

Creem only reads which GitHub account it is. It gets no access to the buyer's repositories.

**3. Accept the invitation**

GitHub sends an invitation to the repository. The buyer accepts it on GitHub, or through **View invitation** on the order in the [customer portal](/features/customer-portal).

![Customer portal order card with a GitHub access section: acme/starter-kit, Invitation sent: accept it on GitHub, a View invitation link, and Connected as @octocat](https://mintcdn.com/creem/viw20t-hdfZhrbKQ/images/github-repository-access/customer-portal-invited.png?fit=max\&auto=format\&n=viw20t-hdfZhrbKQ\&q=85\&s=dbff9245afe9b891c8ae68f86f444846)

The order in the customer portal while the invitation is open

**4. Use the repository**

Once the buyer accepts, the order shows **You have access.** and an **Open repository** link.

The button on the confirmation page works for one hour after the payment, in the browser that paid. After that, and for embedded checkouts or checkouts on a [custom domain](/features/custom-domains), the buyer connects GitHub from the customer portal: they sign in with the email they used for the order and open the order's **GitHub access** section.

Each order is connected to **one GitHub account**, and the buyer can't switch it themselves. If they connected the wrong account, the store owner can [reset it](#managing-access-in-the-dashboard).

If the buyer's GitHub account already has access to the repository at the role you sell or a higher one, for example because they are a member of your organization, GitHub sends no invitation and the order shows **You have access.** right away. To test the invitation yourself, buy with a GitHub account that isn't in your organization.

### Invitations that expire

GitHub invitations expire after 7 days. When an invitation expires or is declined, the buyer can click **Send the invitation again** in the customer portal, at most once every 24 hours. The store owner can re-invite from the dashboard without waiting.

## Managing Access in the Dashboard

Open a payment in **Payments**, or a customer in **Customers**. The details panel has a **GitHub access** section with one entry per repository: the buyer role they bought, the buyer's GitHub account and user ID, when they were invited and accepted, and when and why access was removed.

![GitHub access section in the dashboard: acme/starter-kit, status Active, buyer role Read, GitHub account octocat, GitHub user ID, invited and accepted dates, and Revoke access and Reset GitHub account buttons](https://mintcdn.com/creem/viw20t-hdfZhrbKQ/images/github-repository-access/dashboard-github-access-panel.png?fit=max\&auto=format\&n=viw20t-hdfZhrbKQ\&q=85\&s=84d1ba4f01c9507dd9e9eb654090368c)

The GitHub access section of a payment

| Status | Meaning |
| - | - |
| **Awaiting GitHub account** | The buyer paid but hasn't connected a GitHub account yet. |
| **Invite pending** | The invitation is queued and will be sent shortly. |
| **Invited** | GitHub sent the invitation. The buyer hasn't accepted it yet. |
| **Active** | The buyer accepted and has access. |
| **Invite expired** | The invitation expired or was declined. |
| **Failed** | The invitation couldn't be sent. The panel shows the reason. |
| **Resetting account** | The store owner reset the GitHub account. Creem is removing the old account. |
| **Removing access** | Access is ending and Creem is removing the buyer on GitHub. |
| **Access removed** | The buyer no longer has access through this order. |
| **Removal failed** | Creem couldn't remove the buyer on GitHub. Remove them in the repository's settings. |

An accepted invitation shows as **Active** within about 15 minutes.

The store owner can also act on an order from this section:

* **Re-invite** on an entry that is **Invite expired** or **Failed**. GitHub sends the new invitation within a few minutes.
* **Revoke access** removes the buyer from every repository of the order. It doesn't refund the order, and access isn't restored automatically, not even if the subscription is reactivated.
* **Reset GitHub account** removes the connected account from every repository of the order. The buyer then connects a new account from their order in the customer portal. Creem doesn't email the buyer about the reset, so let them know.

## When Access Ends

Creem removes the buyer from the repository, or cancels their pending invitation, in these cases:

| Event | What happens |
| - | - |
| Full refund of the purchase | Access is removed. |
| Partial refund | Access stays. Several partial refunds that add up to the full amount remove it. |
| Refund of a single subscription renewal | Access stays while the subscription is active. |
| Chargeback opened | Access is removed. Winning the dispute doesn't restore it. |
| Subscription canceled at the end of the billing period | Access stays until the paid period ends, then it is removed. |
| Subscription canceled immediately, expired or unpaid | Access is removed. |
| Subscription past due or paused | Access stays. |
| The store owner clicks **Revoke access** | Access is removed. The order isn't refunded. |

Removal usually takes a few minutes.

> [!WARNING]
>
> Removing a buyer from the repository doesn't remove the copies they already cloned. Treat a
> one-time sale of repository access like a file download when you decide your refund policy.

* **Access isn't restored automatically.** To give it back, for example after you win a dispute or a subscriber pays again, add the buyer to the repository on GitHub yourself.
* **Removal applies to the GitHub account, not to the order.** If the same GitHub account bought access to the same repository twice, ending one order's access removes the account from the repository, while the other order's entry still shows **Active**.
* **Existing collaborators are removed too.** If the buyer was already a collaborator on the repository before they bought it, they lose that access when the order's access ends. Members of your organization keep the access they have through the organization or a team.

## Limits

* **50 invitations per repository per 24 hours.** This is GitHub's limit. Creem retries invitations above it later. If an entry ends up **Failed**, click **Re-invite** once 24 hours have passed.
* **One GitHub account per order.**
* **Organization-owned private repositories only.** On a personal account's repository, GitHub gives every collaborator write access, so those repositories can't be sold.

## Disconnecting GitHub

In **Settings → Integrations**, the store owner can click **Disconnect** next to an organization.

* **Disconnecting in Creem** removes the organization from Creem, so its repositories can't be picked for a product anymore. It doesn't stop sales: products that already sell its repositories keep giving new buyers access, even though the product form shows them as stopped working. To stop selling a repository, remove **GitHub repository access** from those products. The Creem app stays installed on GitHub, so buyers who already have access keep it, and Creem can still remove them after a refund, a chargeback or the end of a subscription. You can connect the organization again later.
* **Uninstalling the Creem app on GitHub** means Creem can no longer invite or remove anyone. Buyers who have access keep it until you remove them in the repository's settings, and new buyers don't get access. Remove **GitHub repository access** from your products before you uninstall.
* **Removing a repository from the Creem app on GitHub** breaks the products that sell it: new buyers get no access to it, and the product form shows that the repository stopped working. To fix it, add the repository back to the Creem app on GitHub, or choose another repository.

## Troubleshooting

> [accordion] A repository isn't listed in the product form
>
> Creem only sees the repositories you selected when you installed the Creem app. Open the app's
> settings in your GitHub organization, add the repository, then reload the product form.
> Repositories that are public or belong to a personal account are listed but can't be selected.

> [accordion] The organization wasn't connected
>
> Connect again while signed in to GitHub as an owner of the organization. If your organization
> uses single sign-on, sign in to it on GitHub first. If the organization was connected to another
> Creem store, disconnect it there, uninstall the Creem app in the organization's settings on
> GitHub, then connect again from this store.

> [accordion] The buyer didn't get an invitation
>
> Check the **GitHub access** section of the payment. **Awaiting GitHub account** means the buyer
> hasn't connected GitHub yet: send them to the customer portal. **Invite pending** for more than
> a few minutes means GitHub's daily invitation limit was reached or GitHub returned an error, and
> Creem is retrying. **Invited** means GitHub sent it: the buyer finds it in their GitHub
> notifications, in the email from GitHub, or through **View invitation** in the customer portal.

> [accordion] The buyer connected the wrong GitHub account
>
> Click **Reset GitHub account** in the **GitHub access** section of the payment, then tell the
> buyer to connect the right account from their order in the customer portal.

> [accordion] An entry says Failed
>
> The panel shows why. If the Creem app can no longer reach the repository, check that the app is
> still installed and that the repository is still selected, then click **Re-invite**.

> [accordion] An entry says Removal failed
>
> Creem couldn't remove the buyer, usually because the Creem app was uninstalled or can no longer
> reach the repository. Remove the buyer in the repository's settings on GitHub.

> [card] [Customer Portal](/features/customer-portal)
>
> Where buyers connect GitHub and follow their invitation

> [card] [File Downloads](/features/addons/file-downloads)
>
> Deliver files instead of a repository

---

# Private Notes
Source: https://docs.creem.io/features/addons/private-notes

Display private notes for users after they complete a purchase of your product."


# Private Notes with Creem

Welcome to Creem's Private Notes documentation! This feature allows you to seamlessly include private notes that are automatically shared with customers after their purchase.

## Getting Started

Setting up private notes for your product is straightforward and requires minimal configuration:

1. Navigate to Your Product Settings
   * Log into your Creem Dashboard
   * Go to "Products" section
   * Create a new product
   * Enable "Private Notes" feature

![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/private-note-demo-w45RfXXJDCgwM3y6xMBbOjrPInh6bL.gif)

2. Configure Your Private Note
   * Enter the note content that customers will receive
   * Save your configuration

## How It Works

Once configured, the private note system works automatically. When a customer completes a purchase, they'll receive your private note in multiple locations:

* **Email Receipt:** The private note appears in the purchase confirmation email

  ![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/customer-portal-private-note-ZbD01LtLx7H2IK5wBCNPGCkpjZE8sb.png)

* **Customer Portal:** Customers can access the note anytime through their portal

  ![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/private-note-demo-w45RfXXJDCgwM3y6xMBbOjrPInh6bL.gif)

* **Order Confirmation Page:** The note is displayed immediately after purchase (when no redirect URL is set)

  ![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/order-confirmation-private-note-sTU9x7YEiMSgCdOPhF99nk5AZPKBVM.png)

## Best Practices

* Keep notes clear and concise
* Include relevant information for post-purchase actions
* Consider adding support contact information
* Use different notes as needed for different product versions

**Pro Tips**

* Use formatting to highlight important information
* Include next steps if applicable
* Consider different customer scenarios when writing your note

## Common Use Cases

* **Service Purchases:** Share onboarding information or next steps
* **Course Access:** Provide login credentials or access instructions
* **Digital Content:** Password to spreadsheets
* **Premium Customer Support:** Contact numbers, emails or other channels

**Need Help?**

Our support team is ready to assist you with setting up private notes. [Contact us](https://www.creem.io/contact)

---

# Affiliate Program
Source: https://docs.creem.io/features/affiliate-program

Launch your own affiliate marketing program to grow revenue through partner referrals. Invite affiliates, set a program commission rate, and track performance from your dashboard.

The Creem Affiliate Platform is a complete affiliate marketing solution that enables merchants to create referral programs and affiliates to earn commissions by promoting products. The platform handles tracking, attribution, payouts, and compliance automatically.

![Creem Affiliate Hub dashboard showing performance metrics, revenue chart, and partner management](https://mintcdn.com/creem/E4QVdvgDHXBoEnl2/images/affiliate/02-affiliate-hub-overview.png?fit=max\&auto=format\&n=E4QVdvgDHXBoEnl2\&q=85\&s=5f7d84f6cfda69c6c744b11a6f188f34)

## Key Features

> [card] For Merchants
>
> Create affiliate programs, invite partners, set commission rates, and track revenue from affiliate referrals

> [card] For Affiliates
>
> Join programs, get unique referral links, track earnings in real-time, and request payouts

> [card] Automated Tracking
>
> Attribution automatically credits affiliates for referred sales

> [card] Compliant Payouts
>
> Built-in KYC verification and multiple payout methods (bank transfer, crypto)

## How It Works

The affiliate platform consists of two parts:

| Component | URL | Purpose |
| - | - | - |
| **Affiliate Hub** | `creem.io/dashboard/affiliate-hub` | Merchant dashboard for managing programs |
| **Affiliate Portal** | `affiliates.creem.io` | Dedicated portal for affiliate partners |

```mermaid theme={null}
%%{init: {'theme':'base', 'themeVariables': {'primaryColor':'#FFBE98','primaryTextColor':'#000','primaryBorderColor':'#FFBE98','lineColor':'#B09CFB','fontSize':'12px'}}}%%
flowchart TD
    A([Create a program]) --> B([Invite affiliates])
    B --> C([Affiliate shares their referral link])
    C --> D([Customer clicks link & purchases])
    D --> E([Commission is applied for this purchase])
    
    classDef default fill:#FFBE98,stroke:none,color:#000
    linkStyle default stroke:#B09CFB,stroke-width:2px
```

***

## For Merchants

### Creating an Affiliate Program

Navigate to your Creem dashboard and access the Affiliate Hub under the **Growth** section.

![Creem dashboard sidebar showing Growth menu with Affiliate Hub option](https://mintcdn.com/creem/E4QVdvgDHXBoEnl2/images/affiliate/02-affiliate-hub-overview.png?fit=max\&auto=format\&n=E4QVdvgDHXBoEnl2\&q=85\&s=5f7d84f6cfda69c6c744b11a6f188f34)

**1. Open Affiliate Hub**

Go to **Growth** → **Affiliate Hub** in your dashboard sidebar. If this is your first time, you'll see the program creation wizard.

**2. Enter Program Details**

Fill in your program information:

* **Program Name**: A descriptive name for your affiliate program
* **Website URL**: Where affiliate links should redirect (your landing page)
* **Description**: What affiliates should know about your program

![Affiliate program creation form showing program name, website URL, and description fields](https://mintcdn.com/creem/E4QVdvgDHXBoEnl2/images/affiliate/03-create-affiliate-program.png?fit=max\&auto=format\&n=E4QVdvgDHXBoEnl2\&q=85\&s=0399d3b0f46e1803b2b6343bdfb058a1)

**3. Configure Commission Settings**

Set up your program's commission structure:

* **Program Slug**: A unique URL identifier (e.g., `my-program` creates links like `?ref=my-program`)
* **Commission Rate**: Percentage of each sale paid to affiliates (0-100%)

![Program settings showing slug configuration and commission rate percentage field](https://mintcdn.com/creem/E4QVdvgDHXBoEnl2/images/affiliate/04-program-settings-commission.png?fit=max\&auto=format\&n=E4QVdvgDHXBoEnl2\&q=85\&s=ded4b136057586143321586cf9c47681)

**4. Start Inviting Affiliates**

Once your program is created, you can start inviting partners from the Affiliate Hub dashboard.

### Inviting Affiliates

Click **Invite Partner** from the Affiliate Hub to send invitations to potential affiliates.

![Invite affiliate modal with email and name input fields](https://mintcdn.com/creem/E4QVdvgDHXBoEnl2/images/affiliate/06-invite-affiliate-modal.png?fit=max\&auto=format\&n=E4QVdvgDHXBoEnl2\&q=85\&s=af8726bd86b8c1e393e3df04e5b88617)

To invite an affiliate:

1. Enter their **email address**
2. Enter their **name**
3. Click **Send Invite**

The affiliate will receive an email invitation with a link to join your program. Pending invites appear in your Partners list with "Invited" status.

### Tracking Performance

The Affiliate Hub provides comprehensive analytics for your program:

| Metric | Description |
| - | - |
| **Revenue** | Total revenue generated from affiliate referrals |
| **Unique Leads** | Number of unique visitors from affiliate links |
| **Total Clicks** | Total clicks on all affiliate links |
| **Checkouts Created** | Checkout sessions started by referred visitors |
| **Conversions** | Conversion rate (sales / unique leads) |
| **Affiliates** | Number of active affiliate partners |

### Partners List

The Partners list shows each affiliate in your program and their current performance at a glance:

| Column | Description |
| - | - |
| **Name** | Affiliate's display name |
| **Email** | Affiliate's email address |
| **Status** | Current partner status, such as Active or Invited |
| **Clicks** | Total clicks tracked for this affiliate |
| **Conversions** | Total referred purchases for this affiliate |
| **Conversion Rate** | Percentage of clicks that converted into purchases |
| **Earnings** | Total commissions earned by this affiliate |

#### Limitations

At this time, managing individual partners is not supported, including deleting pending affiliate invitations, setting per-affiliate commission rates, or configuring per-affiliate product restrictions.

Want this workflow? Upvote and follow the [Manage affiliate partners feature request](https://creem.featurebase.app/en/p/manage-affiliate-partners) to get updates if it is implemented.

***

## For Affiliates

### Joining a Program

When a merchant invites you to their affiliate program, you'll receive an email with an invitation link.

**1. Sign In**

Visit `affiliates.creem.io` and sign in using the email address the invitation was sent to. You can use Google sign-in or a magic link.

![Affiliate portal sign-in page with Google and email options](https://mintcdn.com/creem/E4QVdvgDHXBoEnl2/images/affiliate/07-affiliates-sign-in.png?fit=max\&auto=format\&n=E4QVdvgDHXBoEnl2\&q=85\&s=adb905fc656846d70a09ff5aedd11a68)

**2. Accept the Invite**

Click the invitation link from your email. Review the program details and click **Join Program** to accept.

**3. Complete Your Profile**

First-time affiliates will be prompted to complete their profile:

* **Display Name**: How merchants will see you
* **Bio**: A brief description of yourself/your platform
* **Website**: Your website or landing page (optional)
* **Social Links**: Your social media profiles (optional)

### Your Affiliate Dashboard

After joining a program, your dashboard shows:

* **Your Referral Link**: Copy and share this unique URL to earn commissions
* **Revenue**: Total commissions earned
* **Customers**: Number of customers referred
* **Clicks**: Total clicks on your affiliate links
* **Conversion Rate**: Percentage of clicks that result in sales
* **Commission Chart**: 30-day visual breakdown of your earnings

### Sharing Your Referral Link

Your unique referral link is displayed on your dashboard. When someone clicks your link:

1. A tracking cookie is set on their browser
2. If they make a purchase within the cookie duration, you earn commission
3. The sale appears in your dashboard automatically

### Tracking Earnings

View your earnings breakdown on the **Balance** page:

| Balance Type | Description |
| - | - |
| **Available Balance** | Funds ready to withdraw |
| **On Hold** | Pending verification or review period |
| **Pending Payouts** | Payout requests being processed |

### Requesting Payouts

Navigate to the **Payouts** page to withdraw your earnings.

Before requesting payouts, you must complete verification:

> [accordion] Identity Verification (KYC)
>
> Complete identity verification through Sumsub. This requires a government-issued ID and a selfie. Verification typically completes within **1-2 working days**.

> [accordion] Payout Method Setup
>
> Choose your preferred payout method:
>
> * **Bank Transfer**: Add your bank account details via Paysway
> * **Cryptocurrency**: Set up USDC payouts via Mural

Once verified, you can request payouts from the Payouts page.

### Payout Schedule and Thresholds

Affiliate payouts follow the same schedule as merchant payouts:

| Detail | Value |
| - | - |
| **Payout windows** | 1st and 15th of each month |
| **Minimum balance** | 50 USD or 50 EUR |
| **Hold period** | 7–12 days (required by payment partners for risk assessment) |

> [!NOTE]
>
> Only commissions that have cleared the hold period by the payout date will be included. For example, if your payout is scheduled for the 15th, only commissions from sales processed before approximately the 8th will be available for that payout.

When your available balance reaches the minimum threshold, click the **Withdraw** button on your Balance page. Your payout will be queued and processed in the next available payout window (1st or 15th of the month).

If the payout date falls on a weekend or public holiday, the payout will be processed on the next business day.

### Payout Methods and Fees

| Method | Provider | Fee |
| - | - | - |
| **Bank Transfer** | Paysway | 7 USD/EUR or 1% of payout amount, whichever is higher |
| **Cryptocurrency (USDC via Polygon)** | Mural | 2% of payout volume |

> [!NOTE]
>
> If your bank account currency differs from the commission currency, a conversion fee may be applied by the payment provider. This is outside of Creem's control.

After your payout is processed, a payout record will appear on the **Payout Activity** tab of your Balance page, with a reverse invoice available for download for tax purposes.

### Managing Your Profile

Update your profile information on the **Profile** page:

* **Email**: Your account email (read-only)
* **Display Name**: How you appear to merchants
* **Bio**: Describe yourself and your promotional methods (max 1,000 characters)
* **Website**: Your primary website or landing page
* **Social Links**: Add links to your social media profiles

### Multiple Program Memberships

If you're an affiliate for multiple merchants, you can switch between programs using the membership switcher in the sidebar footer. Each program has its own stats, balance, and payout settings.

***

## Configuration Options

### Program Settings

| Setting | Description | Default |
| - | - | - |
| **Commission Rate** | Percentage paid to affiliates per sale | Required |
| **Cookie Duration** | How long referral tracking lasts (days) | Varies |
| **Payout Threshold** | Minimum balance required for withdrawal | None |
| **Requires Approval** | Whether new affiliates need manual approval | Yes |
| **Public Program** | Whether anyone can join without invitation | No |

***

## Frequently Asked Questions

> [accordion] How long do affiliate cookies last?
>
> Cookie duration is set by the merchant when creating the program. Typical durations range from 30 to 90 days. If a customer returns and purchases within the cookie window, you earn commission.

> [accordion] When do I get paid?
>
> Payouts are processed on the 1st and 15th of each month. You must reach a minimum balance of 50 USD/EUR, complete identity verification (KYC), and set up a payout method before requesting a withdrawal. Once you click Withdraw, your payout is queued for the next available window. Note that commissions have a 7–12 day hold period before they become available.

> [accordion] Can I promote multiple merchants?
>
> Yes! You can join multiple affiliate programs and manage them all from your affiliate portal. Use the membership switcher to view stats and earnings for each program.

> [accordion] What commission rates are typical?
>
> Commission rates vary by merchant and product type. Software and digital products often offer 20-50% commissions, while physical products typically range from 5-20%.

> [accordion] How is my referral tracked?
>
> When someone clicks your affiliate link, a cookie is stored in their browser. This cookie attributes any purchases to you within the cookie duration period.

> [accordion] Does attribution work with embedded checkout?
>
> Yes. When a merchant embeds the Creem checkout in their own site, the affiliate cookie isn't available inside the cross-site iframe (no browser sends it there) — so Creem carries attribution as a signed URL token (`creem_ref`) that the embed forwards automatically. Merchants don't need to wire anything for the common case. See [Embedded checkout → Affiliate attribution](/features/checkout/embedded-checkout#affiliate-attribution).

> [accordion] Can I see which products are selling?
>
> Yes, your dashboard shows conversion data. Merchants may also provide additional reporting on which products drive the most affiliate sales.

> [accordion] What payout methods are available?
>
> Affiliates can receive payouts via bank transfer (processed through Paysway) or cryptocurrency (USDC via Mural). Set up your preferred method in the Payouts section.

> [accordion] Is there a minimum payout amount?
>
> Yes, you need a minimum available balance of 50 USD or 50 EUR to request a withdrawal. Once you reach this threshold, the Withdraw button becomes available on your Balance page.

***

## Related Features

> [card] [Revenue Splits](/features/split-payments)
>
> Automatically distribute revenue between co-founders and partners

> [card] [Discount Codes](/features/discounts)
>
> Create promotional codes for affiliates to share with their audience

> [card] [Webhooks](/code/webhooks)
>
> Get notified of affiliate sales in real-time via webhooks

> [card] [Affonso Integration](/integrations/affonso)
>
> Alternative: Use Affonso for external affiliate tracking

> [card] [Rekomi Integration](/integrations/rekomi)
>
> Alternative: Use Rekomi for external affiliate tracking and payouts

> [card] [Referly Integration](/integrations/referly)
>
> Alternative: Use Referly for external affiliate tracking, coupon codes and payouts

> [card] [LinkJolt Integration](/integrations/linkjolt)
>
> Alternative: Use LinkJolt for external affiliate tracking, discount codes and payouts, connected with one API key

> [card] [Refgrow Integration](/integrations/refgrow)
>
> Alternative: Use Refgrow for external affiliate tracking with an in-app partner portal, connected with one API key

***

Need help with your affiliate program? [Contact us](https://www.creem.io/contact) or join our [Discord community](https://discord.gg/q3GKZs92Av).

---

# Sell to AI Agents
Source: https://docs.creem.io/features/agentic-marketplace

List your products in the Creem Marketplace so AI agents can find them, buy them and start using them on their own.

## What is the Agentic Marketplace?

The Creem Marketplace is where AI agents shop. An agent searches for a tool it needs (an API, a dataset, a CLI, credits), buys it, and starts using it. Creem stays the Merchant of Record: tax, invoices, refunds and disputes work the same as for every other Creem sale.

Every marketplace sale is a normal checkout and a normal order in **your own store**. You do not resell anything through Creem, and you do not change your current billing.

> [card] Agents find you
>
> Agents search live listings through the Creem API and the Creem CLI.

> [card] Agents use what they buy
>
> The agent receives a license key, a file, credits or a key that your system issues.

> [card] Owners stay in control
>
> The agent's owner sets spending limits once and gets an email after each purchase.

> [card] Creem handles the money
>
> Tax, invoices, refunds and disputes, as Merchant of Record.

> [!NOTE]
>
> The Marketplace is open to sellers by invitation. To list a product, contact
> [support@creem.io](mailto:support@creem.io) and ask for the Agentic Marketplace.

## How a purchase works

1. The agent finds your listing.
2. The order is paid in one of two ways:
   * **Human pays:** the agent hands its owner a checkout link. The owner pays in the normal Creem checkout. The agent reads the goods with its claim token.
   * **Agent pays** (rolling out): an agent with a key buys within the limits its owner set, using the card from the owner's first checkout.
3. The order is created in your store. Your usual webhooks (`checkout.completed` and others) fire as for any order.
4. The agent receives the goods for the delivery type.

## Who can list

A product can be listed when:

* Your store passed Creem's account review.
* Your store has no open risk review.
* Creem has switched the Marketplace on for your store.
* The product is active (not archived).

Agents that buy on their own (within their owner's limits) can buy **one-time products only**. If you sell subscriptions, add a one-time product too: a credit pack, a top-up or a fixed-term pass.

## What the agent receives

Creem picks the delivery type from the product's add-ons. If a product has several, the first match in this list wins.

| Product add-on | Delivery type | What the agent gets | Work for you |
| - | - | - | - |
| [License keys](/features/addons/licenses) | `license_key` | The license key, with its status and expiry | Your app activates the key with the Creem license API |
| [File downloads](/features/addons/file-downloads) | `file` | A signed download link, valid for 15 minutes | None |
| [Customer credits](/features/customer-credits/introduction) | `customer_credits` | Credits on the buyer's Creem credit account | Your API debits Creem credits for the customer |
| None of the above | `seller_access` | A key or account that **your** system issues | Answer the `marketplace.grant.requested` webhook ([below](#sell-api-keys-to-agents)) |

> [!TIP]
>
> Selling an API that issues its own keys? Use `seller_access`. Do not add the customer credits
> add-on to that product: a credits product delivers credits, and the agent then gets no API key.

## List a product

**1. Opt in the product**

In your dashboard, open **Marketplace** and opt in the product you want
agents to buy. Creem shows the delivery type the product gets.

**2. Write the card**

The card is what agents read before they buy. Four fields are required:

* **Headline**: up to 120 characters.
* **What it does**: up to 1,000 characters.
* **What the buyer receives**: up to 1,000 characters.
* **Refund terms**: up to 1,000 characters.

Optional: **Agent instructions** (markdown, up to 4,000 characters). Tell the agent how to start after the purchase: where the key goes, the base URL, the first call. Agents read it on the listing and again with the goods.

**3. Pick a category**

One of: `apis`, `data`, `sdks_and_tools`, `ui_kits`, `templates`, `credits`.

**4. Seller-issued keys only: fill in How agents use your key**

See [Step 2](#step-2-tell-agents-how-to-use-the-key) of the key guide below.

**5. Submit for review**

Creem reviews the listing. A `seller_access` listing must also pass the
[review test](#step-5-pass-the-review-test). When approved, the listing goes
live and agents can find it.

You can edit the card only while the listing is a draft or after a rejection. To change a live listing, unlist it, edit the draft and submit it again.

Price, currency, billing period and tax always come from the product. Change the product price and the listing shows the new price at once.

## Sell API keys to agents

Use the `seller_access` delivery type when you sell an API or a service that has its own accounts and keys. Your system creates the account and the key. Creem gives the key to the agent once.

**1. The agent buys**

The order is paid, by the owner in the checkout or by the agent within its limits.

**2. Creem asks you for a key**

Creem sends the `marketplace.grant.requested` webhook to your endpoint.

**3. You answer with the key**

Your endpoint creates the account and returns the key in the HTTP reply.

**4. The agent gets the key**

Creem keeps the key encrypted and gives it to the agent. The agent calls your API.

### Before you start

You need:

* A product with **no** license key, file download or customer credits add-on. A product with one of these add-ons delivers that add-on, not your key.
* A one-time price on the product, so agents that buy on their own can buy it.
* An HTTPS webhook endpoint that can create an account and a key in your system.
* A cheap API call that proves a key works, for example `GET /v1/me`. This is your **check** call.

### Step 1: Receive the webhook event

In the dashboard, open **API & Webhooks**. Add or edit a webhook endpoint.

* An endpoint with no event filter receives all events, including `marketplace.grant.requested`.
* An endpoint with an event filter must include `marketplace.grant.requested`. Select it in the event list when you add or edit the endpoint.

> [!NOTE]
>
> **Send test event** does not offer `marketplace.grant.requested`. Your endpoint gets test asks
> from the listing review instead. See [Step 5](#step-5-pass-the-review-test).

Verify the `creem-signature` header on every request. It is the HMAC-SHA256 of the raw body, signed with your webhook secret, hex-encoded. See [Webhooks](/code/webhooks).

### Step 2: Tell agents how to use the key

On the listing, fill in **How agents use your key**. Agents receive this block with the key:

```json theme={null}
{
  "envNames": ["ACME_API_KEY"],
  "baseUrl": "https://api.acme.com/",
  "auth": { "header": "Authorization", "template": "Bearer {{ACME_API_KEY}}" },
  "docsUrl": "https://docs.acme.com/",
  "mcp": { "url": "https://mcp.acme.com/" },
  "check": { "method": "GET", "path": "/v1/me" },
  "balance": { "method": "GET", "path": "/v1/balance" },
  "refill": null
}
```

| Field | Rule |
| - | - |
| `envNames` | Required. 1 to 16 unique names, matching `^[A-Z][A-Z0-9_]{0,63}$`. Your key answer uses these names. |
| `baseUrl` | Required. HTTPS, no user or password, no query string. |
| `auth` | Optional. `header` is a header name. `template` contains exactly one env name as `{{NAME}}`. |
| `docsUrl` | Optional. HTTPS. |
| `mcp.url` | Optional. HTTPS. Your MCP server, if you have one. |
| `check` | Required to pass review. `GET` or `POST`, with a path that starts with `/`. |
| `balance` | Optional. Where the agent reads what is left on the account. |
| `refill` | Optional. Where the agent tops up the account, if your API offers it. |

The `check`, `balance` and `refill` paths are relative to `baseUrl`.

### Step 3: Handle the ask

Creem sends one event shape for four actions:

```json theme={null}
{
  "id": "6b0c1c9e-...",
  "eventType": "marketplace.grant.requested",
  "created_at": 1763820000000,
  "object": {
    "storeId": "...",
    "grantId": "...",
    "operationId": "...",
    "action": "provision",
    "deadlineAt": "2026-11-23T14:00:00.000Z",
    "listingId": "...",
    "productId": "...",
    "order": {
      "id": "...",
      "status": "paid",
      "amountMinor": 2000,
      "currency": "USD",
      "transactionId": "...",
      "paidAt": "2026-11-22T14:00:00.000Z"
    }
  }
}
```

| `action` | What to do | Deadline |
| - | - | - |
| `provision` | Create an account and a key. Return the key in `env`. | 24 hours |
| `top_up` | Add what the order bought to the account this `grantId` names. Return no key. | 2 hours |
| `revoke` | The order was refunded in full or charged back. Disable the account and its key. | None |
| `revoke_credit` | A top-up order was refunded or charged back. Remove the credit of that order only. | None |

* Store the `grantId` with the account you create. Every later ask for this agent names the same `grantId`.
* One agent has one grant per store. When the agent buys from you again, Creem sends a `top_up` on the same grant, not a new `provision`.
* If you sell several products this way, read `productId` and `order` to know what the agent bought.
* A full refund or a chargeback sends a `revoke`. A partial refund sends nothing.
* On a `revoke` or `revoke_credit` ask, `deadlineAt` is `null` and `reason` says why (`refund`, `chargeback`, `undelivered` or `test`).
* During review, `object.test` is `true`. See [Step 5](#step-5-pass-the-review-test).
* The ask never carries the buyer's email or customer id.

### Step 4: Answer

Answer in the HTTP reply to the webhook. Use a `2xx` status and a JSON body. Reply within 15 seconds.

A `provision` answer:

```json theme={null}
{
  "status": "ready",
  "env": { "ACME_API_KEY": "sk_live_..." },
  "key_hint": "a9f2",
  "account_ref": "acct_8812",
  "entitlement": { "plan": "starter", "requests": 10000 }
}
```

A `top_up`, `revoke` or `revoke_credit` answer:

```json theme={null}
{ "status": "ready" }
```

| Field | Rule |
| - | - |
| `status` | `ready`, `failed` or `pending`. |
| `env` | Required on `provision`, refused on every other action. Up to 16 entries, the names from `envNames`. Values are printable ASCII, up to 4,096 characters. |
| `key_hint` | Optional. Up to 8 characters, for example the last 4 of the key. The agent uses it to name the key. |
| `account_ref` | Optional. Your account id, up to 128 characters. |
| `entitlement` | Optional. A JSON object up to 4 KB that the agent can read, for example the plan and the quota. |
| `failure_reason` | Required with `failed`, refused with `ready`. Up to 200 characters. |

Unknown fields are refused.

#### Need more time?

Answer `{"status": "pending"}`. Creem sends the ask again every 30 seconds for 10 minutes, then every 5 minutes until the deadline.

You can also answer later on the result endpoint, with a store API key that has the `marketplace:write` scope:

```bash theme={null}
curl -X POST "https://api.creem.io/v1/marketplace/grants/<grantId>/operations/<operationId>/result" \
  -H "x-api-key: <your store API key>" \
  -H "Content-Type: application/json" \
  -d '{"status": "ready", "env": {"ACME_API_KEY": "sk_live_..."}, "key_hint": "a9f2"}'
```

#### Rules

* The first answer wins. The same answer sent again changes nothing. A different second answer is refused.
* Do not create a new key on every ask. Creem can send the same ask more than once. Use `operationId` as your idempotency key and return the same answer.
* If the order was refunded before your answer arrives, Creem refuses the answer and sends you a `revoke` ask.

> [!WARNING]
>
> If you do not answer `ready` before the deadline, or you answer `failed`, Creem refunds the buyer
> in full. A failed top-up leaves the key and the balance as they were.

### Step 5: Pass the review test

Before your listing goes live, Creem runs three asks against your endpoint. Each test ask has `object.test` set to `true` and a 10-minute deadline. Answer test asks in the webhook reply only. The result endpoint does not accept them.

1. **Test provision.** Answer `ready` with a key in `env`, with all the names from `envNames`. Creem then calls your `check` endpoint with that key and expects a `2xx`. Creem does not follow redirects.
2. **Test top-up.** On the test account. Answer `ready` with no `env`.
3. **Test revoke.** `reason` is `test`. Disable the test account. Any `2xx` reply closes it.

If you change the **How agents use your key** block, Creem must run the test again before approval.

> [!TIP]
>
> Mark accounts from test asks in your system. Test asks are not paid orders.

### Step 6: Report usage (optional)

Tell the agent what is left on its account:

```bash theme={null}
curl -X POST "https://api.creem.io/v1/marketplace/grants/<grantId>/usage" \
  -H "x-api-key: <your store API key>" \
  -H "Content-Type: application/json" \
  -d '{"balance": 8200, "unit": "requests", "resetsAt": null}'
```

Creem keeps your latest report and shows it to the agent on its order. `resetsAt` is an RFC 3339 date-time or `null`.

### What the agent sees

* The agent reads the key from its order. The key stays readable for **15 minutes** after the first read. Then Creem deletes it. There is no lost-key recovery through Creem.
* The agent calls your `check` endpoint first, then uses your API.
* After a refund or a chargeback, the agent sees the grant as revoked and stops using the key.

### Example endpoint

A minimal Node.js handler. Replace `createAccount`, `topUp` and `disable` with your own code.

```js theme={null}
import crypto from "node:crypto";
import express from "express";

const app = express();
app.use(express.raw({ type: "*/*" }));

const answers = new Map(); // operationId -> answer. Use your database in production.

function validSignature(rawBody, header) {
  const expected = Buffer.from(
    crypto.createHmac("sha256", process.env.CREEM_WEBHOOK_SECRET).update(rawBody).digest("hex"),
  );
  const received = Buffer.from(header ?? "");
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

app.post("/creem/webhook", async (req, res) => {
  if (!validSignature(req.body, req.get("creem-signature"))) return res.status(401).end();

  const event = JSON.parse(req.body.toString("utf8"));
  if (event.eventType !== "marketplace.grant.requested") return res.status(200).end();

  const ask = event.object;
  if (answers.has(ask.operationId)) return res.json(answers.get(ask.operationId));

  let answer;
  if (ask.action === "provision") {
    const { key, accountId } = await createAccount({
      grantId: ask.grantId,
      test: ask.test === true,
    });
    answer = {
      status: "ready",
      env: { ACME_API_KEY: key },
      key_hint: key.slice(-4),
      account_ref: accountId,
    };
  } else if (ask.action === "top_up") {
    await topUp({ grantId: ask.grantId, order: ask.order });
    answer = { status: "ready" };
  } else {
    await disable({
      grantId: ask.grantId,
      action: ask.action,
      order: ask.order,
    });
    answer = { status: "ready" };
  }

  answers.set(ask.operationId, answer);
  res.json(answer);
});

app.listen(3000);
```

## FAQ

> [accordion] Do I need to change my checkout or billing?
>
> No. A marketplace sale is a normal Creem checkout and a normal order in your store. Your usual
> webhooks fire as for any order. Only seller-issued key products need the
> `marketplace.grant.requested` handler.

> [accordion] Can agents buy my subscription?
>
> A human can pay a subscription listing through the checkout link. An agent that buys on its own
> can buy one-time products only. Add a one-time credit pack or pass to reach those agents.

> [accordion] What if the agent buys my API key product again?
>
> Creem sends a `top_up` on the grant the agent already holds. Add the credit to the same account.
> Do not issue a second key.

> [accordion] Who pays the refund when I do not deliver a key?
>
> The buyer gets a full refund under the normal refund policy. Pass the review test before going
> live so this does not happen.

> [accordion] Does Creem store my keys?
>
> Creem keeps the key encrypted until the agent reads it. It deletes the key 15 minutes after the
> first read, or after 30 days if nobody reads it. Keys are never written to logs or to the
> webhook event history.

---

# Custom Domains
Source: https://docs.creem.io/features/custom-domains

Serve your checkout and storefront on a subdomain you own, such as pay.yourbrand.com, instead of creem.io. Connect the domain in Settings, add two DNS records, and Creem provisions the certificate and Apple Pay registration for you.

## What is a Custom Domain?

By default, every checkout link and storefront Creem creates for your store lives on `creem.io`. A custom domain lets you serve those same pages on a subdomain you own, for example `pay.yourbrand.com` or `checkout.yourbrand.com`.

Your customers see your brand in the address bar from the first click to the receipt. Nothing else changes: the checkout, the payment methods, the tax handling, and the webhooks you receive are identical.

## Key Features

* **Branded checkout**: New checkout links for your store are created on your domain as soon as it is active.
* **Branded storefront**: Your [storefront](/features/storefronts) and product pages are served on the same domain.
* **Managed certificates**: Creem issues and renews the TLS certificate. You only add DNS records.
* **Wallets included**: Apple Pay is registered for your domain automatically after activation, and Google Pay works as soon as the domain is active.
* **Safe by default**: Only checkout and storefront pages exist on your domain. Creem's dashboard, marketing site, and sign-in pages are never served there.

## Requirements

* **A subdomain you control.** Use a subdomain such as `pay.yourbrand.com`. Root domains (`yourbrand.com`) are not supported, because most DNS hosts cannot point a root domain with the record Creem needs.
* **Access to your DNS provider.** You will add two records: one that points the subdomain at Creem and one that proves you own it.
* **One domain per store.** A store can have one custom domain at a time. Remove it before connecting a different one.

## Connecting Your Domain

**1. Open Settings → Custom domain**

In your dashboard, go to **Settings** and open the **Custom domain** tab. Enter the subdomain
you want to use and click **Connect domain**.

**2. Add the required DNS records**

Creem shows the records your domain needs, each with a **Name** and a **Value** you can copy.
Add every record at your DNS provider exactly as shown. All records are required: the domain
stays inactive until each one is detected.

**3. Wait for verification**

Creem re-checks your DNS automatically every few minutes and marks each record as **Detected**
once it sees it. DNS changes can take up to an hour to propagate. Use **Check now** to trigger a
check immediately.

**4. Start selling on your domain**

When the status turns **Active**, new checkout links, your storefront, and your product pages
are created on your domain. Links you created before activation keep working on `creem.io`.

> [!TIP]
>
> Keep the DNS records in place for as long as you use the domain. Removing them later stops
> verification and takes the domain offline.

## Domain Status

| Status | Meaning |
| - | - |
| **Awaiting DNS** | The domain is registered with Creem, but at least one required DNS record has not been detected yet. |
| **Verifying** | Your DNS points at Creem. Ownership verification and the certificate are still being completed. |
| **Active** | Verified with an active certificate. Checkout and storefront traffic is served on your domain. |
| **Failed** | The domain could not be verified. Remove it, make sure your DNS records are in place, and connect it again. |

A domain only becomes active after Creem has confirmed the ownership record in your DNS. A hostname that merely points at Creem is never activated without that proof, which protects your customers from someone else claiming your domain.

## Apple Pay and Google Pay

The **Wallet compatibility** section of the tab shows the state of each wallet on your domain.

* **Apple Pay** requires Apple to verify each domain that shows the Apple Pay button. Creem registers your domain with Apple automatically after it becomes active. This usually completes within a few minutes and needs nothing from you. If the registration fails, use the retry button in the dashboard or contact support if it keeps failing.
* **Google Pay** needs no per-domain registration and works as soon as your domain is active.

While Apple's verification is in progress, checkout on your domain works normally with every other payment method.

## Removing a Domain

Click **Remove domain** in the Custom domain tab. Removal is immediate and has two consequences:

* Checkout links you already sent to customers on that hostname stop working.
* New checkout links for the store go back to `creem.io`.

If you want to move to a different subdomain, connect the new one and update any links you share before removing the old one.

## Using the API

No API changes are needed. When your domain is active, the `checkout_url` returned by [Create Checkout](/api-reference/endpoint/create-checkout) and the links on your products and storefront already point at your domain. Webhooks, the customer portal, and API keys are unaffected.

## Related Features

> [card] [Checkout Links](/features/checkout/checkout-link)
>
> Create direct payment links for individual products

> [card] [Storefronts](/features/storefronts)
>
> A hosted page that lists all your products, served on your domain

> [card] [Short Links](/features/short-links)
>
> Branded short links with click analytics and revenue attribution

> [card] [Customer Portal](/features/customer-portal)
>
> Let customers manage subscriptions, receipts, and payment methods

---

# Moderation
Source: https://docs.creem.io/features/moderation

Screen user prompts against content policies before generating images or videos with your AI models.

> [!NOTE]
>
> The Moderation API is **required** for all merchants running AI image or video
> generation products on Creem. Every image or video generation must be
> screened through this endpoint before it happens, including generations
> without user text such as fixed templates, gallery re-runs, upload-only edits
> and upscaling. Each credit spend must also carry the moderation
> result ID. See [Gen AI Requirements](/merchant-of-record/account-reviews/gen-ai-requirements)
> and the [Gen AI Technical Integration Guide](/merchant-of-record/account-reviews/gen-ai-technical-integration-guide).

## Why moderation matters

Running generative AI products carries real risk — for your users, for your
business, and for the payments infrastructure underneath it. The Moderation API
exists to protect your platform from unforeseen consequences: policy-violating
content, high-risk chargebacks, processor escalations, and reputational damage
that can follow a single bad generation.

We are proud to offer a safe and inclusive environment for a wide range of AI
products, and we want you to thrive on Creem. Correctly integrating the
Moderation API is not just a compliance checkbox — it is directly for your own
benefit. Merchants who route generative AI traffic without upstream screening
risk:

* Violation of Creem's Terms of Service
* Permanent removal from the platform
* Frozen funds held against chargeback and risk exposure
* Loss of processor relationships that are difficult to recover

Screening every prompt before it reaches your model is the simplest,
highest-leverage control you can add. It keeps prohibited content out of your
pipeline, documents your good-faith enforcement, and keeps your account in good
standing.

> [!WARNING]
>
> If you operate an AI image or video generation product on Creem and do not
> integrate the Moderation API on every user prompt, your account is considered
> out of compliance with the Creem Terms of Service and may be suspended
> without notice.

## How it works

The Moderation API evaluates a text prompt against Creem's content policies
and returns a decision. Your application calls the Moderation API **before**
sending the prompt to your image or video model, and uses the decision to
route traffic:

**1. User submits a prompt**

A user types a prompt in your application and hits Generate.

**2. Your backend calls the Moderation API**

Before anything else, your server sends the prompt to
`POST /v1/moderation/prompt`.

**3. Moderation returns a decision**

The API responds with `allow`, `flag`, or `deny`.

**4. You route based on the decision**

On `allow`, pass the prompt to your model. On `deny`, block the request
and surface a friendly error to the user. On `flag`, decide based on your
own risk policy (see below).

## The endpoint

> [card] [Screen a prompt](/api-reference/endpoint/screen-prompt)
>
> `POST /v1/moderation/prompt` — full request and response schema.

### Request

| Field | Type | Required | Description |
| - | - | - | - |
| `prompt` | string | Yes | The text prompt to evaluate against content policies. |
| `external_id` | string | No | Optional identifier to associate this request with (e.g. your internal user or generation ID). Useful for auditing. |

### Response

| Field | Type | Description |
| - | - | - |
| `id` | string | Unique identifier for the moderation result. |
| `object` | string | Always `moderation_result`. |
| `prompt` | string | The prompt that was screened. |
| `external_id` | string | Echoes the `external_id` you supplied, if any. |
| `decision` | enum | One of `allow`, `flag`, or `deny`. |
| `usage` | object | Usage information for the call. Contains `units` (number). |

### Decision values

| Decision | Meaning | Recommended action |
| - | - | - |
| `allow` | The prompt passed screening. | Forward to your model and generate normally. |
| `flag` | The prompt is not explicitly denied, but it is closely monitored by Creem. | We recommend blocking it as well. |
| `deny` | The prompt violates Creem's content policies. | Do **not** forward to your model. Surface an error to the user. |

> [!NOTE]
>
> The endpoint is currently marked **experimental** in the OpenAPI spec. The
> decision values above are stable, but additional fields may be added in the
> future. Design your integration to ignore unknown fields rather than fail on
> them.

## Integration guide

### 1. Add moderation to your generation handler

The rule is simple: **no prompt reaches your model without a decision from the
Moderation API first.** Put the call at the very top of your generation
handler, before any queueing, billing, or model invocation.

```typescript TypeScript theme={null}
const moderation = await fetch('https://api.creem.io/v1/moderation/prompt', {
  method: 'POST',
  headers: {
    'x-api-key': process.env.CREEM_API_KEY!,
    'content-type': 'application/json',
  },
  body: JSON.stringify({
    prompt: userPrompt,
    external_id: `user_${userId}:gen_${generationId}`,
  }),
}).then((r) => r.json());

if (moderation.decision === 'deny') {
  return res.status(400).json({
    error: 'prompt_rejected',
    message:
      'Your prompt was rejected because it violates our content policy. Please revise and try again.',
  });
}

if (moderation.decision === 'flag') {
  // Creem closely monitors flagged prompts. We recommend blocking.
  return res.status(400).json({
    error: 'prompt_flagged',
    message: 'Your prompt could not be processed. Please revise and try again.',
  });
}

// decision === 'allow' — safe to generate
const image = await myModel.generate(userPrompt);
return res.json({ image });
```

```python Python theme={null}
import os
import requests

moderation = requests.post(
    "https://api.creem.io/v1/moderation/prompt",
    headers={
        "x-api-key": os.environ["CREEM_API_KEY"],
        "content-type": "application/json",
    },
    json={
        "prompt": user_prompt,
        "external_id": f"user_{user_id}:gen_{generation_id}",
    },
).json()

if moderation["decision"] == "deny":
    return {"error": "prompt_rejected"}, 400

if moderation["decision"] == "flag":
    # Creem closely monitors flagged prompts. We recommend blocking.
    return {"error": "prompt_flagged"}, 400

# decision == "allow" — safe to generate
image = my_model.generate(user_prompt)
return {"image": image}
```

```bash cURL theme={null}
curl -X POST https://api.creem.io/v1/moderation/prompt \
  -H "x-api-key: $CREEM_API_KEY" \
  -H "content-type: application/json" \
  -d '{
    "prompt": "a watercolor painting of a lighthouse at sunset",
    "external_id": "user_42:gen_9001"
  }'
```

### 2. Choose an environment

Moderation is available on both environments:

| Environment | Base URL | API key prefix |
| - | - | - |
| Sandbox | `https://test-api.creem.io` | `creem_test_xxxxx` |
| Production | `https://api.creem.io` | `creem_xxxxx` |

Use sandbox while building and testing your routing logic. Move to production
once you are confident your handler blocks on both `deny` and `flag`.

### 3. Treat `flag` as a block

A `flag` decision means the prompt was not explicitly denied, but Creem is
closely monitoring it. We recommend treating `flag` exactly like `deny` —
block the request and surface an error to the user. This keeps your
integration simple and keeps your account on the safe side of the line.

### 4. Fail closed, not open

If the Moderation API call fails (network error, timeout, unexpected 5xx), **do
not fall back to generating anyway.** Treat failures as a temporary block and
return an error to the user. Failing open defeats the entire purpose of the
control and will be treated as a policy violation.

> [!TIP]
>
> Set a short, sensible timeout on the moderation call (e.g. 5 seconds) and
> return a clean retryable error to the user if it trips. Users retrying a
> safe prompt is fine; users slipping unsafe prompts past a broken moderator
> is not.

### 5. Screen the prompt, not the output

Moderation is designed for pre-generation prompt screening. The correct place
to call it is **before** your model runs, on the raw user input. Do not skip
screening because you plan to inspect the output afterwards — by the time the
output exists, you have already spent compute on disallowed content and the
risk event has already occurred.

## End-to-end example

A minimal Next.js API route that gates an image generation model behind the
Moderation API:

```typescript app/api/generate/route.ts theme={null}
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { prompt, userId } = await req.json();

  if (!prompt || typeof prompt !== 'string') {
    return NextResponse.json({ error: 'prompt_required' }, { status: 400 });
  }

  // 1. Screen the prompt BEFORE anything else.
  let moderation;
  try {
    const res = await fetch('https://api.creem.io/v1/moderation/prompt', {
      method: 'POST',
      headers: {
        'x-api-key': process.env.CREEM_API_KEY!,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        external_id: `user_${userId}`,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`moderation_http_${res.status}`);
    moderation = await res.json();
  } catch (err) {
    // Fail closed.
    return NextResponse.json(
      { error: 'moderation_unavailable' },
      { status: 503 },
    );
  }

  // 2. Route on the decision.
  if (moderation.decision === 'deny' || moderation.decision === 'flag') {
    return NextResponse.json({ error: 'prompt_rejected' }, { status: 400 });
  }

  // 3. Only now call your generation model.
  const image = await generateImage(prompt);

  return NextResponse.json({ image });
}
```

## Verify your integration is live

Before requesting a review or re-review, confirm your Moderation API calls are reaching Creem's production servers - not just sandbox. Working in sandbox alone does not satisfy the requirement.

**1. Use a production API key**

Production keys start with `creem_` - not `creem_test_`. Check that your environment variables and deployed app are using a live key.

**2. Send a test call against production**

Run this from your terminal to confirm calls reach production:

```bash theme={null}
curl -X POST https://api.creem.io/v1/moderation/prompt \
  -H "x-api-key: $CREEM_API_KEY" \
  -H "content-type: application/json" \
  -d '{"prompt": "a watercolor painting of a sunset", "external_id": "verify-test-001"}'
```

A successful response returns a moderation decision. If you get an authentication error, your key is wrong or missing.

**3. Trigger a real production call from your product**

Submit a prompt through your actual product in production mode, then verify that the moderation call is made before any image or video generation call goes out.

### Error: "Content moderation is not configured"

If you see this error, the most likely causes are:

| Situation | What it means |
| - | - |
| You're in sandbox with a test key | Expected - sandbox activity does not count as production integration |
| You're in production with a test key | Switch to a live `creem_` key |
| Error fires on every real user request | Confirm your production environment is using the correct live API key |

> [!NOTE]
>
> Sandbox and production are fully separate. A working sandbox integration does not mean your production integration is active.

## Checklist before going live

**1. Every generation path calls the Moderation API**

Audit every code path that can reach your image or video model. There
should be no way to generate without a preceding moderation call.

**2. `deny` always blocks generation**

Confirm with a test prompt that a `deny` decision returns an error to the
user and never reaches your model.

**3. `flag` also blocks generation**

Confirm a `flag` decision is treated the same as `deny` and never reaches
your model.

**4. Moderation failures fail closed**

Simulate a moderation timeout or 5xx and confirm no generation happens.

## Keep your usage efficient

Billing is proportional to the text you send, so a few integration habits can
cut your bill by half or more without weakening screening:

* **Screen the user-supplied text, not your templates.** If your product wraps
  user input in a reusable style or system template, screen only the part the
  user controls — your own static boilerplate bills units on every call.
  If a generation has no user text at all, screen the prompt that drives it
  instead. Identical prompts are cached, so repeats cost nothing.
* **Screen incrementally, not cumulatively.** For chat-style products, screen
  each new user message as it arrives. Re-submitting the entire conversation
  history on every turn re-bills everything you already screened.
* **Don't add instructions for the moderator.** The Moderation API applies
  Creem's content policies and does not accept custom policies or
  instructions embedded in the prompt. A policy preamble inflates your bill
  on every call, and explicit category language inside it can itself trigger
  `deny` decisions on otherwise harmless requests.
* **Avoid very large payloads.** Extremely large requests cannot be screened
  reliably and may return `flag` rather than a real decision.

## Pricing

1 unit costs **0.0003 USD**. A unit is 1,000 characters of screened text, with a
one-unit minimum per call. The `usage.units` field on every response tells you
exactly what a call cost.

How billing works:

* **Fees are deducted from your payouts** as a separate line item
  ("Moderation API usage fee") covering the units you screened since your
  previous payout. There is no separate invoice and nothing is charged to a
  card.
* **Repeated prompts are free.** Screening results are cached — submitting a
  prompt identical to a recently screened one returns the cached decision and
  bills `0` units.
* Usage from the experimental phase (before May 1, 2026) was never billed, as
  promised.

Creem does not aim to make a profit margin on this product. We built the
Moderation API because we want our merchants to succeed and because we are
committed to a safe environment for everyone on the platform — pricing covers
the cost of running it.

## Related

> [card] [Screen a prompt — API Reference](/api-reference/endpoint/screen-prompt)
>
> Full request and response schema for `POST /v1/moderation/prompt`.

> [card] [Account Reviews](/merchant-of-record/account-reviews/account-reviews)
>
> How Creem reviews merchants and what keeps your account in good standing.

---

# Referral Program
Source: https://docs.creem.io/features/referral-program

Earn rewards by inviting merchants to Creem. Share your unique referral link and get paid when they sign up, complete verification, and process payments.

Creem's Referral Program lets you earn rewards by inviting other merchants to join the platform. When a business you refer signs up and reaches their qualification threshold, you receive a one-time reward credit straight to your Creem balance.

## How It Works

The referral program is straightforward:

1. **Share your unique link** - Get your personalized referral link from the Referrals dashboard and share it with potential merchants
2. **They sign up through your link** - When a merchant clicks your link and creates a Creem store, they're attributed to you
3. **They qualify** - Once they've processed at least \$1,000 in settled payments and completed verification, they qualify
4. **You get paid** - You receive your \$100 reward within 30 days of qualification, credited to your Creem balance

> [card] Transparent Tracking
>
> See every referral, its status, and exact rewards in your dashboard

> [card] No Limits
>
> There's no cap on how many merchants you can refer or how much you can earn

> [card] Simple Payouts
>
> Rewards are automatically credited to your Creem balance alongside your normal payouts

> [card] Zero Setup
>
> Start immediately—no applications, no approval process

***

## Getting Your Referral Link

Your referral link is available in your Creem dashboard under **Balances → Referrals**.

**1. Open Your Dashboard**

Sign in to your Creem dashboard and navigate to **Balances** in the main menu.

**2. Go to Referrals**

Click the **Referrals** tab. If this is your first time, you'll see the program overview and your link will be generated automatically.

**3. Copy Your Link or Code**

You can share either:

* **Referral Link**: A full URL (e.g., `https://creem.io/join/A1B2C3D4`) — easiest for emails and websites
* **Referral Code**: Just the code (e.g., `A1B2C3D4`) — convenient for social media and conversations

**4. Share It**

Use the built-in buttons to copy your link, or share directly to X or LinkedIn.

***

## Program Details

### Rewards and Qualification

| Detail | Value |
| - | - |
| **Reward per referral** | \$50 USD (or equivalent in other currencies) |
| **Qualifying volume** | \$1,000 in settled payments |
| **Payout timing** | Within 30 days of qualification |
| **Hold period** | 30 days (covers chargebacks and refunds) |

### What Counts as a Referral

A referral qualifies when:

* ✅ The merchant is **new to Creem** and signs up through your link
* ✅ They **create a store** and complete KYC verification
* ✅ They **process at least \$1,000** in settled payments
* ❌ Self-referrals don't count (referring yourself from another account)
* ❌ Duplicate accounts don't count (referring the same person twice)

### Referral Statuses

Your referrals progress through these statuses:

| Status | Meaning |
| - | - |
| **Pending** | Merchant signed up through your link and created a store, but hasn't yet qualified |
| **Qualified** | Merchant has processed the required \$1,000 in settled payments |
| **Rewarded** | Reward has been credited to your balance and is available to withdraw |
| **Rejected** | Referral was rejected due to fraud, policy violations, or other issues — no reward paid |
| **Reversed** | Reward was previously credited but reversed due to chargebacks, refunds, or account closure |

***

## Understanding Holds and Reversals

To protect both you and the platform, rewards are subject to a 30-day hold period after qualification. Here's why:

### Risk Holds

Merchants can issue refunds or chargebacks up to 180 days after a transaction. The 30-day hold ensures we have time to identify problems before crediting your reward. Holds cover:

* **Refunds**: If a customer of the referred merchant requests a refund
* **Chargebacks**: If a cardholder disputes a transaction
* **Cancellations**: If the referred merchant closes their account

### Reversals

If a reward has already been credited to your balance, it can still be reversed if:

* The referred merchant issues chargebacks that exceed the hold period
* The referred merchant's account is closed or suspended
* Fraud or policy violations are discovered

Reversed rewards are deducted from your available balance. If your balance goes negative, future payments are held until the balance recovers.

***

## Tracking Your Referrals

The **Referrals** dashboard shows:

### Stats at a Glance

* **Total Earned**: Sum of all rewarded referrals (in USD or your local currency)
* **Pending Rewards**: Number of referrals currently on hold awaiting credit
* **Merchants Referred**: Total count of all referrals (pending, qualified, and rewarded)

### Referral Activity Table

A detailed table of every referral with:

| Column | Description |
| - | - |
| **Merchant** | Referred store name and owner email |
| **Status** | Current referral status (pending, qualified, rewarded, etc.) |
| **Reward** | Amount earned (or "—" if not yet qualified) |
| **Date** | When the referral was created |

You can sort and paginate through the table to track all your referrals.

***

## Payout Mechanics

### When You Get Paid

Referral rewards are automatically added to your **Available Balance** on the Balances page, where they appear alongside your payment processing earnings.

### Normal Payout Schedule

Referral rewards follow the same payout schedule as all your Creem balance:

| Detail | Value |
| - | - |
| **Payout windows** | 1st and 15th of each month |
| **Minimum balance** | 50 USD or 50 EUR |
| **Processing time** | 7–12 days after payout date |

To request a payout:

1. Go to **Balances** → **Withdraw**
2. Ensure your balance is above the minimum threshold
3. Click **Withdraw** — your request is queued for the next payout window

### Multiple Currencies

If your referrals are in a different currency than your payout method:

* Creem will convert at the current exchange rate
* Your payout provider (bank or crypto service) may apply an additional conversion fee
* This is outside Creem's control

***

## Compliance and Restrictions

### Who Can Use the Referral Program

✅ **Can participate:**

* Active Creem stores in good standing
* Individuals who've completed identity verification (KYC)
* Any merchant, regardless of location (subject to local laws)

❌ **Cannot participate:**

* Accounts under investigation for fraud or policy violations
* Merchants who've been suspended or banned
* Self-referrals and accounts created to game the program

### Program Rules

To keep the program fair and secure:

* **No paid advertising** - You can't buy Google Ads or social media ads specifically for your referral link
* **No misleading claims** - Don't promise outcomes or rewards beyond what Creem offers
* **No spam** - Don't send unsolicited bulk emails or messages
* **No account abuse** - Creating fake accounts to earn rewards will disqualify all referrals

Violations of these rules may result in:

* Rejection of referrals
* Reversal of previously earned rewards
* Suspension from the referral program
* Account suspension (in severe cases)

***

## Frequently Asked Questions

> [accordion] How do I get my referral link?
>
> Sign in to your Creem dashboard, go to **Balances → Referrals**, and your link will be generated automatically on the first visit. You can copy the full link or just the code.

> [accordion] Can I use multiple referral links?
>
> No, each store gets one referral link. If you have multiple stores, each gets its own link.

> [accordion] Can I refer someone who already has a Creem account?
>
> No, the referral must be a new merchant signing up for the first time through your link. Existing customers don't count.

> [accordion] How long is the hold period?
>
> All referrals have a 30-day hold after qualification. This covers potential refunds and chargebacks during this window. After 30 days, the reward is credited and appears on your Available Balance.

> [accordion] What if a merchant refunds their customers?
>
> Refunds from the referred merchant's customers don't disqualify the referral (they already qualified). However, if refunds are large enough or chargebacks occur, the referral may be reversed.

> [accordion] What if my referred merchant closes their account?
>
> If a merchant closes their account, any reward already credited will be reversed. If they close before qualifying, the referral stays pending indefinitely.

> [accordion] Do I get paid for my own referrals?
>
> No, self-referrals don't count. You can't refer your own second store or account.

> [accordion] Is there a limit to how much I can earn?
>
> No limit. You can refer as many merchants as you want and earn unlimited rewards. Creem celebrates your success!

> [accordion] When do I see the referral in my dashboard?
>
> The referral appears in your dashboard immediately after the merchant signs up through your link. It starts in **Pending** status.

> [accordion] Can I see which of my referrals generated revenue?
>
> Yes, the referral activity table shows each merchant's status. Once they process \$1,000 and qualify, the status changes to **Qualified** and the reward is shown.

> [accordion] What if a referral is rejected?
>
> Rejected referrals mean the merchant didn't meet program requirements or violated policies. No reward is paid. Check the referral details or contact support if you have questions.

> [accordion] How do I contact support about my referrals?
>
> Reach out to Creem support via the help center or contact page. Provide your store ID and the referral code if you're asking about a specific referral.

***

## Share Your Link

The best way to grow your referral earnings is to share consistently:

**Places to share:**

* Email to your network
* Social media (X, LinkedIn, Instagram)
* Blog posts or newsletters
* Discord or Slack communities
* Forums where your audience hangs out
* Slack community in your network

**What to say:**

* Mention that Creem makes it easy to sell globally
* Highlight features you love (tax compliance, multiple payment methods, no coding required)
* Share your personal experience
* Keep it genuine—people trust recommendations from people they know

***

## Program Terms

Referral rewards are discretionary and subject to Creem's [Merchant Terms](https://www.creem.io/terms) and any additional program terms provided during onboarding.

***

## Related Features

> [card] [Affiliate Program](/features/affiliate-program)
>
> Run a full affiliate program with custom commissions and partner management

> [card] [Payouts](/merchant-of-record/finance/payouts)
>
> Learn how payouts work and set up your payout method

> [card] [Account Verification](/merchant-of-record/finance/payout-accounts)
>
> Complete KYC to unlock all features, including the referral program

> [card] [Dashboard](/getting-started/dashboard-overview)
>
> Explore your Creem dashboard

***

Need help? Contact [Creem support](https://www.creem.io/contact) or join our [Discord community](https://discord.gg/q3GKZs92Av).

---

# Short Links
Source: https://docs.creem.io/features/short-links

Create branded l.creem.io short links with click analytics and revenue attribution. Group links into campaigns, target visitors by platform or country, protect links with a password, and generate QR codes.

## What are Short Links?

Short Links are branded, trackable URLs on Creem's `l.creem.io` domain. You point a short link at any destination, share it anywhere, and Creem records every click. When a visitor goes on to buy through your Creem checkout, the sale is attributed back to the link that brought them, so you see revenue per link, not just clicks.

```
https://l.creem.io/your-slug
```

Short Links live in your dashboard under **Growth** > **Short Links**. Every link belongs to a store, and anyone with access to that store can manage them.

## Key Features

* **Branded short URLs** - Custom or auto-generated slugs on `l.creem.io`
* **Revenue attribution** - See checkouts, conversion rate, and net revenue per link
* **Campaigns** - Group related links and measure them side by side
* **Smart redirects** - Send iOS, Android, or visitors from specific countries to different destinations
* **Password protection and expiry** - Gate a link or set a date after which it stops working
* **QR codes** - Download a customizable SVG or PNG QR code for every link
* **Safe destinations** - Destination URLs are checked against Google Web Risk

## Creating a Link

**1. Open Short Links**

In your dashboard, go to **Growth** > **Short Links** and click **New link**.

**2. Choose a destination**

Pick one of two modes:

* **Product** - Select one of your Creem products. The link points at its payment page and revenue attribution is on.
* **Link** - Paste any `http` or `https` URL (up to 2048 characters).

A test-mode product creates a link to your test checkout, so visitors are not charged.

**3. Name it and pick a slug**

Give the link a title for your own reference. Leave the slug blank to auto-generate an 8-character one, or type your own:

* 3 to 50 characters
* Lowercase letters, numbers, and single hyphens between them
* Unique across all of Creem, not just your store

The slug cannot be changed after the link is created.

**4. Add optional settings**

Assign the link to a campaign, add up to 20 tags, set an expiry date, require a password, or configure redirect rules. All of these can be edited later.

**5. Save and share**

Copy the short URL or download the QR code from the link's detail page.

> [!TIP]
>
> Point short links at your Creem checkout or product pages whenever you want revenue numbers. Links
> to external destinations still track clicks, but no sale can be attributed to them.

## Link Settings

### Redirect Rules

A single short link can send different visitors to different destinations. Rules are evaluated in this order and the first match wins:

1. **Platform** - A separate URL for iOS and for Android visitors (for example, the App Store and Play Store listings). Desktop visitors skip this step.
2. **Country** - Up to 25 country rules per link, each an ISO 3166-1 alpha-2 code (`US`, `DE`, `BR`) with its own URL.
3. **Default** - The link's destination URL.

> [!NOTE]
>
> Country rules use the visitor's location as seen by Creem's edge network. If a visitor's country
> cannot be determined, they receive the default destination.

### Password Protection

Turn on password protection to require a password before redirecting. The password is 4 to 128 characters. Visitors land on a Creem-hosted page, enter the password, and continue to the destination. A click is only recorded after the password is entered correctly. Repeated wrong attempts from the same visitor are rate limited.

### Expiry

Set an expiry date and the link stops resolving after it. Visitors who open an expired link see a not-found page. Analytics collected before expiry are kept.

### Tags and Campaigns

Tags are free-form labels for filtering your links list. Campaigns are a stronger grouping: a campaign has its own page listing every link inside it, with clicks and attributed conversions rolled up across all of them. Create campaigns from the **Campaigns** tab, then assign links to them when creating or editing a link.

See [Use Cases](#use-cases) for a typical setup.

## Use Cases

**Campaigns** answer "did this initiative work?". A campaign has its own page that rolls up clicks, checkouts, and revenue across every link inside it.

**Tags** tell you where traffic came from. Tag each link with its source and filter the links list by tag to see how each channel performs.

A typical setup: one campaign per launch or promotion, one link per channel inside it, each link tagged with its source.

![Attribute YouTube video sales with Creem Short Links](https://mintcdn.com/creem/6qNZzYb7gyY2SiN1/images/short-links/youtube-attribution-dark.svg?fit=max\&auto=format\&n=6qNZzYb7gyY2SiN1\&q=85\&s=792a68f776250701d9da178f2081e1f4)

A creator shares a different short link in each YouTube video, then compares clicks, paid checkouts, and net revenue per video.

> [card] Product launch
>
> One campaign for the launch, one link per channel inside it. The campaign page shows what the
> launch earned; filtering by tag shows which channel brought the buyers, not just the clicks.

> [card] Creators and partners
>
> One link per creator, tagged with their channel. Group a cohort into a campaign such as
> `Creators Q4` to see revenue per creator without giving anyone dashboard access.

> [card] Print and events
>
> Put the QR code on packaging or a conference booth and tag it `print` or `event`. The link is
> dynamic, so you can change its destination after printing.

> [!TIP]
>
> To pay commission on sales that creators bring in, use the [Affiliate
> Program](/features/affiliate-program). Short links attribute revenue but do not track payouts.

## QR Codes

Every link has a QR code you can copy or download as SVG or PNG. You can customize the dot style, marker shape, colors, and whether the Creem logo appears in the center.

Because short links are dynamic, a printed QR code keeps working even if you later change the link's destination.

## Analytics

The **Analytics** tab shows performance per link, per campaign, or across a selection of up to 10 links side by side. Pick a range (last 7, 30, or 90 days, last month, or a custom range) and a granularity (hour, day, week, month).

| Metric | What it means |
| - | - |
| **Clicks** | Redirects served, excluding known bots. Repeat hits within 10 seconds count once. |
| **Unique visitors** | Distinct visitors, based on a fingerprint of IP address and browser |
| **Checkouts** | Checkouts started by visitors attributed to the link |
| **Paid checkouts** | Checkouts that resulted in a successful payment |
| **Conversion rate** | Paid checkouts divided by clicks |
| **Gross revenue** | Total paid amount attributed to the link |
| **Net revenue** | Gross revenue minus refunds |

Breakdowns are available by referrer, country, device, and product, and every view can be filtered by country, device, or referrer.

> [!NOTE]
>
> Revenue is reported per currency and never converted or summed across currencies. A sale is dated
> by the click that led to it, not by the payment date, so revenue appears in the period the visitor
> clicked.

### How attribution works

1. When a visitor is redirected, Creem sets a cookie in the visitor's browser that identifies the click. It lasts 30 days.
2. If that visitor starts a Creem checkout while the cookie is present, the checkout is attributed to the click.
3. If the cookie is missing, Creem falls back to matching the visitor's IP address and browser against clicks from the last 12 hours in your store.
4. Each click can be attributed to at most one checkout. Attribution is last-touch: the most recent click gets full credit.

Attribution is not possible when a visitor clicks on one device and buys on another, blocks cookies and cannot be matched by fingerprint, or completes the checkout inside a third-party iframe.

## Managing Links

* **Edit** - Change the destination, title, campaign, tags, expiry, password, redirect rules, or QR style at any time. The slug is fixed.
* **Archive** - Archiving stops a link from resolving and collecting clicks. Its analytics are kept. Archiving cannot be undone, and there is no separate delete.
* **Filter** - The links list can be filtered by status (active, expired, archived, blocked), campaign, and tag.

Archiving a campaign removes it from the campaign picker. Links already in that campaign keep their association.

## Safe Destinations

Creem checks the destination URL and every redirect-rule URL against Google Web Risk when you create or edit a link. If a URL is flagged as unsafe, the link cannot be saved.

Active links are also re-checked periodically. A link whose destination becomes unsafe is moved to the **Blocked** status and stops resolving. To restore it, edit the link with a safe destination and save again.

## Limitations

* Short Links are managed from the dashboard. There is no public API for creating or listing them.
* Query parameters added to a short URL (such as UTM tags) are not forwarded to the destination. Put tracking parameters in the destination URL itself.
* Expired, archived, blocked, and unknown links all show the same not-found page.

## Related Features

> [card] [Checkout Links](/features/checkout/checkout-link)
>
> Direct payment links for individual products

> [card] [Affiliate Program](/features/affiliate-program)
>
> Let partners earn commission on the sales they refer

> [card] [Storefronts](/features/storefronts)
>
> A hosted page listing all your products

> [card] [Abandoned Cart Recovery](/features/addons/abandoned-cart-recovery)
>
> Bring back visitors who started but did not finish checkout

***

Need help with Short Links? [Contact us](https://www.creem.io/contact) or join our [Discord community](https://discord.gg/q3GKZs92Av).

---

# Revenue Splits
Source: https://docs.creem.io/features/split-payments

Revenue Splits in Creem allow you to automatically distribute payments between multiple recipients. This documentation will guide you through the key concepts and answer most common questions.

![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/banners%20%2824%29.png)

## Understanding Revenue Splits

Revenue splits enable you to automatically distribute payments across multiple recipients when a transaction occurs.
This is specially useful for businesses with co-founders, affiliate programs, business partners or any scenario where revenue needs to be shared between parties.

> Note: Split payments incur a 2% fee. This fee is deducted from the transaction amount before any commission is distributed to recipients.

## Key Concepts

### Use Cases

* **Co-founder Partnerships:** Automatically split revenue between business partners
* **Affiliate Programs:** Reward affiliates with percentage-based commissions
* **Contractor Payments:** Automatically pay freelancers and contractors a percentage of your product revenue
* **Investment Agreements:** Honor revenue sharing agreements with investors
* **External Partners:** Distribute revenue with external partners (e.g. a design agency)
* **Bonuses and rewards:** Distribute bonuses and rewards to your team members

### Quick Overview

To create a revenue split, you'll need to:

1. Have an active and verified store in Creem
2. Your store needs to be in good standing (no pending charges, low amount of chargebacks, etc.)
3. Have a product or products in your store

With the above requirements met, you will then be able to create revenue splits in the Creem dashboard. For that, simply go to the Splits hub and go to the splits overview page.
Once on the splits overview page, you will see a button to create a new split.

![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/Screenshot%202025-08-25%20at%2012.54.45.png)

When creating a new split, you will be able to define the name of the split, the recipients and the percentage or fixed amount of the revenue to be distributed to each recipient.
When adding a recipient, you will be able to send an invite either through their StoreID, which can be found in the dashboard under the "Settings" tab, or through their email address.
In both scenarios, the recipient will need to onboard and verify their account and store into Creem to ensure they are able to receive the funds that are related to the commission payments of the split.

![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/Screenshot%202025-08-25%20at%2013.01.07.png)

You can also associate the split to a specific product or products.

Once the split is created, you will be able to see the split in the splits overview page.

### Recipients

Each split recipients who receive their portion of the revenue gets paid out on the same schedule as the Merchant.
Recipients can receive their funds via bank transfer, e-wallet payments, or stablecoin (USDC) payouts.

Recipients can also see their commission payments in the splits overview page or in their Activity tab under their Store account on the main Creem dashboard.

## Managing Revenue Splits

Creem provides comprehensive tools for managing your revenue splits:

* **Real-time Dashboard:** Monitor split performance and recipient payments
* **Automated Distribution:** Funds are automatically distributed according to your split rules
* **Recipient Management:** Add, remove, or modify recipients and their payout preferences
* **Compliance Support:** All splits are handled with proper tax documentation and reporting

## Refunds and chargebacks

When you refund a split sale — or lose a chargeback on one — Creem can reverse each recipient's share alongside your own, so a reversal is shared the same way the sale was. This is controlled by a per-split **Split refunds** setting:

* **New splits** have it **on** by default — if the sale was split, the refund is split.
* **Existing splits** stay **off**, so nothing about your current payouts changes unless you opt in.
* You can turn it on or off at any time from the split's detail page, next to **Share customer info**.

The setting is applied as it stood **at the time of each sale**: changing it only affects how *future* sales are reversed, never sales that already happened. Each recipient is clawed back only a proportional share of what they actually received, so a recipient who was never paid — for example, an invite still pending — is never affected.

If you later **win** a disputed chargeback, any amount clawed back from your recipients is automatically put back, so everyone ends up where they started.

> Note: As with any Creem refund, fees are not returned — this includes the 2% split fee. Only the distributed revenue is reversed.

## Managing Splits via API

You can also create and manage revenue splits programmatically. A split applies either to your whole store (`type: store`) or to a single product (`type: product`), and can have up to 10 recipients with percentage shares summing to at most 100.

Recipients are either existing Creem stores (added by store ID) or email invitees. A split created with any email invitee starts disabled and activates once the first invitee accepts.

```bash theme={null}
# Create a split: 25% of every store payment goes to a partner store
curl -X POST https://api.creem.io/v1/splits \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Co-founder revenue share",
    "type": "store",
    "type_reference": "store_YOUR_STORE_ID",
    "recipients": [
      {
        "recipient_type": "store",
        "recipient_reference": "store_PARTNER_STORE_ID",
        "amount": 25
      }
    ]
  }'
```

See the API reference for all split endpoints:

> [card] [Create a split](/api-reference/endpoint/create-split)

> [card] [List all splits](/api-reference/endpoint/list-splits)

> [card] [Retrieve a split](/api-reference/endpoint/retrieve-split)

> [card] [Delete a split](/api-reference/endpoint/delete-split)

---

# Storefronts
Source: https://docs.creem.io/features/storefronts

Create a hosted storefront page that displays all your products in one place. Start selling immediately without building your own website.

## What is a Storefront?

A Storefront is a fully hosted page on Creem's domain that automatically displays all your products in a clean, professional layout. Your customers can browse, compare, and purchase any of your products from a single page.

No coding required. No website needed. Just create your products and your storefront is ready.

![Example of a Creem storefront](https://mintcdn.com/creem/Kbn_MLVCN1h5-JuH/images/storefront-example.png?fit=max\&auto=format\&n=Kbn_MLVCN1h5-JuH\&q=85\&s=995b517ad7dcdadcd814117c5717a523)

## Key Features

* **Automatic Product Listing** - All your active products appear automatically
* **Hosted by Creem** - No servers or infrastructure to manage
* **Mobile Optimized** - Works perfectly on all devices
* **Built-in Checkout** - Seamless payment flow included
* **Always Up-to-Date** - Product changes reflect instantly

## How It Works

When you enable Storefronts, Creem creates a unique URL for your store:

```
https://creem.io/store/your-store-name
```

Customers can:

1. Browse all your products
2. Click on any product to learn more
3. Complete checkout instantly
4. Receive their purchase confirmation

All payments, taxes, and compliance are handled by Creem as your Merchant of Record.

## Setting Up Your Storefront

### Step 1: Enable Storefronts

1. Log into your [Creem dashboard](https://creem.io/dashboard)
2. Navigate to **Settings** > **Storefronts**
3. Click **Enable Public Storefront**
4. Click on Allow Search Engine Indexing if you want to be ranked on Google (optional)

![Enabling storefront in dashboard](https://mintcdn.com/creem/Kbn_MLVCN1h5-JuH/images/enable-storefront.png?fit=max\&auto=format\&n=Kbn_MLVCN1h5-JuH\&q=85\&s=a81dabe53d8beed526490221e44ce75a)

You can disable your storefront at any time by toggling off **Enable Public Storefront** again. If you prefer your store not to appear in search engine results, simply turn off **Allow Search Engine Indexing**, this will update your robots.txt to block indexing.

### Step 2: Customize Your Storefront

To configure your storefront go to **Settings** > **Storefronts** and setup your store.

* **Logo** - Upload your brand logo (recommended: 512x512px)
* **Banner** - A cool banner to improve the overal look
* **Theme** - Set a default light or dark theme
* **Colors** - Match your brand colors (optional)

### Step 3: Add Products

Your storefront automatically displays all **active** products. To add products:

1. Go to **Products** in your dashboard
2. Click **Create Product**
3. Fill in product details (name, price, description)
4. Click **Save**

The product will appear on your storefront immediately.

### Step 4: Share Your Storefront

Once your storefront is ready, share it with customers:

* Add the link to your social media profiles
* Include it in your email signature
* Share it in newsletters or marketing campaigns
* Embed it as a link on your existing website

```
https://creem.io/store/your-store-name
```

## Managing Your Storefront

### Updating Products

Any changes you make to your products update automatically:

* Edit product details - Changes appear instantly
* Adjust pricing - New prices show immediately
* Add/remove products - Storefront updates in real-time
* Archieve products - They're removed from the storefront

## Related Features

> [card] [Checkout Links](/features/checkout/checkout-link)
>
> Create direct payment links for individual products

> [card] [Product Bundles](/features/product-bundles)
>
> Offer multiple products together at a discounted price

> [card] [Discount Codes](/features/discounts)
>
> Create promotional codes for your storefront products

> [card] [Custom Domains](/features/custom-domains)
>
> Serve your storefront and checkout on a subdomain you own

> [card] [Customer Portal](/features/customer-portal)
>
> Let customers manage their purchases and subscriptions

***

Need help setting up your storefront? [Contact us](https://www.creem.io/contact) or join our [Discord community](https://discord.gg/q3GKZs92Av).

---

# I can't log in to the Customer Portal
Source: https://docs.creem.io/for-customers/cant-log-in-to-customer-portal

Troubleshoot magic link login issues and get access to manage your subscriptions.

#### Having trouble accessing the Customer Portal? Here's how to fix it.

After every purchase, you receive an email with a magic link to manage your subscriptions, payment methods, and orders. If that link isn't working or you can't log in, follow these steps.

### 1. Make sure you're using the right email

Enter the exact email address you used when you made your purchase. If you're unsure which email that was, check your inbox for the original purchase receipt from **CREEM.IO\* STORE**.

### 2. Check your spam or junk folder

Magic link emails can sometimes be filtered. Search your inbox for emails from `no-reply@creem.io` — it may have landed in spam.

### 3. Request a new magic link

Magic links expire after a short period. Visit [My Orders →](https://creem.io/my-orders/login) and enter your email to request a fresh link. It should arrive within a couple of minutes.

### 4. Still can't get in?

If none of the above works, here are your options:

* **Contact the merchant** — the seller you purchased from can locate your subscription and help with cancellations or refunds. Check your original receipt email for their contact details.
* **Contact Creem support** — reply to any receipt email you've received from us, or reach out directly. [Contact us →](https://www.creem.io/contact)

---

# How to cancel a subscription
Source: https://docs.creem.io/for-customers/how-to-cancel-subscription

Learn how to easily manage your orders.

#### How do I cancel subscriptions that I'm being charged for?

Subscriptions can be cancelled at any time. You won't be charged again, and your access to the service or software ends right away or at the end of the billing period, depending on the seller's settings. You can manage subscriptions and cancel them via [my orders →](https://creem.io/my-orders/login)

### How do I request a refund from Creem?

Refunds are handled by the original merchant that you purchased your item from.
If there was a problem with the item that you paid for, please be respectful and attempt to contact the original seller using your email receipt.
You can find the merchant contact email on the bottom of the email receipt.

If a long-standing issue persists and you still couldn't resolve it with the seller that you purchased your item from you can speak to us. [Contact us→](https://creem.io/contact)

### Can I contact you about a charge?

If you have any questions about a charge you don't recognize, or you have noticed an issue with one of your payments or charges you can reach out to us any time and we can investigate for you. [Contact us→](https://www.creem.io/contact)

---

# How to update payment method
Source: https://docs.creem.io/for-customers/how-to-update-payment-method

Learn how to easily manage your active subscription.

#### How to change the card or payment method I'm using for a subscription?

Subscriptions can have their payment method updated at any time. You can manage subscriptions and update your payment method via [my orders →](https://creem.io/my-orders/login)

### Can I contact you about a charge?

If you have any questions about a charge you don't recognize, or you have noticed an issue with one of your payments or charges you can reach out to us any time and we can investigate for you. [Contact us→](https://www.creem.io/contact)

---

# Why did Creem charge me
Source: https://docs.creem.io/for-customers/why-creem-charged-me

You see a charge from CREEM.IO* STORE on your statement. Here is what it is and what to do.

## You have a charge from "CREEM.IO\* STORE"

This charge is from a digital product or subscription you purchased. Creem is the payment processor and Merchant of Record that handled the transaction on the seller's behalf.

**This is normal and expected.**

## Identify the product you purchased

If you don't immediately recognize the charge, here's how to find it:

**1. Check your email**

Search your inbox for your purchase confirmation or receipt from Creem. It should include the product name, merchant name, and amount.

**2. Look up your order**

Go to [creem.io/my-orders/login](https://creem.io/my-orders/login) and enter the email address you used when purchasing.

**3. Match the charge amount and date**

In your order list, find the transaction that matches the amount and date on your statement.

If you can't find your order with the email you tried, use a different email address - you may have purchased with another one.

## I still don't recognize this charge

If you've followed the steps above and still can't identify the purchase, [contact us](https://www.creem.io/contact) and include:

* The **exact amount** of the charge
* The **date** the charge appeared on your statement
* The **last 4 digits** of the card or bank account charged

We'll look up the transaction and tell you which product and merchant it came from.

## I want to cancel a subscription

1. Go to [creem.io/my-orders/login](https://creem.io/my-orders/login)
2. Log in with the email used for the purchase
3. Find the active subscription and click **Cancel**

Alternatively, some merchants also provide cancellation directly inside their product.

See the full guide: [How to cancel a subscription](/for-customers/how-to-cancel-subscription)

## I want a refund

Refund policies are set by each merchant individually. To request a refund:

1. Contact the merchant directly using the support email on their website or on your receipt
2. If the Merchant is unresponsive for more than 7 days, [contact Creem support](https://www.creem.io/contact) - we will take care of the issue for you

## I think this charge is fraudulent

If you believe someone used your payment details without your authorization:

[Contact us immediately](https://www.creem.io/contact) with the charge amount, date, and last 4 digits of the card

## Why does it say "Creem" and not the seller's name?

Creem acts as the Merchant of Record, which means Creem is the legal seller on the transaction. That's why our name appears on your statement instead of the merchant's name.

[Learn more about what a Merchant of Record is →](/merchant-of-record/what-is)

---

# Dashboard Overview
Source: https://docs.creem.io/getting-started/dashboard-overview

Find your way around the Creem dashboard — where to find your Store ID, API keys, support settings, and more.

## Finding Your Store ID

Your **Store ID** is a unique identifier for your store (e.g., `sto_abc123`). You'll need it when contacting support or referencing your account.

To find your Store ID:

1. Go to your [Creem Dashboard](https://www.creem.io/dashboard/home)
2. Click **Settings** in the left sidebar
3. Your Store ID is displayed at the top of the settings page

![Creem Settings page showing Store ID at the top](https://mintcdn.com/creem/fm2TYBwopS74uc7h/images/settings-store-id.png?fit=max\&auto=format\&n=fm2TYBwopS74uc7h\&q=85\&s=7be281b428e36f7d61e55d37fcbedc3a)

Your Store ID is shown at the top of Settings → General.

> [!TIP]
>
> When contacting support, always include your Store ID — it helps us locate your account instantly.

## Finding Your API Keys

API keys are used to authenticate your integration with Creem.

1. Go to the **Developers** section in the left sidebar of your dashboard
2. Copy your **API Key** for the environment you need (test or production)

![Creem Developers page showing API Keys section with copy and reveal buttons](https://mintcdn.com/creem/fm2TYBwopS74uc7h/images/developers-api-keys.png?fit=max\&auto=format\&n=fm2TYBwopS74uc7h\&q=85\&s=aafe775ab07aa29003297ddfefb7d4c2)

The Developers section shows your API key. Use the eye icon to reveal it, or the copy button to copy.

> [!WARNING]
>
> Make sure to toggle **Test Mode** in the left sidebar to see the correct API key for your environment. Test and production keys are different.

For more details, see [Test Mode](/getting-started/test-mode).

## Configuring Your Support Email

Your **support email** is shown on customer receipts and must match a real, reachable email address.

To update your support email:

1. Go to **Settings** → **Business Details** in your dashboard
2. Update the **Contact Email** field
3. Make sure this email is also displayed on your website (e.g., in your footer or contact page)

![Creem Settings page showing Business Details section with Contact Email field](https://mintcdn.com/creem/fm2TYBwopS74uc7h/images/settings-business-details.png?fit=max\&auto=format\&n=fm2TYBwopS74uc7h\&q=85\&s=6fd7e900f95b88f1446fa7a08791bab9)

The Contact Email field is under Settings → Business Details → Contact Information.

> [!NOTE]
>
> During [account review](/merchant-of-record/account-reviews/account-reviews), we verify that your support email matches what's shown on your website. A mismatch is one of the most common reasons for requests for changes.

## Switching Between Test and Live Mode

Use the **Test Mode** toggle in the left sidebar to switch between environments. Each environment has its own:

* Products and pricing
* API keys
* Transactions and customers
* Webhook endpoints

> [!NOTE]
>
> Products created in test mode are **not** automatically copied to production. You'll need to recreate them in live mode when you're ready to go live.

For more details, see [Test Mode](/getting-started/test-mode).

## Managing Your Team

You can invite team members to your store from the dashboard:

1. Go to **Settings** → **Team**
2. Click **Invite Member** and enter their email

Team members will receive an invitation email. Once they accept, they can access the dashboard and switch to your store from their account.

---

# Migrate from Lemon Squeezy
Source: https://docs.creem.io/getting-started/migrate/lemon-squeezy

Lemon Squeezy stops processing payments on March 31, 2027. Move your store to Creem with your AI agent, the Creem CLI or our team, and keep selling with tax, license keys and file downloads handled.

Lemon Squeezy closed new sign-ups on November 16, 2026 and stops processing payments, including subscription renewals, on March 31, 2027. Creem is a Merchant of Record like Lemon Squeezy, so you keep selling worldwide without registering for sales tax or VAT yourself. Your AI agent can do most of the move for you.

| Date | Lemon Squeezy |
| - | - |
| November 16, 2026 | Stopped accepting new stores |
| Mid-January 2027 | Recommended latest date to start migrating. Lemon Squeezy says the move can take up to 8 weeks |
| March 31, 2027 | Stops processing payments, including subscription renewals. No extension is planned |

Sources: [Saying goodbye to Lemon Squeezy](https://www.lemonsqueezy.com/blog/saying-goodbye-to-lemon-squeezy) and the [Lemon Squeezy migration guide](https://docs.lemonsqueezy.com/migration).

## Why move to Creem

> [card] [Tax handled, like today](/merchant-of-record/what-is)
>
> Creem is the seller to your customers. It collects and pays sales tax and VAT and handles
> chargebacks, so moving adds no tax registrations for you.

> [card] [License keys and downloads built in](/features/addons/licenses)
>
> Creem issues license keys and delivers files. Stripe Managed Payments, Lemon Squeezy's
> recommended route, does neither.

> [card] [3.9% + 40¢ per transaction](https://creem.io/pricing)
>
> No monthly fees and no setup costs. You pay only when you sell.

> [card] [Your first month at 0 fees](https://creem.io/comparisons/migrate-from-lemon-squeezy)
>
> Lemon Squeezy merchants get 0 processing fees for their first month, priority support and a
> migration our team runs for them.

## Before you start

Four checks, about 5 minutes:

1. **What you sell is allowed.** Creem reviews every account before it takes live payments. See [account reviews](/merchant-of-record/account-reviews/account-reviews).
2. **Your country gets payouts.** Creem pays out to merchants in 143 countries and territories. See [supported countries](/merchant-of-record/supported-countries).
3. **Your prices can be in USD or EUR.** If your Lemon Squeezy store uses another currency, decide your new prices first.
4. **Your customers can pay by card.** Creem's checkout takes cards, Apple Pay and Google Pay, but not PayPal. Lemon Squeezy can't move PayPal subscriptions to any provider, so those subscribers pay by card on Creem. See [payment methods](/merchant-of-record/finance/payment-methods).

## Choose how to migrate

> [card] [With your AI agent](#with-your-ai-agent)
>
> Recommended. Your coding agent reads your store and your code, shows you a plan, and does the
> move in test mode first.

> [card] [With the Creem CLI](#with-the-creem-cli)
>
> Copy your products and discount codes in one command.

> [card] [With our team](https://creem.io/comparisons/migrate-from-lemon-squeezy)
>
> Claim the Lemon Squeezy offer and our team moves your products, discount codes and customers.

> [card] [Step by step](/getting-started/migrate/lemon-squeezy/technical-guide)
>
> Every API call, field and webhook, to do it yourself or to check your agent's work.

## With your AI agent

This works with Claude Code, Codex, Cursor or any coding agent that can read web pages and make HTTP calls. Your agent builds your store in a Creem sandbox, a test store it creates for you, and you claim it with one link. Nothing is charged, emailed or cancelled, and your subscribers keep being billed by Lemon Squeezy.

**1. Put your Lemon Squeezy API key in your environment**

Create an API key in Lemon Squeezy under **Settings → API**, with test mode off. Set it as
`LEMONSQUEEZY_API_KEY` in the shell or `.env` your agent uses. Never paste it into the chat. You
don't need a Creem key: your agent creates the sandbox and its key.

**2. Point your agent at the Creem skill**

Open your agent and paste:

```text theme={null}
Read https://creem.io/SKILL.md and move my Lemon Squeezy store to Creem.
My Lemon Squeezy API key is in LEMONSQUEEZY_API_KEY. Never print, log or commit it.
```

`SKILL.md` is Creem's main agent skill. It sends your agent to the migration guide, [`MIGRATE-LEMONSQUEEZY.md`](https://creem.io/MIGRATE-LEMONSQUEEZY.md), and also teaches it the rest of Creem: checkout, webhooks, license checks and the CLI, which it needs to switch your app over afterwards.

**3. Review the plan, then let it run**

Your agent reads your Lemon Squeezy store and shows you every product, discount, customer count,
subscription and license key it will bring over, and what can't move. After your yes, it builds
them in the sandbox.

**4. Claim your store**

Your agent saves a claim token and gives you a report. Open [creem.io/claim](https://creem.io/claim),
sign in and paste the token within 7 days. The sandbox becomes your Creem store, with everything in
it.

> [card] [SKILL.md](https://creem.io/SKILL.md)
>
> Recommended. Creem's main agent skill: the migration, plus checkout, webhooks and license checks
> to switch your app over.

> [card] [MIGRATE-LEMONSQUEEZY.md](https://creem.io/MIGRATE-LEMONSQUEEZY.md)
>
> The migration on its own, when your agent only needs that context.

Connect Creem's [hosted MCP server](/ai/for-agents/hosted-mcp) as well, so your agent can look up your Creem store while it works.

## With the Creem CLI

For your catalog, the [Creem CLI](/code/cli) copies products, product groups, discount codes, license key settings and files in one command. It reads your Lemon Squeezy store and the Creem store you're logged in to, has Creem check the plan with a dry run, prints what it creates, updates and skips, and writes only after you confirm. Your Lemon Squeezy API key stays on your machine.

```bash theme={null}
brew tap armitage-labs/creem
brew install creem
creem login --api-key creem_test_YOUR_KEY
creem migrate lemon-squeezy --dry-run
creem migrate lemon-squeezy
```

| Option | What it does |
| - | - |
| `--ls-api-key <key>` | Your Lemon Squeezy API key |
| `--ls-store-id <id>` | The Lemon Squeezy store to read |
| `--dry-run` | Has Creem check the plan with a dry run, prints it and writes nothing |
| `--yes` | Writes without asking. Required when no terminal is attached |
| `--adopt [answers]` | Answers adoption proposals (below) |
| `--force` | Writes even when Creem's check refuses items, and leaves those items out |
| `--exclude-discounts` | Copies everything except discount codes |
| `--json` | Prints the plan as a JSON report. With `--yes`, runs it and prints the result |

### Running it again

Every object the CLI writes carries a key in `external_id`: `ls_variant_<id>` for products, `ls_product_<id>` for product groups and `ls_discount_<id>` for discounts. Each one is written with Creem's keyed upsert, which creates the object when its key is new and otherwise changes only the fields the CLI sends, so a run that stopped halfway, a run in test mode followed by one with a live key, or two runs at the same time never create an object twice. When nothing changed, the plan lists every item as unchanged and nothing is written. A store migrated by an earlier version of the CLI is found the same way; the only new writes are its product groups, which that version left to you, and its repeating discounts, which that version sent with Lemon Squeezy's months as Creem's billing cycles. A redeemed discount keeps its duration in Creem: when its count would change, it keeps the stored count on the variants that count fits and loses the others, with a `discount_count_kept` warning, and when no variant fits it, its update fails (`discount_redeemed`) and no variant leaves it. Create a new code for the new terms.

### Creem checks the plan first

Before the first write, Creem checks the whole plan without writing anything: the products together in one validation, so a rule that spans products is checked too, and each product group and discount with a dry run. The plan shows what Creem would do with each item, and an item Creem refuses carries Creem's error and a hint. When Creem refuses an item, nothing is written and the command exits with `8`; fix what the error says and run it again, or pass `--force` to write everything else and leave the refused items out. Only Creem refusing the item itself counts as a refusal. When Creem is unavailable, times out or refuses the API key, the check stops, nothing is written, and the command exits with `1` (`3` for the key). A rate limit is waited out for as long as Creem's `Retry-After` says, up to a minute, and the request sent again; when Creem asks for a longer wait, the command stops there, prints what it already wrote, names the wait and exits with `1`. Run it again after the wait. During the run, every write runs as a dry run once more right before it, with the IDs of the files and products the run just wrote. `--dry-run` is this check alone. Files have no dry run: they are uploaded during the run only.

A Creem product without a key that has the same name as a variant, ignoring case and spacing, or a discount with the same code, is proposed for adoption. The plan shows how each candidate differs, for example its price or currency, and never picks one for you. In a terminal the CLI asks about each candidate: yes gives it the key, no to all of them creates a new product. Adopting gives the object its key and makes the plan's changes in the same request. Without a terminal, answer with `--adopt ls_variant_123=prod_abc` to adopt that product, `--adopt ls_variant_123=new` to create a new one, or `--adopt` alone to adopt every proposal that has exactly one candidate. `--adopt ls_variant_123=prod_abc` also adopts a product without a key whose name differs, for example one you renamed. `--yes` never answers a proposal: while one is unanswered, the run writes nothing and exits with `7`, and so do `--dry-run` and `--json` without `--yes`, so a script knows the run would stop. An answer the CLI can't apply, for a key the plan doesn't have, a product that already has a key, or a product another answer already adopts, stops the command with exit code `2` before it asks or writes anything.

### What the CLI copies

* One product per variant: name (product name plus variant name when a product has several), description as plain text, price and currency, one-time or recurring, billing cycle (weekly and other cycles become a custom cycle), trial in days, and tax category.
* Free one-time variants as free products, and pay-what-you-want one-time variants with their minimum and suggested price.
* License key settings as a license key feature, with the activation limit and expiry.
* Files as file downloads on the product. A re-run uploads a file again only when its contents changed. The API can't show the contents of a file you uploaded yourself, so a file of yours is never taken as the Lemon Squeezy file, even with the same name: the Lemon Squeezy file is added next to it, and the plan says so.
* Published discount codes. A code limited to some variants applies to those products; any other code applies to every migrated product. A code with a redemption limit gets what's left of it, because Creem counts redemptions from zero: the CLI reads how many are used in Lemon Squeezy. While Lemon Squeezy still sells, a re-run lowers the limit to match, but never below what Creem has already redeemed. Lemon Squeezy counts a repeating duration in months (a yearly subscription takes `years x 12`) and discounts every charge whose billing period starts within them; Creem counts billing cycles of the product bought. So the CLI converts it per product, rounding up: 12 months are 12 cycles of a monthly product and 1 of a yearly one, 3 months are 1 cycle of a yearly product, and 13 months are 2. When the products need different counts, the discount keeps the largest group that shares one (on a tie, the group with the monthly products, else the one with the smaller count) and the plan warns about the products it leaves out, so no customer gets the discount for longer than in Lemon Squeezy. A product billed in weeks or days gets no count and is left out too. A one-time product keeps it: the discount applies to its one payment. A 100% discount forever becomes repeating for 1,200 billing cycles, because Creem has no 100% discount forever; the plan warns about it. When a product whose billing period the count needs isn't written in a run (a new subscription product, or one whose period changes), the discount isn't written either, and a re-run retries it once the product's error is fixed. A new one-time product doesn't set the count: when it isn't written, the discount is written without it, unless none of the discount's products was written.

It skips, with the reason in the plan: free subscriptions, usage-based and tiered prices, billing cycles Creem doesn't support, pay what you want with a minimum below 1.00, draft variants, draft and expired discount codes, codes whose redemption limit is used up, repeating codes whose products are all billed in weeks or days, codes longer than 14 characters, files that couldn't be downloaded, and the hidden default variant of a product that has other variants. Discount names longer than 40 characters are shortened. Pay-what-you-want subscriptions get their minimum price as a fixed price, because pay what you want is one-time only in Creem. Images aren't copied.

A Creem product that carries a variant's key but isn't migrated any more, because the variant was deleted or is now a draft, stays as it is and is listed with an `orphaned` warning. Archive it in Creem if it shouldn't sell. The same goes for an active Creem discount whose Lemon Squeezy code was deleted, or is now a draft, expired or used up: buyers can still redeem it, so expire or delete it in Creem if they shouldn't. The CLI never removes products, features, files or products from a product group, and keeps the products on a migrated discount. When Lemon Squeezy no longer applies a discount to a migrated product, the CLI can't tell that from a product you added in Creem, so the product stays on the discount with a `discount_product_kept` warning; remove it in Creem if the discount shouldn't apply.

The one exception is a repeating discount: a re-run takes off the migrated products whose billing cycles don't give its count, also those no longer in Lemon Squeezy's discount, so none of them keeps it for longer than in Lemon Squeezy. These products leave the discount in an update of their own before any product is written. A product whose billing period changes leaves every repeating discount stored in Creem first too, whatever Lemon Squeezy now says about the discount (also one Lemon Squeezy no longer has, or one the plan skips), so it never carries the old count; when Creem refuses that update, the period change isn't written either. When the product is the last one on such a discount, Creem would refuse the discount without products, so the plan holds the period change (`discount_last_product`, also with `--force`): add another product to the discount in Creem, or change or delete it, then run again. When the run's own update moves the discount to other products, run once with `--force`, which moves the discount, and then again, which writes the new period. A product you added keeps it (one without a key, or with a key that isn't `ls_variant_<id>`), and the plan warns when its billing cycles don't give the count.

The CLI also creates a product group for each Lemon Squeezy product with two or more subscription variants, so customers can switch between them, with the Lemon Squeezy product's variants first, in the Lemon Squeezy order. Any other product in the group stays in it, after them: one you added in Creem, and one with a variant key that Lemon Squeezy no longer lists for that product, which the CLI can't tell from one you added, so it's listed with a `group_product_kept` warning; remove it in Creem if it shouldn't be in the group. A product is in one group only, so when that member is a variant of another Lemon Squeezy product the CLI groups, Creem refuses that product's group until you move the member, and the warning says so. A re-run writes the group only when one of its Lemon Squeezy variants is missing or out of order. If you already made that group in the dashboard, Creem refuses the new one because its products are taken, and the plan names the command that gives your group the key instead: `creem product-groups update <group id> --external-id ls_product_<id>`. Customers, subscriptions, orders and issued license keys aren't migrated; the [technical guide](/getting-started/migrate/lemon-squeezy/technical-guide) covers them.

> [!WARNING]
>
> Each run, dry runs included, downloads every published file once to compare it with the copy in
> Creem. Lemon Squeezy allows 10 downloads of a file per day from one IP address.

With `--json`, the report lists every item with its action, its Creem ID, and the reason or error. The exit code is `0` when every item went through, `1` when Creem answered a dry run as a real write (the CLI stops there and reports what it wrote before) or the check couldn't finish, `3` when Creem refused the API key during the check, `2` for invalid options, an `--adopt` answer that can't be applied, or a missing API key, `4` when part of the Lemon Squeezy store couldn't be read, `6` when the run finished with failed items, `7` when an adoption proposal is unanswered, and `8` when Creem's check refused an item; `7` and `8` also for `--dry-run` and a `--json` plan. Nothing is written with `2`, `4`, `7` or `8`, or with `1` and `3` from the check. Fix what the report names and run the command again.

## What moves

| Lemon Squeezy | On Creem |
| - | - |
| Products, prices, discount codes | Moved |
| Product groups | Moved with the Creem CLI |
| Customers, with their country | Moved |
| License key settings | Moved |
| License keys | Imported with the same codes. Your app keeps checking keys on Lemon Squeezy until you go live |
| Active and trialing subscriptions | Imported paused, set to renew on the Lemon Squeezy renewal date. Lemon Squeezy keeps billing |
| Files, product images, affiliates | Set up again in the dashboard. Your agent's report lists them |
| Saved cards, order history, referral history | Don't move |

This is what your AI agent brings over. The Creem CLI copies products and discount codes only.

**Existing subscribers** keep paying Lemon Squeezy for now. Switching each one to Creem, with their card entered once and their first Creem charge on their Lemon Squeezy renewal date, comes next. Until then you can move a subscriber with a checkout, close to their renewal date, so nobody pays twice. See [Move existing subscribers](/getting-started/migrate/lemon-squeezy/technical-guide#6-move-existing-subscribers).

## FAQ

> [accordion] Do my subscribers need to enter their card again?
>
> Yes, once. Your agent imports each subscription paused, with its Lemon Squeezy renewal date, and
> the subscriber adds a card on Creem when switching opens. Creem's first charge falls on that
> renewal date, so nobody pays twice for the same period.

> [accordion] Can my customers keep their license keys?
>
> Yes. Your agent imports them with the same codes, without their activations: each device
> activates once against Creem after your app update. Keep checking keys against Lemon Squeezy
> until you go live. Creem's license check needs your API key, so it runs from your server.

> [accordion] What happens to my order history?
>
> It stays in Lemon Squeezy. Export it as CSV before March 31, 2027. Creem shows only the orders
> it processes.

> [accordion] Does importing customers notify them?
>
> No. Creating a customer in Creem sends no email and creates no order.

> [accordion] Do I need to finish before March 31, 2027?
>
> Move new sales well before then. Every subscriber should have moved by that date: Lemon Squeezy
> stops processing renewals on March 31, 2027 and doesn't plan to extend it.

## Need help?

Email [support@creem.io](mailto:support@creem.io) or [claim the Lemon Squeezy offer](https://creem.io/comparisons/migrate-from-lemon-squeezy), and our team runs the migration with you. Tell us how many products and subscribers you have and whether you sell license keys.

---

# Lemon Squeezy migration: technical guide
Source: https://docs.creem.io/getting-started/migrate/lemon-squeezy/technical-guide

Every step of moving a Lemon Squeezy store to Creem through the API: catalog, customers, checkout, webhooks, license keys and existing subscribers, with field and webhook mappings and the agent skill that runs it for you.

This is the step-by-step version of [Migrate from Lemon Squeezy](/getting-started/migrate/lemon-squeezy). It covers what moves through the API, what you set up in the dashboard, what can't move yet, and how to move existing subscribers without charging them twice. Use it to run the migration yourself, or to check what your agent or the [Creem CLI](/getting-started/migrate/lemon-squeezy#with-the-creem-cli) did. To let an agent do it, see [Migrate with a coding agent](#migrate-with-a-coding-agent). Lemon Squeezy stops processing payments, including subscription renewals, on March 31, 2027.

## How the migration works

During the migration, your app works with both providers. New customers buy on Creem, and existing subscribers keep renewing on Lemon Squeezy until each one moves. At any time, each subscription has exactly one system responsible for its next renewal.

```mermaid theme={null}
%%{init: {'theme':'base', 'themeVariables': {'primaryColor':'#FFBE98','primaryTextColor':'#000','primaryBorderColor':'#FFBE98','lineColor':'#B09CFB','fontSize':'12px'}}}%%
flowchart LR
    A([Your app]) -->|New customers and moved subscribers| B([Creem])
    A -->|Existing subscribers, until each one moves| C([Lemon Squeezy])

    classDef default fill:#FFBE98,stroke:none,color:#000
    linkStyle default stroke:#B09CFB,stroke-width:2px
```

**1. Set up Creem in test mode**

Create your account and run the whole migration with test keys first.

**2. Take stock of your Lemon Squeezy store**

Read everything through the Lemon Squeezy API, read-only, and export your records.

**3. Rebuild your catalog**

Products, files, license key settings and discount codes.

**4. Import customers**

Create each customer with a stable ID of your own.

**5. Move new sales to Creem**

Checkout, webhooks, license checks and the customer portal, then go live.

**6. Move existing subscribers**

One subscriber at a time, around their Lemon Squeezy renewal date.

**7. Finish and clean up**

Reconcile, unpublish your Lemon Squeezy products and revoke the API key.

## What moves

| Lemon Squeezy | How it moves to Creem |
| - | - |
| Products and variants | API. One Creem product per variant, because Creem has no variants |
| Prices, billing cadence and trials | API. Any cadence from daily to every 3 years; trials in whole days |
| Pay what you want | API. The product price is the minimum, with an optional suggested price |
| Descriptions | API, after converting the HTML to Markdown |
| Product images | API by URL, then re-upload in the dashboard |
| Files | API: upload with [`POST /v1/files`](/api-reference/endpoint/create-file-upload), then add a `file` feature to the product. Or the [dashboard](/features/addons/file-downloads) |
| License key settings | API: a `licenseKey` feature on the product. See [license keys](/features/addons/licenses) |
| Discount codes | API |
| Customers | API: email, name, country, your own ID and metadata |
| Affiliates | Create the program in the dashboard, then [invite each affiliate by API](/guides/affiliate-program-via-api) |
| Webhooks | API, with new event names |
| Checkout links, custom checkouts and the overlay | Your code: Creem product links, the [checkout API](/features/checkout/checkout-api) or the [embedded checkout](/features/checkout/embedded-checkout) |

### Not possible yet

| Lemon Squeezy | What to do instead |
| - | - |
| Saved cards | Each subscriber enters a card once on Creem. See [Move existing subscribers](#6-move-existing-subscribers). Creem doesn't accept card transfers |
| PayPal | Creem's checkout doesn't take PayPal. Lemon Squeezy can't move PayPal subscriptions to any provider, so those subscribers pay by card on Creem |
| Order and payment history | Export it from Lemon Squeezy before March 31, 2027. Creem only shows orders it processed |
| Affiliate referral history | Lemon Squeezy affiliate links stop counting once sales move. Affiliates get new Creem links |
| Tiered (graduated or volume) and package prices | Creem prices are flat per unit. Contact support before you change your pricing |
| Usage meters that bill the last reported value | Creem meters count, sum, average, take the minimum or maximum, or count unique values |
| Prices from 0.01 to 0.99 | A product is free or costs at least 1.00 |
| Setup fees | A [paid trial](/features/trials) can charge a different first amount, but only one lower than the plan price |
| Currencies other than USD and EUR | Price your Creem products in USD or EUR |
| Marketing consent | Keep it in the customer's `metadata` for your records. Creem doesn't use it for marketing |

## 1. Set up Creem in test mode

1. Create your Creem account and store. Your account is reviewed before you can take live payments; see [account reviews](/merchant-of-record/account-reviews/account-reviews).
2. Switch the dashboard to [test mode](/getting-started/test-mode) and create a test API key (`creem_test_…`). Test requests go to `https://test-api.creem.io`.
3. Run the whole migration in test mode first. Test and live mode don't share data, so you repeat the import with a live key at the end. Stable `external_id` values make that second run safe.

## 2. Take stock of your Lemon Squeezy store

Create an API key in Lemon Squeezy under **Settings → API**. Treat it as full access: use it only to read, keep it in an environment variable rather than in code or a chat, and delete it when the migration is done.

The Lemon Squeezy API follows JSON:API. Authenticate with `Authorization: Bearer`, request `page[size]=100` and follow `links.next` until it's empty:

```typescript inventory.ts theme={null}
const LEMON_SQUEEZY_API = "https://api.lemonsqueezy.com/v1";

async function listAll(resource: string): Promise<unknown[]> {
  const items: unknown[] = [];
  let url: string | null = `${LEMON_SQUEEZY_API}/${resource}?page[size]=100`;
  while (url) {
    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.api+json",
        Authorization: `Bearer ${process.env.LEMONSQUEEZY_API_KEY}`,
      },
    });
    if (!response.ok) throw new Error(`${resource}: ${response.status}`);
    const body = await response.json();
    items.push(...body.data);
    url = body.links?.next ?? null;
  }
  return items;
}

const resources = [
  "stores",
  "products",
  "variants",
  "prices",
  "files",
  "discounts",
  "customers",
  "subscriptions",
  "subscription-items",
  "license-keys",
  "webhooks",
  "affiliates",
];
for (const resource of resources) {
  console.log(resource, (await listAll(resource)).length);
}
```

While you read, note what needs a decision:

* **Current prices.** Lemon Squeezy keeps every price a variant ever had and doesn't flag the current one. Take the newest price of the variant's own category (`subscription` or `one_time`).
* **Subscribers on older prices.** A Creem product has one current price, so plan a separate product for any older price you still honor.
* **Subscriptions** with their status and `renews_at` date, especially the ones renewing before March 31, 2027.
* **Variants with license keys or files**, and prices that are usage-based, tiered, use packages or carry a `setup_fee`.
* **Your store currency**, if it isn't USD or EUR.

Export your customers, orders and subscriptions as CSV for your records with Lemon Squeezy's [export guide](https://docs.lemonsqueezy.com/help/orders/exporting-orders).

## 3. Rebuild your catalog

### Products

Create one Creem product per Lemon Squeezy variant with [`POST /v1/products`](/api-reference/endpoint/create-product). Put the variant ID in `external_id`: with a key the call is an upsert, so a second run updates what the first one created instead of creating it again.

```bash theme={null}
curl -X POST https://test-api.creem.io/v1/products \
  -H "x-api-key: $CREEM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Pro",
    "description": "- 1 workspace\n- Unlimited projects\n- Email support",
    "price": 2000,
    "currency": "EUR",
    "billing_type": "recurring",
    "billing_period": "every-month",
    "tax_mode": "inclusive",
    "tax_category": "saas",
    "image_url": "https://example.com/pro.png",
    "external_id": "ls_variant_12345",
    "metadata": { "ls_product_id": "6789", "ls_variant_id": "12345" }
  }'
```

The full field mapping is in the [reference](#products-and-variants) at the end of this page. Four things need care:

* **Re-runs.** A create with an `external_id` already in use updates that product. Send `If-None-Match: *` to create only: Creem then answers `412` with the code `precondition_failed` and the product's id in `details.product_id`, so you skip it and keep any change made in Creem since. Without it, a call whose fields already match answers `write_result.result` `unchanged` and writes nothing. Add `?dry_run=true` to see what a call would do without writing anything, and stop unless the answer's `write_result.dry_run` is `true`. `POST /v1/catalog/validate` checks up to 100 product writes together the same way before you send the first one.
* **Descriptions.** Lemon Squeezy stores descriptions as HTML; Creem's checkout renders Markdown and doesn't render HTML. Convert tag by tag: `<p>` to a paragraph, `<br>` to a line break, `<h1>`–`<h6>` to `#`–`######`, `<strong>`/`<b>` to `**bold**`, `<em>`/`<i>` to `_italic_`, `<s>`/`<del>` to `~~strike~~`, `<code>` to backticks, `<ul>`/`<ol>`/`<li>` to `-` and `1.` items (nested items indented), `<a>` to `[text](url)` and `<blockquote>` to `>`. Drop `<img>` and report it. Then turn three or more one-line paragraphs in a row, a list written one `<p>` per line, into a bullet list. Compare each description before and after.
* **Images.** Creem stores the image URL and serves it through its image proxy; it doesn't copy the file. Re-upload each image in the dashboard so it keeps working after Lemon Squeezy's hosting goes away.
* **Tax category.** Lemon Squeezy's `eservice` has no exact match. It maps closest to `digital-goods-service`; confirm the category for each product.

### Files and license keys

Both go on the product as `features`, on create or with [`PATCH /v1/products/{id}`](/api-reference/endpoint/update-product):

* **License keys:** a `licenseKey` feature with the variant's activation limit and expiry. `activation_limit` is `license_activation_limit`, or `null` when unlimited; `expiry` is `{ "interval": "day" | "month" | "year", "interval_count": license_length_value }`, or `null` when keys never expire.
* **Files:** upload each one with [`POST /v1/files`](/api-reference/endpoint/create-file-upload) and [confirm it](/api-reference/endpoint/confirm-file-upload), then add a `file` feature with the file ids. You can also upload them under [file downloads](/features/addons/file-downloads) in the dashboard.
* **Updates:** An update replaces the product's features of each type it names, so send back the features of that type you want to keep, with their `id`.

```json theme={null}
{
  "features": [
    {
      "type": "licenseKey",
      "description": "License key",
      "license_key": {
        "activation_limit": 5,
        "expiry": { "interval": "year", "interval_count": 1 }
      }
    }
  ]
}
```

### Discount codes

Create each code with [`POST /v1/discounts`](/api-reference/endpoint/create-discount-code). The field mapping is in the [reference](#discount-codes). Mind these differences:

* A discount needs at least one product, in `applies_to_products` (Creem ids) or `applies_to_product_external_ids` (your `ls_variant_<id>` keys), at most 100. A Lemon Squeezy code that applies to everything must list every Creem product, and products you create later aren't covered.
* Give each discount an `external_id` such as `ls_discount_<id>` and create it with `If-None-Match: *`: on a re-run Creem answers `412` with the code `precondition_failed`, so you skip it. Edit a discount with [`PATCH /v1/discounts/{id}`](/api-reference/endpoint/update-discount-code). Once it has been redeemed, its amount, type, currency and duration are fixed, and changing them answers `409` with `discount_redeemed`; create a new code for new terms.
* A code can exist only once, so a new key whose code another discount already holds answers `409` with `discount_code_taken`.
* Lemon Squeezy's start date and draft status have no equivalent. A repeating discount applies to subscriptions only.
* Lemon Squeezy counts `duration_in_months` in months (`years x 12` for a yearly subscription) and discounts every charge whose billing period starts within them; Creem counts `duration_in_months` in billing cycles of the product bought. Convert per product, rounding up: 3 months are 3 cycles of a monthly product and 1 of a yearly one, 13 months are 2 cycles of a yearly one. Products that need different counts need separate codes, and weekly or daily products can't be counted in months.
* Creem counts redemptions from zero. If the Lemon Squeezy code had a limit, set `max_redemptions` to what's left.

### Product groups

A Lemon Squeezy product with several subscription variants lets a subscriber switch between them. In Creem that is a product group: create it with `POST /v1/product-groups`, `external_id` `ls_product_<id>` and the variants' products in order as `products`, named by their `external_id`. With the key the call is an upsert too, and `products` is the complete list. A product is in one group at a time.

## 4. Import customers

Create each customer with [`POST /v1/customers`](/api-reference/endpoint/create-customer). Importing customers creates no orders and sends them no email.

```bash theme={null}
curl -X POST https://test-api.creem.io/v1/customers \
  -H "x-api-key: $CREEM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane@example.com",
    "name": "Jane Doe",
    "country": "NL",
    "external_id": "user_8f2c",
    "metadata": { "ls_customer_id": "1234567", "ls_marketing_status": "subscribed" }
  }'
```

* **`external_id`** is your application's own customer ID when you have one, or `ls_customer_<id>` otherwise. It's how you find the customer again.
* **`name`** is optional. When the Lemon Squeezy customer has none, leave it out. Don't make one up from the email: it prints on invoices and emails.
* **`country`** is the Lemon Squeezy `country`, a two-letter code. Tax on future renewals depends on it. Leave it out when it's empty (`null` is refused).
* **Marketing status** has no field. Keep it in `metadata`.
* Customers who later buy on Creem with the same email are matched to the customer you imported.

> [!WARNING]
>
> Creating a customer with an email that already exists in your store returns that customer and
> replaces its name and `external_id`. Look the email up first with [`GET
>     /v1/customers?email=`](/api-reference/endpoint/get-customer) and decide whether to skip or update
> it.

## 5. Move new sales to Creem

### Checkout

| Lemon Squeezy | Creem |
| - | - |
| Buy links (`buy_now_url`) | The product's `product_url`, for example `https://creem.io/payment/prod_xxxxx`. See [checkout links](/features/checkout/checkout-link) |
| Custom checkout (`POST /v1/checkouts`) | [`POST /v1/checkouts`](/api-reference/endpoint/create-checkout). Your custom data goes in `metadata` and comes back in webhooks |
| Overlay checkout (Lemon.js) | [Embedded checkout](/features/checkout/embedded-checkout) |

```typescript checkout.ts theme={null}
const response = await fetch("https://test-api.creem.io/v1/checkouts", {
  method: "POST",
  headers: { "x-api-key": process.env.CREEM_API_KEY!, "Content-Type": "application/json" },
  body: JSON.stringify({
    product_id: "prod_xxxxx",
    customer: { email: "jane@example.com" },
    success_url: "https://example.com/welcome",
    metadata: { app_user_id: "user_8f2c" },
  }),
});
const { checkout_url } = await response.json();
```

### Webhooks

Create an endpoint with [`POST /v1/webhooks`](/api-reference/endpoint/create-webhook) or in the dashboard, and map your handlers to Creem's [events](/code/webhooks). The full mapping is in the [reference](#webhook-events). The common ones:

| Lemon Squeezy | Creem |
| - | - |
| `order_created` | `checkout.completed` |
| `subscription_created` | `subscription.active`, or `subscription.trialing` |
| `subscription_payment_success` | `subscription.paid` |
| `subscription_cancelled` | `subscription.scheduled_cancel` |
| `subscription_expired` | `subscription.canceled` |
| `subscription_payment_failed` | `subscription.past_due` |

Both providers sign the raw request body with HMAC-SHA256. Lemon Squeezy sends the hex digest in `X-Signature`; Creem sends it in `creem-signature`. Creem makes up to five delivery attempts for each event, so make your handlers idempotent on the event `id`.

### License keys

Creem's license endpoints need your API key, so call them from your backend, never from the app you ship. Lemon Squeezy's License API needs no key, so apps often call it directly; route those calls through your server.

| Lemon Squeezy License API | Creem |
| - | - |
| `POST /v1/licenses/activate`: `license_key`, `instance_name` | [`POST /v1/licenses/activate`](/api-reference/endpoint/activate-license): `key`, `instance_name` |
| `POST /v1/licenses/validate`: `license_key`, optional `instance_id` | [`POST /v1/licenses/validate`](/api-reference/endpoint/validate-license): `key`, `instance_id` (required) |
| `POST /v1/licenses/deactivate`: `license_key`, `instance_id` | [`POST /v1/licenses/deactivate`](/api-reference/endpoint/deactivate-license): `key`, `instance_id` |

During the migration, your app accepts both: Creem keys for purchases on Creem, Lemon Squeezy keys for customers who haven't moved. Lemon Squeezy hasn't said whether its License API keeps answering after March 31, 2027, so plan for it to stop.

### Customer portal

Replace links to Lemon Squeezy's customer portal with Creem's [customer portal](/features/customer-portal). [`POST /v1/customers/billing`](/api-reference/endpoint/create-customer-billing) returns a signed-in `customer_portal_link` for a customer; customers can also sign in with their email.

If you sell usage-based plans, send each subscriber's usage to Lemon Squeezy until they move, and to Creem [usage-based billing](/features/usage-based-billing) from then on.

### Go live

Once your account is approved, create a live API key, run the catalog and customer import again with it, and swap the links and API calls on your site. New customers now buy on Creem. Leave your Lemon Squeezy store running for the subscribers who haven't moved yet.

## 6. Move existing subscribers

> [!NOTE]
>
> [Your agent](#migrate-with-a-coding-agent) imports each active subscription into the sandbox,
> paused, with its Lemon Squeezy renewal date. Switching those subscribers on Creem, with their card
> entered once and the first charge on that date, comes next. Until then, move a subscriber with one
> checkout, as below.

Move subscribers one at a time, close to each one's Lemon Squeezy renewal date (`renews_at`), so nobody pays twice for the same period.

**1. Create a checkout for the subscriber**

Use the product that matches their plan, the customer you imported, and the Lemon Squeezy IDs in `metadata`. Add a `discount_code` if you offer one, for example to cover days they already paid for.

```json theme={null}
{
  "product_id": "prod_xxxxx",
  "customer": { "id": "cust_xxxxx" },
  "discount_code": "MOVED10",
  "metadata": { "ls_subscription_id": "123456", "ls_customer_id": "1234567" }
}
```

**2. Send them the link**

Creem doesn't send migration emails, so send your own: that Lemon Squeezy is shutting down, that Creem is now the seller on their statement and invoices, the link, and the date their Lemon Squeezy subscription would renew.

**3. Cancel on Lemon Squeezy only after Creem is active**

Creem copies the checkout's `metadata` to the subscription. When `subscription.active` arrives with your `ls_subscription_id` in it, cancel that subscription with the Lemon Squeezy API (`DELETE /v1/subscriptions/{id}`). It stays active until its paid period ends and doesn't renew. Never cancel on Lemon Squeezy first.

**4. Track who has moved**

Store the Lemon Squeezy and Creem subscription IDs side by side in your database and remind the subscribers who haven't moved. Anyone still on Lemon Squeezy on March 31, 2027 stops renewing there.

> [!WARNING]
>
> Before you cancel real subscriptions, test a cancellation in Lemon Squeezy's test mode: check
> whether Lemon Squeezy emails the customer, and make sure your own `subscription_cancelled` handler
> doesn't revoke access for a subscriber who just moved.

## 7. Finish and clean up

* **Reconcile.** Compare products, discount codes, customers and subscriptions in both systems, and confirm that each subscription renews in exactly one place.
* **Unpublish your Lemon Squeezy products** in the Lemon Squeezy dashboard so nobody buys there; the Lemon Squeezy API can't change products.
* **Re-upload product images** in the Creem dashboard if you haven't yet.
* **Keep your Lemon Squeezy webhook handlers** until the last Lemon Squeezy subscription has ended, then remove the Lemon Squeezy code paths.
* **Delete your Lemon Squeezy API key.**

## Migrate with a coding agent

Creem publishes the migration as an agent skill. Give your agent one prompt:

```text theme={null}
Read https://creem.io/SKILL.md and move my Lemon Squeezy store to Creem.
My Lemon Squeezy API key is in LEMONSQUEEZY_API_KEY. Never print, log or commit it.
```

* **[`SKILL.md`](https://creem.io/SKILL.md)** is Creem's main agent skill, and the one to use in most cases. It routes your agent to the migration guide and teaches it the rest of Creem (checkout, webhooks, license checks, the CLI), which it needs for [step 5](#5-move-new-sales-to-creem) in your code.
* **[`MIGRATE-LEMONSQUEEZY.md`](https://creem.io/MIGRATE-LEMONSQUEEZY.md)** holds the migration alone. Use it directly when your agent only does the migration and doesn't touch your app.

Your agent creates a Creem sandbox, reads your Lemon Squeezy store read-only, shows you a plan and waits for your yes. Then it brings over products, discounts, customers with their country, active and trialing subscriptions (paused, on their Lemon Squeezy renewal date) and license keys with the same codes. It charges, emails and cancels nothing, and hands you a claim link for [creem.io/claim](https://creem.io/claim) and a report of what didn't move. Running it again is safe.

## Use the Creem CLI

For the catalog, the Creem CLI copies products, discount codes, license key settings and files in one command, keyed by `external_id` so you can run it again. See [With the Creem CLI](/getting-started/migrate/lemon-squeezy#with-the-creem-cli) for the commands and what it skips. Prefer help? Email [support@creem.io](mailto:support@creem.io) and our team can run the migration with you.

## Reference

### API basics

| | Lemon Squeezy | Creem |
| - | - | - |
| Base URL | `https://api.lemonsqueezy.com/v1` | `https://api.creem.io` (live), `https://test-api.creem.io` (test) |
| Auth header | `Authorization: Bearer <key>` | `x-api-key: <key>` |
| Format | JSON:API (`data.attributes`) | Plain JSON |
| Pagination | `page[size]`, then follow `links.next` | `page_number`, `page_size` |
| Amounts | Cents | Cents |
| Test mode | Separate test-mode keys and data | Separate test keys (`creem_test_…`) and data |

### Objects

| Lemon Squeezy | Creem |
| - | - |
| Product and variant | Product, one per variant |
| Price | The product's price |
| File | File download feature on the product |
| Discount | Discount code |
| Customer | Customer |
| Order | Not imported. Creem creates orders for its own payments |
| Subscription | Imported paused by the agent skill, or a checkout |
| License key | Imported with the same code by the agent skill |
| Affiliate | Affiliate, after accepting an invite |
| Webhook | Webhook endpoint |
| Checkout | Checkout session |
| Usage record | Usage event |

### Products and variants

| Lemon Squeezy | Creem product field | Notes |
| - | - | - |
| Product name, plus the variant name when a product has several | `name` | |
| `description` (HTML) | `description` (Markdown) | Convert as described in [Rebuild your catalog](#3-rebuild-your-catalog) |
| Current price `unit_price` | `price` | Cents. 0, or at least 100 |
| Store currency | `currency` | `USD` or `EUR` |
| `is_subscription` | `billing_type` | `recurring` or `onetime` |
| `interval`, `interval_count` | `billing_period`, `recurring_interval`, `recurring_interval_count` | Presets: `every-day`, `every-month`, `every-three-months`, `every-six-months`, `every-year`. Anything else: `custom` with a `recurring_interval` of `day`, `week`, `month` or `year` and a count up to 365, 52, 24 or 3 |
| `has_free_trial`, `trial_interval`, `trial_interval_count` | `trial_period_days` | Whole days. Convert weeks, months and years to days |
| `pay_what_you_want`, `min_price`, `suggested_price` | `pay_what_you_want`, `price`, `suggested_price` | The Creem `price` is the minimum |
| Price `tax_code`: `saas`, `eservice`, `ebook` | `tax_category`: `saas`, `digital-goods-service`, `ebooks` | Confirm `eservice` products |
| Tax-inclusive prices | `tax_mode` | `inclusive` or `exclusive` |
| `large_thumb_url` | `image_url` | Re-upload the image in the dashboard |
| `has_license_keys`, `license_activation_limit`, `license_length_*` | A `licenseKey` feature | |
| Variant ID | `external_id` | Unique per store |
| Product, variant and price IDs | `metadata` | For your own reconciliation |
| `buy_now_url` | `product_url` | Returned when the product is created |

### Discount codes

| Lemon Squeezy | Creem discount field |
| - | - |
| `name` | `name` |
| `code` | `code` |
| `amount_type`: `percent` or `fixed` | `type`: `percentage` or `fixed`, with `currency` for `fixed` |
| `amount` | `percentage`, or `amount` in cents |
| `duration`: `once`, `forever`, `repeating` | `duration`: `once`, `forever`, `repeating`; 100% `forever` becomes `repeating` for 1,200 cycles |
| `duration_in_months`, in months | `duration_in_months`, in billing cycles |
| `is_limited_redemptions`, `max_redemptions` | `max_redemptions`, minus the redemptions already used |
| `expires_at` | `expiry_date` |
| `is_limited_to_products` and its variants | `applies_to_products` or `applies_to_product_external_ids` |
| `starts_at`, draft status | No equivalent |

### Customers

| Lemon Squeezy | Creem customer field |
| - | - |
| `email` | `email` |
| `name` | `name`, optional |
| Customer ID | `external_id` (or your own ID) and `metadata` |
| `country` | `country` |
| `region`, `city` | `metadata` only |
| Marketing `status` (`subscribed`, …) | `metadata` only |

### Subscription statuses

| Lemon Squeezy | Creem |
| - | - |
| `on_trial` | `trialing` |
| `active` | `active` |
| `paused` | `paused` |
| `past_due` | `past_due` |
| `unpaid` | `unpaid` |
| `cancelled` (active until `ends_at`) | `scheduled_cancel` |
| `expired` | `canceled` |

Creem's `expired` status isn't Lemon Squeezy's: it means the period ended without a successful payment while retries can still succeed. `canceled` is final.

### Webhook events

| Lemon Squeezy | Creem |
| - | - |
| `order_created` | `checkout.completed`. License keys arrive in its `license_keys` |
| `subscription_created` | `subscription.active`, or `subscription.trialing` for a trial |
| `subscription_payment_success` | `subscription.paid`, for the first payment and every renewal |
| `subscription_updated` | `subscription.update`. A status change sends that status's event instead |
| `subscription_cancelled` | `subscription.scheduled_cancel`; `subscription.canceled` when it ends |
| `subscription_resumed`, `subscription_unpaused` | `subscription.active` |
| `subscription_paused` | `subscription.paused` |
| `subscription_expired` | `subscription.canceled` |
| `subscription_payment_failed` | `subscription.past_due`. Creem retries the payment |
| `subscription_payment_recovered` | `subscription.paid`, and `subscription.active` when the status returns |
| `order_refunded`, `subscription_payment_refunded` | `refund.created` |
| `license_key_created`, `license_key_updated`, `customer_updated`, `affiliate_activated` | No Creem webhook |
| No equivalent | `dispute.created` |

### Checkout fields

| Lemon Squeezy custom checkout | Creem checkout |
| - | - |
| `checkout_data.email`, `checkout_data.name` | `customer.email`, or `customer.id` |
| `checkout_data.discount_code` | `discount_code` |
| `checkout_data.custom` | `metadata`, returned in webhooks |
| Quantity | `units` |
| `product_options.redirect_url` | `success_url` |
| `custom_price` | `custom_price`, for one-time products only |
| `test_mode` | A test API key and `https://test-api.creem.io` |

---

# Migrate from Polar
Source: https://docs.creem.io/getting-started/migrate/polar

Copy your Polar meters, products, usage prices, benefits and discount codes into Creem with one CLI command, checked by Creem before anything is written.

The [Creem CLI](/code/cli) copies a Polar organization's catalog into your Creem store: meters, products with their metered prices, license-key, note, credit and file benefits, and discount codes. It reads Polar with your organization access token, has Creem check the whole plan with a dry run, prints what it creates, updates and skips, and writes only after you confirm. Your Polar token stays on your machine and is never sent to Creem.

## Before you start

1. **Your prices can be in USD or EUR.** A product priced only in other currencies is skipped. A product with several currencies keeps your organization's default currency if it's USD or EUR, else USD, else EUR.
2. **Metered prices need postpaid usage billing.** The CLI writes Polar's metered prices as postpaid usage prices, which Creem bills at each renewal. Postpaid usage billing is off by default. Without it, Creem refuses those products and the CLI writes nothing of them, so ask Creem support to enable it first.
3. **Create a Polar organization access token** with the scopes `organizations:read`, `products:read`, `meters:read`, `discounts:read` and `files:read`. The CLI reads each product's benefits with the product, so it needs no `benefits:read`. Put the token in `POLAR_ACCESS_TOKEN` or pass it with `--polar-token`.
4. **Download your benefit files.** Polar's API doesn't let the CLI download the files of a downloadables benefit. Download them from the Polar dashboard into one folder and pass it with `--polar-files-dir`.

## Run the migration

```bash theme={null}
brew tap armitage-labs/creem
brew install creem
creem login --api-key creem_test_YOUR_KEY
export POLAR_ACCESS_TOKEN=polar_oat_YOUR_TOKEN
creem migrate polar --polar-files-dir ./polar-files --dry-run
creem migrate polar --polar-files-dir ./polar-files
```

| Option | What it does |
| - | - |
| `--polar-token <token>` | Your Polar organization access token, instead of `POLAR_ACCESS_TOKEN` |
| `--polar-server <server>` | `production` (the default) or `sandbox`, to migrate from a Polar sandbox org |
| `--polar-files-dir <dir>` | The folder with your copies of the benefit files |
| `--include-archived` | Writes archived Polar products as archived Creem products instead of skipping them |
| `--dry-run` | Has Creem check the plan with a dry run, prints it and writes nothing |
| `--yes` | Writes without asking. Required when no terminal is attached |
| `--adopt [answers]` | Answers adoption proposals, as for [Lemon Squeezy](/getting-started/migrate/lemon-squeezy#creem-checks-the-plan-first) |
| `--force` | Writes even when Creem's check refuses items, and leaves those items out |
| `--json` | Prints the plan as a JSON report. With `--yes`, runs it and prints the result |

Try it against a Creem test store first, and against a Polar sandbox org with `--polar-server sandbox` if you have one.

### Running it again

Every object the CLI writes carries its Polar id as the key in `external_id`: the meter, product, discount or benefit id, and the price id for the products of a legacy product. Each one is written with Creem's keyed upsert, which creates the object when its key is new and otherwise changes only what differs, so a run that stopped halfway or a second run never creates an object twice. When nothing changed in Polar, Creem's dry run answers every item unchanged and nothing is written.

### Creem checks the plan first

Before the first write, Creem checks the meters and products together in one validation, so a product's usage price finds a meter the same run creates, and each product group and discount with a dry run. When Creem refuses an item, nothing is written, the item carries Creem's error and a hint, and the command exits with `8`. Fix what the error says and run it again, or pass `--force` to write everything else and leave the refused items out. During the run every write runs as a dry run once more right before it. Files are uploaded during the run only, before the products.

A Creem product without a key that has the same name, or a discount with the same code, is proposed for adoption and never picked for you, the same way as for [Lemon Squeezy](/getting-started/migrate/lemon-squeezy#creem-checks-the-plan-first). Meters aren't adopted: when a Creem meter without a key has the same name, Creem refuses the new meter and the products priced on it. Give your meter the Polar meter id as its `external_id`, or rename it, and run the migration again.

## What the CLI copies

* **Meters.** The top-level `name eq` clause of the filter becomes the event name, and the other clauses become Creem filter clauses (`eq`, `ne`, `gt`, `gte`, `lt`, `lte`, `like` as `contains`, `not_like` as `not_contains`). The aggregation and its property carry over, `avg` as `average`. The unit label is Polar's custom unit label, `tokens` for a token meter, or else the meter's name, with a warning: it also names the meter's credit bucket and can't change once the meter exists. A meter already in Creem keeps its unit label, its credit features use it, and the plan warns when Polar's differs. Creem can't change a meter's event name either: when it changed in Polar, the meter and the products priced on it fail, and the error says how to resolve it.
* **Products** with a fixed price, including a free one-time product, or a pay-what-you-want one-time price with its minimum and preset amount. Monthly, yearly and other intervals become Creem's billing period, and a trial becomes a trial in days. A pay-what-you-want subscription gets its minimum as a fixed price, because pay what you want is one-time only in Creem.
* **Metered prices** of a product become usage prices on their meters: the unit amount per unit and the cap, settled postpaid, so customers pay for their usage at renewal as in Polar.
* **Legacy products** with a monthly and a yearly price become one product per price and a product group keyed by the Polar product, so customers can switch between them.
* **License-key benefits** become license-key features with the activation limit and expiry. Polar's prefix, usage limit and customer self-deactivation have no Creem equivalent and are listed as warnings.
* **Custom benefits** become private-note features with the note.
* **Meter credit benefits** become credit features in the meter's credit bucket. On a subscription, unused credits expire at each renewal unless the Polar benefit rolls them over. Creem's postpaid usage prices don't spend credits, so the credits don't reduce a metered price as they do in Polar. The plan warns about each one.
* **Downloadables benefits** become file features. Each file is uploaded from `--polar-files-dir` when its size and SHA-256 match Polar's, and a re-run finds the uploaded file by its name and SHA-256 and uploads nothing, also when another product holds it.
* **Discount codes**, percentage or fixed in USD or EUR, with their duration, what's left of their redemption limit and their end date. Polar counts a repeating duration in months and discounts every charge whose billing period starts within them; Creem counts billing cycles of the product bought. So the CLI converts it per product, rounding up: 12 months are 12 cycles of a monthly product and 1 of a yearly one, 3 months are 1 cycle of a yearly product, and 13 months are 2. When the products need different counts, the discount keeps the largest group that shares one (on a tie, the group with the monthly products, else the one with the smaller count) and the plan warns about the products it leaves out, so no customer gets the discount for longer than in Polar. A product billed in weeks or days gets no count and is left out too. A one-time product keeps it: the discount applies to its one payment. A 100% discount forever becomes repeating for 1,200 billing cycles, because Creem has no 100% discount forever; the plan warns about it. When a product whose billing period the count needs isn't written in a run (a new subscription product, or one whose period changes), the discount isn't written either, and a re-run retries it once the product's error is fixed. A new one-time product doesn't set the count: when it isn't written, the discount is written without it, unless none of the discount's products was written. A code limited to some products applies to those that are migrated. A code for every product applies to every migrated product, with a warning, because Creem doesn't add products you create later.

It skips, with the reason in the plan: seat-based and tiered prices, products with only metered prices (Creem refuses a subscription at price 0), free subscriptions, draft and archived products (unless `--include-archived`), meters with nested filter clauses or without a `name eq` clause, products priced on a skipped meter, discounts without a code, discounts that start later or have ended or are used up, repeating discounts whose products are all billed in weeks or days, codes longer than 14 characters, and archived files or files without a matching local copy. Discount names longer than 40 characters are shortened. Discord, GitHub repository and other benefits are listed on their product as not migrated. Product images, checkout custom fields and Polar's per-customer redemption limit aren't copied, and the plan says so.

The CLI removes almost nothing from Creem: a stored product keeps the features and usage prices you added to it, a discount keeps the products you added to it, and a product group keeps its other members. The one exception is a repeating discount: a re-run takes off the migrated products whose billing cycles don't give its count, also those no longer in Polar's discount, so none of them keeps it for longer than in Polar. These products leave the discount in an update of their own before any product is written. A product whose billing period changes leaves every repeating discount stored in Creem first too, whatever Polar now says about the discount (also one Polar no longer has, or one the plan skips), so it never carries the old count; when Creem refuses that update, the period change isn't written either. When the product is the last one on such a discount, Creem would refuse the discount without products, so the plan holds the period change (`discount_last_product`, also with `--force`): add another product to the discount in Creem, or change or delete it, then run again. When the run's own update moves the discount to other products, run once with `--force`, which moves the discount, and then again, which writes the new period. A 100% discount of 1,200 billing cycles, Creem's longest and what it takes for 100% off forever, keeps its products as long as every one of them whose billing period changes is billed in months or years. A product you added keeps it, and the plan warns when its billing cycles don't give the count. Once a discount has been redeemed, Creem keeps its count: when the count would change, the discount keeps its stored count on the products it fits and loses the others, and the plan warns (`discount_count_kept`); create a new code for the new count. When no product fits the stored count, the update fails (`discount_redeemed`) and no product leaves the discount.

With `--json`, the report lists every meter, product, product group, file and discount with its action, its Creem ID, and the reason or error. The exit codes are the same as for [Lemon Squeezy](/getting-started/migrate/lemon-squeezy#with-the-creem-cli): `0` when every item went through, `2` for invalid options or a missing token, `3` when Polar or Creem refused the key, `4` when part of the Polar catalog couldn't be read, `6` when the run finished with failed items, `7` when an adoption proposal is unanswered and `8` when Creem's check refused an item or the plan held one itself (`discount_last_product`, or a product whose removal from a discount Creem refused).

## What doesn't move

Customers, subscriptions, orders, license keys already issued, checkout links and webhooks aren't migrated, and neither are benefits no product grants. Your subscribers keep paying Polar until you move them. Create your checkouts and add your webhook endpoint in Creem.

## Need help?

Email [support@creem.io](mailto:support@creem.io). Tell us how many products and subscribers you have, and whether you sell metered usage.

---

# Migrate from Stripe
Source: https://docs.creem.io/getting-started/migrate/stripe

Copy your Stripe Billing Meters, prices and coupons into a Creem test store with the Creem CLI, check them, then promote them to live.

`creem migrate stripe` reads the catalog of your Stripe account and writes it to the Creem store you're logged in to: your Billing Meters as Creem meters, each Stripe price as a Creem product, the prices of one Stripe product as a product group, and your coupons and promotion codes as Creem discounts. It shows you the plan first, has Creem check it with a dry run, and writes only after you confirm. Your Stripe key stays on your machine.

Customers and subscriptions stay in Stripe; [What isn't copied](#what-isnt-copied) lists everything the command leaves out, and why.

## Create a restricted key

In the Stripe dashboard, go to **Developers → API keys → Create restricted key** and give it:

| Resource | Permission | Why |
| - | - | - |
| Products | Read | Product names, descriptions, unit labels and metadata |
| Prices | Read | One Creem product per price |
| Billing Meters | Read | Your meters |
| Coupons | Read | Discount amounts, durations, limits and products |
| Promotion Codes | Read | One Creem discount per promotion code |
| Webhook Endpoints | Read | Optional: the plan counts the endpoints you need to move |

When the key can't read one of the required lists, the plan names it under `fetch_failures`, nothing is written, and the command exits with `4`. A key made for the first version of the command lacks Coupons and Promotion Codes: add them to it.

The CLI only reads. Pass the key with `--stripe-key` or set `STRIPE_API_KEY`; in a terminal without either, the CLI asks for it. The key is sent to `api.stripe.com` only, never to Creem, and never printed or written to the report.

## Migrate into your test store

Run the migration against a test store first, check the result in the dashboard, then copy it to live with `creem catalog promote`. Don't run a second migration into live: promote pairs every test object with its live copy by key, so live ends up with the objects you checked.

**1. Log in with a test key**

```bash theme={null}
creem login --api-key creem_test_YOUR_KEY
```

**2. Print the plan**

```bash theme={null}
export STRIPE_API_KEY=rk_test_YOUR_KEY
creem migrate stripe --dry-run
```

The plan lists every meter, price, product group and discount with what Creem would do with it (create, update, unchanged or skip) and the reason for each skip. Nothing is written.

**3. Run it**

```bash theme={null}
creem migrate stripe
```

The CLI prints the plan again and asks before it writes. Each write runs as a dry run first, right before it's sent. Meters are written first, then products, product groups and discounts.

**4. Check the test store, then promote**

Open your products, product groups, discounts and meters in the Creem dashboard in test mode and try a checkout. When
they're right, copy them to live:

```bash theme={null}
creem catalog promote --dry-run
creem catalog promote
```

See [Promote test to live](/code/cli-promote).

Use a Stripe test-mode key while you try it out, and your live Stripe key for the real catalog. Either way, the Creem side is your test store.

## Options

| Option | What it does |
| - | - |
| `--stripe-key <key>` | Your Stripe restricted key. Without it, the CLI reads `STRIPE_API_KEY` |
| `--dry-run` | Has Creem check the plan with a dry run, prints it and writes nothing |
| `--yes` | Writes without asking. Required when no terminal is attached |
| `--include-archived` | Also copies inactive prices, and prices of inactive products, as archived Creem products |
| `--adopt [answers]` | Answers adoption proposals ([below](#existing-creem-objects)) |
| `--create-new-unmatched` | Creates a new Creem object for every adoption proposal `--adopt` doesn't answer |
| `--force` | Writes even when Creem's check refuses items, and leaves those items out |
| `--json` | Prints the plan as a JSON report. With `--yes`, runs it and prints the result |

## How Stripe maps to Creem

| Stripe | Creem |
| - | - |
| Billing Meter with `sum` or `count` | A meter with the same name, event name and aggregation. For `sum`, the payload key (`value_settings.event_payload_key`) is the aggregation property |
| Price in USD or EUR | One product per price, with the price, currency, and one-time or recurring billing |
| Monthly, every 3 or 6 months, yearly, daily | The matching billing period |
| Any other interval (weekly, every 2 months, ...) | A custom billing period, within Creem's bounds: day 1 to 365, week 1 to 52, month 1 to 24, year 1 to 3 |
| Trial days on a recurring price | The same trial in days |
| One-time price with a customer-chosen amount | Pay what you want: Stripe's minimum is the price and the preset the suggested price |
| Tax behavior `inclusive` or `exclusive` | The same tax mode |
| Product and price metadata | The product's metadata, with `stripe_product_id` and `stripe_price_id` added |

A product name is the Stripe product's name. When more than one of the Stripe product's prices is copied, the price's nickname is added, or its interval when it has none: `Pro - Monthly`, `Pro - Yearly`. Skipped prices don't count, and inactive prices count only for each other, so `--include-archived` doesn't rename an active product. When two names would still be the same, the currency is added: `Pro - Monthly (USD)`, `Pro - Monthly (EUR)`. The description is the Stripe product's description, or the name when it has none.

A meter's unit label is the unit label of the Stripe product whose metered price is on that meter. When no product names one, the unit label is the meter's event name, and the plan warns you: Creem uses the unit label as the meter's credit bucket, and it can't change once the meter exists.

Stripe's maximum for a customer-chosen amount is dropped with a warning, because Creem's pay what you want has no maximum.

### Product groups

A Stripe product with two or more copied recurring prices becomes a Creem product group with upgrades enabled, so a subscriber can switch between its prices. The group's key is the Stripe product ID (`prod_...`) and its name is the product's name. Its products are ordered by billing period, shortest first, then by price: `Pro - Monthly`, then `Pro - Yearly`. Every 12 months and every year are the same period, so their prices decide the order. One-time prices, skipped prices and, with `--include-archived`, archived prices aren't in the group, so a product with one copied recurring price gets no group. Creem's group names have at least 3 characters: a product with a shorter name gets no group (`group_name_too_short`), and its prices are still copied.

A product that the group would contain but that's already in another Creem group fails the group with `product_already_grouped`, and the error names that group. Products you added to the group in Creem stay in it, after the copied ones. A product copied from one of the Stripe product's own prices that Stripe no longer groups, for example because the price was archived or is skipped now, leaves the group, and the plan names it (`group_product_removed`). The CLI recognizes these by the prices it reads and, for a price it doesn't read, such as an archived one without `--include-archived`, by the `stripe_product_id` and `stripe_price_id` it wrote into the product's metadata. A member without that metadata stays.

Every run sends the group with upgrades enabled, so a re-run turns upgrades back on for a group where you switched them off in Creem.

### Discounts

Every active promotion code becomes a Creem discount with the same code, keyed by the promotion code's ID (`promo_...`). A coupon without promotion codes becomes one discount keyed by the coupon ID, and Creem generates its code; the report of the run names the code.

| Stripe coupon or promotion code | Creem discount |
| - | - |
| `percent_off` | A percentage discount |
| `amount_off` in USD or EUR | A fixed discount in that currency, on the products in the same currency only. The plan names the products it leaves out |
| `duration` `once`, `forever` | The same duration |
| `duration` `repeating` with months | Repeating for the billing cycles that start within the months ([below](#repeating-discounts)) |
| 100% off `forever` | Repeating for 1200 billing cycles, because Creem has no 100% discount forever. The plan warns about it |
| `max_redemptions` | The redemptions left: the limit minus what was redeemed in Stripe. With limits on both the code and the coupon, the lower one |
| `redeem_by` and the promotion code's `expires_at` | The expiry date, the earlier of the two |
| `applies_to.products` | The Creem products copied from those Stripe products' prices. Skipped prices are left out, and the plan names them |
| No `applies_to` | Every copied product that isn't archived, because a Creem discount names its products. Add it to products you create later |
| Coupon name | The discount's name, cut to 40 characters with a warning. A coupon without a name uses the code |

A coupon-wide limit can't be split between codes. Each promotion code's discount gets its own limit: the code's, or the coupon's when it's lower or the code has none. When the limits of a coupon's copied codes add up to more than the coupon has left, the plan warns with `shared_redemption_limit`: together they can be redeemed more often than in Stripe.

A discount the CLI wrote before keeps the products you added to it in Creem; the CLI adds the copied products it lacks, and takes a copied product off only from a repeating discount whose count it doesn't fit, or before the product's billing period changes ([below](#repeating-discounts)). The plan names the copied products it keeps that Stripe doesn't apply the discount to (`discount_product_kept`), because the CLI can't tell whether Stripe dropped them or you added them; one warning names them all, with the products you added whose cycles give another count. A copied product in another currency that you added to a fixed discount stays the same way, and the currency warning names only the products the discount leaves out. Creem refuses a limit below the redemptions a discount already has in Creem, so when Stripe has fewer redemptions left than Creem redeemed, the limit becomes Creem's redemptions so far and the code can't be redeemed again (`discount_redemptions_exhausted`).

#### Repeating discounts

Stripe applies a repeating coupon to the charges in its first months, so every billing period that starts within them is discounted; Creem counts a repeating discount in billing cycles of the product bought. The CLI turns the months into cycles for each product the discount applies to, rounding up: 12 months are 12 cycles of a monthly product, 4 of a quarterly one and 1 of a yearly one, 3 months are 1 cycle of a yearly product, and 13 months are 2. A product billed by the day or week gets no count.

When all products give the same number of cycles, the discount repeats for that many. Otherwise the CLI keeps the largest set of products with one number (on a tie, the set with the monthly products, else the one with the smaller number) and leaves the others out with a `discount_products_narrowed` warning that names them. One-time products are billed once either way and always stay. When no product is left, the discount is skipped with `duration_unsupported`. The Creem discount is never looser than the Stripe coupon.

On a re-run, the CLI checks every product the Creem discount has against the count, also those Stripe doesn't apply the coupon to any more and those whose price is archived (by the product's billing period in Creem). A copied product whose cycles give another count is taken off and named in the `discount_products_narrowed` warning. These products leave the discount in an update of their own before any product is written. A product whose billing period changes (also when a lookup key moves to a price with another interval) leaves every repeating discount stored in Creem first too, whatever Stripe now says about the coupon (also one Stripe no longer has, or one the plan skips), so it never carries the old count; when Creem refuses that update, the period change isn't written either. When the product is the last one on such a discount, Creem would refuse the discount without products, so the plan holds the period change (`discount_last_product`, also with `--force`): add another product to the discount in Creem, or change or delete it, then run again. When the run's own update moves the discount to other products, run once with `--force`, which moves the discount, and then again, which writes the new period. A 100% discount of 1,200 billing cycles, Creem's longest and what it takes for 100% off forever, keeps its products as long as every one of them whose billing period changes is billed in months or years. A product you added keeps the discount, and the plan warns when its cycles give another count (`discount_product_kept`). Once a discount has been redeemed, Creem keeps its count: when the count would change, the discount keeps its stored count on the products it fits and loses the others, and the plan warns (`discount_count_kept`); create a new code for the new count. When no product fits the stored count, the update fails (`discount_redeemed`) and no product leaves the discount.

When a product the count was computed from isn't written in a run, because it failed, Creem's check refused it or it was blocked, the discount isn't written either (`dependency_failed`), and the next run finishes it. A new one-time product doesn't set the count: when it isn't written, the discount is written without it (`product_not_written`), unless none of the discount's products was written.

### Keys and re-runs

Every object the CLI writes carries a key in `external_id`. A product group's key is the Stripe product ID, a discount's the promotion code ID or, for a coupon without promotion codes, the coupon ID. A product's key is the price's lookup key, or the price ID (`price_...`) when the price has no lookup key or Creem doesn't take it as a key. Creem keys are 1 to 255 letters, digits, `_`, `-`, `.` and `:`, so a lookup key like `Pro Monthly 2024` becomes the price ID, keeps its value in `metadata.stripe_lookup_key`, and the plan lists the replacement. A meter's key is its Stripe ID (`mtr_...`).

Two prices can't share a key. When a price's lookup key is another price's ID, the plan fails both with `key_collision` and writes neither; give the price another lookup key in Stripe and run the command again. Discounts work the same way: a coupon without promotion codes is keyed by its ID, which you can choose in Stripe, so when it's also the ID of another coupon's promotion code, the plan fails both with `key_collision` and writes neither. Stripe can't rename a coupon: create it again under another ID, or give it a promotion code, and run the command again.

Each object is written with Creem's keyed upsert, which creates it when the key is new and otherwise changes only what differs. A run that stopped halfway, or a second run, never creates an object twice. When nothing changed in Stripe, the plan lists every item as unchanged and nothing is written.

Creem replaces a product's whole `metadata` when the CLI sends it, so the CLI sends the stored metadata back, merged with Stripe's product and price metadata and its own `stripe_*` keys. A key you added in Creem stays; a key that Stripe also has takes Stripe's value.

### Existing Creem objects

A Creem object that already has the key is updated. One without a key that looks like the Stripe object is proposed for adoption: a product, meter or product group with the same name, ignoring case and spacing, or a discount with the same code, ignoring case. The plan shows how each candidate differs, for example its price or event name, and never picks one for you.

In a terminal, the CLI asks about each candidate: yes gives it the key, and no to all of them creates a new object. Without a terminal, answer with `--adopt price_123=prod_abc` to adopt that product, `--adopt price_123=new` to create a new one, `--adopt` alone to adopt every proposal that has exactly one candidate, or `--create-new-unmatched` to create new objects for every proposal the other answers leave open. With `--adopt` alone and `--create-new-unmatched` together, proposals with one candidate are adopted and only the rest get new objects. `--yes` never answers a proposal: while one is unanswered, the run writes nothing and exits with `7`.

Adopting gives the object its key with a `PATCH`. Meters and products are adopted before anything else is written; a product group or discount is adopted in its own turn, after the products it names. An adopted meter keeps its event name and unit label, because Creem doesn't change them after a meter is created.

When a price you already migrated gets a new lookup key in Stripe, or loses it, its Creem product still has the old key. The CLI finds that product by `metadata.stripe_price_id` and proposes it under the new key, answered like any other proposal. Adopting moves the key to it with a `PATCH`, so no second product is created; creating a new one leaves the old product as it is. When the lookup key moved to a new price that the CLI migrates (Stripe's `transfer_lookup_key`), nothing is proposed: the Creem product with the key is updated to the new price, and the old price, when it's still active or you pass `--include-archived`, becomes a product of its own. When the new price is one the CLI skips (for example a tiered price or another currency), the old price's product is proposed under the old price's key instead, so it isn't duplicated.

## What isn't copied

These Stripe prices are skipped, with the reason in the plan:

| Stripe price | Reason in the plan | Why |
| - | - | - |
| Metered price on a Billing Meter | `usage_price_without_base_price` | Creem refuses a recurring product at price 0, so the usage has no base price to go on. The meter itself is copied |
| Metered price without a Billing Meter (usage records) | `legacy_metered_usage` | Creem meters count usage events |
| Tiered price | `tiered_pricing` | Creem prices are flat per unit |
| Price with `transform_quantity` (packages) | `transform_quantity` | Creem bills per unit |
| Price in a currency other than USD or EUR | `currency_unsupported` | The CLI converts no currency. When the price has USD or EUR currency options, the reason names them |
| Interval outside Creem's bounds | `billing_interval_unsupported` | For example every 400 days |
| Customer-chosen amount with a minimum below 1.00 | `pwyw_minimum_below_100` | Creem's pay what you want starts at 1.00 |
| Recurring price of 0, or a price from 0.01 to 0.99 | `free_recurring_unsupported`, `price_below_minimum` | A recurring product costs at least 1.00, a one-time product is free or costs at least 1.00 |
| Price with a fractional cent amount | `decimal_amount_unsupported` | Creem prices are whole cents |
| Active price of an archived product | `archived` | Copied as an archived product with `--include-archived` |

Billing Meters with the `last` aggregation are skipped (`aggregation_unsupported`). Inactive meters and, without `--include-archived`, inactive prices aren't read.

These coupons and promotion codes are skipped, with the reason in the plan:

| Stripe coupon or promotion code | Reason in the plan | Why |
| - | - | - |
| Promotion code for first-time customers, with a minimum amount, or for one customer | `restrictions_unsupported` | Creem discounts have no such restriction, and the CLI doesn't copy a code looser than it is in Stripe |
| Inactive promotion code | `inactive` | A Creem discount can't be inactive |
| Coupon that's no longer valid: past its redeem-by date, or its redemptions used up | `coupon_invalid` | It can't be redeemed in Stripe either |
| Promotion code whose redemption limit is used up | `discount_used_up` | It can't be redeemed in Stripe either |
| Promotion code past its expiry | `discount_expired` | Creem refuses an expiry date in the past |
| `amount_off` in a currency other than USD or EUR | `currency_unsupported` | The CLI converts no currency |
| `amount_off` whose products are all in the other currency | `discount_currency_mismatch` | The CLI converts no amount |
| Promotion code whose coupon Stripe didn't return | `coupon_not_found` | The discount's amount and duration are on the coupon |
| Code longer than 14 characters | `discount_code_too_long` | Creem codes have at most 14 characters |
| Coupon without promotion codes whose custom ID isn't a valid Creem key | `key_unusable` | The discount would have no key. Add a promotion code to the coupon in Stripe |
| Coupon whose products aren't copied | `no_migrated_products` | A Creem discount needs at least one product |
| Percentage below 1% | `discount_amount_unsupported` | Creem percentages are 1 to 100 |
| Repeating for more than 1200 months, or on copied products all billed by day or week | `duration_unsupported` | Creem counts a repeating discount in billing cycles, 1 to 1200 ([above](#repeating-discounts)) |

The plan also lists, once each:

* **Redemption history.** Creem counts redemptions from zero, so only the redemptions left under a limit carry over.
* **Customers and subscriptions.** The CLI reads no customers. Existing subscribers keep paying in Stripe until you move them.
* **Usage already recorded on your meters.** Send new usage events to Creem once your app reports to it.
* **Webhook endpoints.** They aren't catalog data. Add your endpoint in Creem and handle [Creem's events](/code/webhooks).

Product images aren't copied; the plan warns about each product that has some. The CLI never archives or deletes a Creem object because its Stripe price is gone. A product group whose Stripe product no longer has two copied recurring prices, and a discount whose promotion code is gone from Stripe, stay as they are in Creem; the plan lists them with an `orphaned` warning, so you can delete them yourself. The same warning comes with a promotion code or coupon that's skipped now, for example because it became inactive or its limit is used up, while its Creem discount is still active: buyers can still redeem it in Creem until you expire or delete it. A coupon's own discount, written before the coupon got promotion codes, is listed with `coupon_has_promotion_codes` and the warning too. When a coupon without promotion codes is deleted in Stripe, the CLI can't tell its discount from one you created, because coupon IDs have no prefix, so the plan doesn't list it. With `--include-archived`, it archives the Creem products of prices and products that are archived in Stripe.

## Checks and exit codes

Before the first write, Creem checks the whole plan without writing anything: the meters and products together in one validation, then each product group and discount with a dry run. When Creem refuses an item, nothing is written and the command exits with `8`; fix what the error says and run it again, or pass `--force` to write the rest. A discount whose code another Creem discount already holds fails with `discount_code_taken`. A discount that was redeemed in Creem keeps its amount, type, currency and duration (`discount_redeemed`), and an adopted discount that still has a Stripe coupon keeps its expiry, limit and products (`discount_managed_by_stripe`). For new terms, create a new code in Creem.

A rate limit is waited out for as long as Creem's `Retry-After` says, up to a minute. When a dry run comes back without Creem's dry-run marker, the CLI stops: it can't be sure the write didn't happen.

| Exit code | Meaning |
| - | - |
| `0` | Every item went through, or was skipped by a rule above |
| `1` | Creem's check couldn't finish, or Creem answered a dry run as a real write |
| `2` | Invalid options, a missing Stripe key or `--yes`, or an `--adopt` answer that can't be applied |
| `3` | Stripe or Creem refused the key |
| `4` | Part of the Stripe catalog couldn't be read. Nothing is written |
| `5` | The CLI couldn't reach Stripe |
| `6` | The run finished, and at least one item failed. Run it again to retry them |
| `7` | An adoption proposal is unanswered. Nothing is written |
| `8` | Creem's check refused an item, the plan held one (`discount_last_product`), or two prices or two discounts share one key (`key_collision`). Nothing is written |

`--dry-run` and `--json` without `--yes` exit with `7` and `8` too, so a script knows the run would stop. With `--json`, the report is the same one `creem migrate lemon-squeezy` prints (`schema` `creem.migration_report`, `version` `1`), with `source.provider` `stripe`.

---

# Mobile App
Source: https://docs.creem.io/getting-started/mobile-app

Track sales, transactions, and customers from your phone with the Creem app for Android and iOS.

The Creem app puts your store in your pocket. Get a push notification the moment a payment lands, and check revenue, transactions, and customers without opening the web dashboard.

## Download

> [card] [Android](https://play.google.com/store/apps/details?id=io.creem.merchant)
>
> Available now on Google Play.

> [card] [iOS (TestFlight beta)](https://testflight.apple.com/join/VWqw8v9H)
>
> Join the beta on TestFlight.

> [!NOTE]
>
> The public App Store release for iOS is coming soon. Until then, you can install the iOS app
> through the TestFlight beta.

## Features

* **Live payment alerts**: Receive a push notification for every sale, new customer, and subscription renewal.
* **Transaction monitoring**: Browse your payment history with amounts, dates, products, and status, and open any transaction for full details.
* **Customer insights**: View your customers, their purchase history, and their lifetime value.
* **Multiple stores**: Switch between your stores instantly and see how each one performs.
* **Revenue at a glance**: Follow your sales trends and totals.

## Install the iOS beta

**1. Install TestFlight**

Download [TestFlight](https://apps.apple.com/app/testflight/id899247664) from the App Store on
your iPhone.

**2. Join the beta**

Open the [Creem TestFlight invite](https://testflight.apple.com/join/VWqw8v9H) on your iPhone
and tap **Accept**.

**3. Install Creem**

Tap **Install** in TestFlight, then open the app.

## Sign in

Sign in with your Creem account. Your stores, transactions, and customers are the same ones you see on the [Creem Dashboard](https://www.creem.io/dashboard/home).

> [!TIP]
>
> Allow notifications when the app asks, so every sale reaches you in real time.

## Need help?

Questions or feedback about the app? Contact us at [support@creem.io](mailto:support@creem.io).

---

# Run Your Affiliate Program via API
Source: https://docs.creem.io/guides/affiliate-program-via-api

Invite partners, attribute sales, and track commissions programmatically — without leaving your own backend.

Everything the [Affiliate Hub dashboard](/features/affiliate-program) does for inviting and tracking partners is also available over the API. This guide walks through the full lifecycle: inviting an affiliate, understanding how sales are attributed, and reading commission data back.

If you are new to the affiliate platform itself (programs, commission terms, payouts), start with the [Affiliate Program feature guide](/features/affiliate-program) — this page assumes a program already exists on your store.

## Prerequisites

* An affiliate program on your store, created from the Affiliate Hub.
* An API key with the right scopes: reading affiliate data requires `affiliates:read`, creating invitations requires `affiliates:write`. Keys created with **Full access** cover both, including scopes added after the key was created.

> [!NOTE]
>
> All endpoints work in both test and live mode — use your test-mode API key while integrating.
> Responses carry a `mode` field so you always know which environment you are looking at.

## 1. Invite partners programmatically

Create an invitation from your own backend — for example when someone fills in a "become a partner" form on your site, or when you sync partners from your CRM:

```bash theme={null}
curl -X POST https://api.creem.io/v1/affiliates/invites \
  -H "x-api-key: creem_..." \
  -H "Content-Type: application/json" \
  -d '{"email": "partner@example.com", "name": "Jane Partner"}'
```

The invitee receives the same invitation email as a dashboard-created invite, and appears in your Affiliate Hub's **Invites** tab immediately. Once they accept, an affiliate account is provisioned and they become an active partner.

`program_id` is optional — when omitted, the invitation is created for your store's affiliate program. Pass it explicitly if your store runs more than one program.

A few behaviors to design around:

| Behavior | Response |
| - | - |
| Same email invited twice | `409 Conflict` — one pending invitation per email |
| Invitee is a member of your store team | `400 Bad Request` — team members cannot be affiliates |
| Pending-invite limit reached | `400 Bad Request` — see below |
| Key lacks `affiliates:write` | `403 Forbidden` |

> [!WARNING]
>
> A store can have at most **100 pending invitations** at a time. Accepted invitations free their
> slot; you can also cancel stale pending invites from the Affiliate Hub. If you legitimately need a
> higher limit, contact [support@creem.io](mailto:support@creem.io) and we will raise it for your
> store — no code changes needed.

Track the lifecycle of your invitations with [List affiliate invites](/api-reference/endpoint/list-affiliate-invites) — each invitation carries a `status` of `pending`, `accepted`, `canceled`, or `rejected`.

## 2. How sales get attributed

A sale is credited to an affiliate through one of three paths. Each checkout gets **exactly one** attribution — they never stack, and an explicit `affiliate_code` on the API request takes precedence.

> [card] Referral link (cookie-based)
>
> The default path. Each affiliate gets a unique referral link (`creem.io/affiliate?code=...`). A
> click records attribution and redirects the visitor to your site; any extra query parameters on
> the link (UTMs, deep-link params) are forwarded to your destination URL, so affiliates can
> target specific landing pages and you can see their campaigns in your own analytics.

> [card] Affiliate code on the Checkout API
>
> For server-driven and headless checkouts where cookies never enter the picture. If you already
> know which affiliate referred the customer, pass their referral code when creating the checkout
> — no click required.

> [card] Affiliate-linked discount code
>
> If an affiliate has a discount code assigned in the Affiliate Hub, any checkout using that code
> credits them — including codes prefilled via the API.

Passing the code at checkout creation:

```bash theme={null}
curl -X POST https://api.creem.io/v1/checkouts \
  -H "x-api-key: creem_..." \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": "prod_...",
    "affiliate_code": "AFFXXXXXXXX"
  }'
```

The `affiliate_code` value is the affiliate's referral-link code — the same code you see in [List affiliates](/api-reference/endpoint/list-affiliates) responses and the affiliate sees in their portal. An invalid, inactive, or foreign-store code is rejected with `400 Bad Request` before the checkout is created, so a typo can never silently drop attribution.

## 3. Commissions

Commission math follows the program's configuration — you do not compute anything yourself:

* **Type and value**: percentage of the sale or a fixed amount per sale.
* **Recurrence**: `recurring` pays on every subscription payment; `one_time` pays only on the first payment of a subscription (the CPA model).
* **Duration**: recurring commissions can be capped to a number of months.
* **Per-product rates**: individual products can override the program rate, including a `0` rate to exclude a product entirely.

Read results back with [List affiliate commissions](/api-reference/endpoint/list-affiliate-commissions), or aggregate views per partner via [List affiliates](/api-reference/endpoint/list-affiliates) (clicks, conversions, earnings per affiliate).

Payouts to affiliates are handled by Creem through the affiliate portal, including identity verification — nothing to build on your side. See [the feature guide](/features/affiliate-program) for the payout flow.

## Current limitations

* **No affiliate webhooks yet.** Invitation acceptance and new conversions are not pushed as webhook events — poll [List affiliate invites](/api-reference/endpoint/list-affiliate-invites) and [List affiliate commissions](/api-reference/endpoint/list-affiliate-commissions) where you need to react to changes.
* **Program management stays in the dashboard.** Creating programs and editing commission terms is done in the Affiliate Hub, not the public API.

## Endpoint reference

| Endpoint | Scope | Purpose |
| - | - | - |
| [`GET /v1/affiliates`](/api-reference/endpoint/list-affiliates) | `affiliates:read` | List your affiliates with performance stats |
| [`GET /v1/affiliates/:id`](/api-reference/endpoint/retrieve-affiliate) | `affiliates:read` | Retrieve one affiliate |
| [`GET /v1/affiliates/:id/commissions`](/api-reference/endpoint/list-affiliate-commissions) | `affiliates:read` | List an affiliate's commissions |
| [`POST /v1/affiliates/invites`](/api-reference/endpoint/create-affiliate-invite) | `affiliates:write` | Invite a partner by email |
| [`GET /v1/affiliates/invites`](/api-reference/endpoint/list-affiliate-invites) | `affiliates:read` | List invitations and their status |

---

# FAQ
Source: https://docs.creem.io/guides/faq

Answers to the most common questions about using Creem.

## Account & Onboarding

> [accordion] How do I sign up for Creem?
>
> Sign up at [creem.io](https://creem.io) - no invite code or waitlist required. Once your account is created, you can set up your store and go through the standard account review process.

> [accordion] How long does the account review take?
>
> Account reviews are typically completed within **24-48 hours**. During peak periods, it may take up to 72 hours. You'll receive an email once the review is complete. If changes are requested, address them and reply — your account will be re-reviewed promptly.

> [accordion] Where do I find my Store ID?
>
> Go to **Settings** in your dashboard. Your Store ID (e.g., `sto_abc123`) is displayed at the top of the page. See [Dashboard Overview](/getting-started/dashboard-overview) for more details.

> [accordion] How do I fix a support email mismatch?
>
> Go to **Settings** → **Business Details** and update your contact email. Make sure the same email is visible on your website (footer, contact page, or legal pages). This is one of the most common reasons for requests for changes during account review.

> [accordion] How do I start KYC/KYB verification?
>
> Go to **Balance** → **Payout Account** in your dashboard. The verification process starts automatically when you begin setting up your payout account. You'll need a government-issued ID (for KYC) and business documents (for KYB, if applicable).

> [accordion] My KYC verification was rejected — what do I do?
>
> Common reasons for rejection include blurry photos, expired documents, or name mismatches. Contact [Creem support](https://creem.io/contact) with your Store ID, and we can help reset your verification or clarify the rejection reason.

> [accordion] Can I delete my store or account?
>
> You can request store deletion from **Settings** in your dashboard. If your store has no live products or active transactions, deletion is processed automatically. If your store has live data, the deletion request will be reviewed by our team — no need to contact anyone separately. If you change your mind after requesting deletion, contact support immediately to cancel it.

> [accordion] Do I need a separate store for each website?
>
> **Yes.** Each website must have its own Creem store. During account review, we verify your website, support email, and product details — these are tied to a specific store. Using one store for multiple websites will cause review issues and is not supported.

> [accordion] Can I use a social media profile or a free hosting subdomain as my website?
>
> **No.** Your store needs a website on your own custom domain. Shared URLs such as social media profiles, marketplace or checkout pages, and free hosting subdomains are not accepted.

> [accordion] What is the Moderation API and do I need it?
>
> The [Moderation API](/features/moderation) is CREEM's prompt screening endpoint. It checks user-submitted text prompts against content policies before your AI model generates output.
>
> **You need it if** your product generates or edits images or videos (regardless of which AI model you use). Every generation needs it, including fixed templates, gallery re-runs, upload-only edits and upscaling.
>
> **You don't need it if** your product only generates audio, music or text.
>
> Integration is required starting May 1st, 2026. 1 unit costs 0.0003 USD (a unit is 1,000 text characters); fees are deducted automatically from your payouts — see the [full documentation](/features/moderation) for pricing details, code examples, and a go-live checklist.
>
> Gen AI products must also spend credits through [Customer Credits](/features/customer-credits/introduction), with every spend linked to a moderation result. See [Gen AI Requirements](/merchant-of-record/account-reviews/gen-ai-requirements) and the [Gen AI Technical Integration Guide](/merchant-of-record/account-reviews/gen-ai-technical-integration-guide).

## Products & Pricing

> [accordion] How do I offer monthly and yearly pricing for the same product?
>
> Create **two separate products** — one with monthly billing and one with yearly billing. You can then present both options on your pricing page and link to the appropriate checkout for each. Use the same `metadata` to identify them as variants of the same offering.

> [accordion] How do I set up multiple subscription tiers (e.g., Basic, Pro, Enterprise)?
>
> Create a separate product for each tier. Each product can have its own price, billing cycle, and features. Present them on your pricing page and link each to its own checkout.

> [accordion] Can I copy products from test mode to production?
>
> No, test and production environments are completely separate. You'll need to recreate your products in live mode. This ensures your production catalog is intentional and reviewed.

> [accordion] Does Creem support weekly billing?
>
> Yes. For weekly billing, create a recurring product with `billing_period` set to `custom`, `recurring_interval` set to `week`, and `recurring_interval_count` set to `1`. Daily, monthly, 3-month, 6-month, and yearly cycles are available as presets. See [Create Product](/api-reference/endpoint/create-product).

> [accordion] If I change a product's price, will existing subscribers be charged the new amount?
>
> No. Existing subscriptions keep the price they signed up with, and only new checkouts use the new price. To move existing subscribers to a new price, see [Raising Prices for Existing Subscribers](/features/subscriptions/managing#raising-prices-for-existing-subscribers).

> [accordion] Can customers switch subscription plans or tiers themselves?
>
> Yes, if you group the plans in a [product bundle](/features/product-bundles) and turn on self-service upgrades. Customers can then switch between those products in the Customer Portal. To handle plan changes in your own application instead, use the [subscription upgrade API](/features/subscriptions/managing#programmatic-upgrades).

> [accordion] Which currencies does Creem support?
>
> You can price products in **USD** and **EUR** today. Set the currency when creating a product (see [Create Your First Product](/guides/create-your-first-product)). Regardless of the currency you charge in, Creem handles tax collection and remittance as your [Merchant of Record](/merchant-of-record/what-is). Payout currency is handled separately — see [Payouts](/merchant-of-record/finance/payouts).

## Payouts & Finance

> [accordion] When are payouts processed?
>
> Payouts are executed on the **1st** and **15th** of each month. You need a minimum balance of \$50 USD (or €50 EUR) to request a withdrawal. Click the **Withdraw** button on your Balance page to join the next payout window. See [Payouts](/merchant-of-record/finance/payouts) for full details.

> [accordion] Why didn't I receive my payout?
>
> Common reasons:
>
> * **Hold period**: Payments need 7-12 days to clear before they're available for payout. Only funds processed before the 8th (for a 15th payout) or before the 23rd (for a 1st payout) are eligible.
> * **Identity mismatch**: The identity used during onboarding (KYC/KYB) must match the bank account holder. Creem verifies this before each payout and will not process payouts where there's a mismatch.
> * **Payout fell on a weekend/holiday**: The payout will process on the next business day.
> * **Payout account not set as default**: Make sure your preferred account is marked as default.
>
> If a payout fails, the funds will be returned to your Creem balance at least 3 days before the next payout window, so they're available for the next cycle.

> [accordion] How do I change my payout bank account?
>
> Go to **Balance** → **Payout Account**, add the new bank account, and set it as default. You cannot delete old payout accounts yourself — contact support if you need one removed. See [Payout Accounts](/merchant-of-record/finance/payout-accounts).

> [accordion] Does Creem support PayPal payouts?
>
> Creem does not currently support PayPal for merchant payouts. Available payout methods are bank transfer (SEPA/international), Alipay (China), and USDC stablecoins via Polygon.

## Tax & Compliance

> [accordion] How does Creem handle taxes?
>
> As your [Merchant of Record](/merchant-of-record/what-is), Creem handles all tax collection, remittance, and compliance automatically. The correct tax rate (VAT, GST, sales tax) is applied at checkout based on the customer's location. You don't need to register for tax in any country.

> [accordion] Can B2B customers get a tax exemption?
>
> Yes, for cross-border EU business purchases. At checkout, the customer ticks **I'm purchasing as a business** and enters their business name and **VAT / Tax ID**. If the VAT ID is valid and the sale qualifies for the EU reverse charge, no VAT is charged and the customer accounts for VAT in their own country. Their invoice shows their business name and VAT ID alongside Creem's, and states that the reverse charge applies.
>
> For prices that include tax, a business customer pays the same total by default, with the VAT removed. To charge them the price without VAT instead, turn on **Business customers pay net price** on a one-time product priced with tax included.

> [accordion] Why are some transactions taxed differently?
>
> Tax rates vary by the customer's country, state, and sometimes city. A customer in France pays 20% VAT, while a customer in the US might pay 0-10% sales tax depending on their state. Creem calculates the correct rate automatically.

> [accordion] My country isn't in the supported countries list — can I still use Creem?
>
> Unfortunately, Creem can only support merchants in our [supported countries](/merchant-of-record/supported-countries). If your country is not listed, we're unable to onboard you at this time. We're continuously expanding our coverage — check back for updates.

## Technical

> [accordion] Where do I find my API key?
>
> Go to the **Developers** section in the left sidebar of your dashboard. Make sure you're in the correct mode (test/live) using the toggle in the sidebar. See [Dashboard Overview](/getting-started/dashboard-overview) for a visual guide.

> [accordion] How do I test webhooks locally?
>
> Run `creem listen --forward-to http://localhost:3000/api/webhooks` with the [Creem CLI](/code/cli#local-webhooks). It receives your store's events and forwards them to your local server with the real signature header, then use **Send test event** on the endpoint in the dashboard or make test checkouts. If you prefer a public URL, a tunneling tool like [ngrok](https://ngrok.com) also works: set the tunnel URL as your webhook endpoint. See [Webhooks](/code/webhooks) for full setup instructions.

> [accordion] Does the webhook fire when a customer cancels?
>
> Yes. The `subscription.canceled` event is fired when a subscription is canceled. If you want to revoke access immediately on cancellation (rather than at the end of the billing period), listen for this event. See [Subscriptions](/features/subscriptions/introduction).

> [accordion] How do I generate an invoice for a customer via API?
>
> Invoices are automatically generated for each transaction. Customers can access their invoices through the [Customer Portal](/features/customer-portal). Merchants can also view and download invoices from the transaction details in the dashboard.

---

# Guides Overview
Source: https://docs.creem.io/guides/introduction

Step-by-step guides to help you get the most out of Creem

# Guides

Welcome to the Creem guides section! Here you'll find step-by-step tutorials and best practices to help you integrate and optimize your payment flow.

## Available Guides

> [card] [Create Your First Product](/guides/create-your-first-product)
>
> Learn how to set up your first product and start accepting payments

> [card] [Creating a Checkout Session](/guides/create-checkout-session)
>
> Learn how to create dynamic checkout sessions programmatically

## Coming Soon

We're constantly adding new guides to help you succeed with Creem. Check back regularly for new content!

> [!NOTE]
>
> Have a guide suggestion? [Contact us](https://www.creem.io/contact)

---

# How to Sell Canva Templates
Source: https://docs.creem.io/guides/sell-canva-templates

Sell Canva templates with Creem and automatically share a template link right after payment

This guide shows you how to sell a Canva template with Creem so buyers get **instant access** to your **template link** as soon as payment completes.

You’ll set up:

* A finished Canva design and a [template link](https://www.canva.com/en_in/help/share-via-link-or-email/#share-your-design-using-a-link)
* A Creem product with a **Private Note** that contains the link (Markdown supported)
* A checkout flow (no-code payment link or API integration)
* Automatic delivery on the post-purchase screen, email receipt, and customer portal

[Learn how to sell Canva templates through video](https://www.youtube-nocookie.com/embed/Y8XCzb5cakA)

## What buyers experience

After a successful payment, the buyer sees your private note content immediately:

* **Post-purchase confirmation screen** (when you don’t redirect away immediately)
* **Purchase confirmation email**
* **Customer portal** (so they can find it again later)

When they open the template link, Canva prompts them to sign in (or create a free account), then adds an editable copy of your design to their workspace. Your original file stays unchanged.

## Create your Canva template link

**1. Finish your template in Canva**

Complete your design in Canva. Use a clear page structure and names if you’re selling a multi-page pack (for example, “Cover”, “Instagram post”, “Story”).

**2. Generate a template link**

In the Canva editor:

1. Open your finished design.
2. Click **Share** in the top menu.
3. In **Access level**, change **Only you can access** to **Anyone with the link** and **Can edit** to **Can comment**.
4. Click **Copy link** and save the URL somewhere safe.

   ![Canva's interface with the Share menu open and the template link sharing options highlighted](https://mintcdn.com/creem/r0pdrIb2b88914yF/images/sell-canva-templates/canva-link.png?fit=max\&auto=format\&n=r0pdrIb2b88914yF\&q=85\&s=03f854bf4f0dda965d0da5f2ee752d23)

Full steps are in [Canva’s template link help article](https://www.canva.com/help/share-template-link/).

## Set up automated delivery with Private Notes

**1. Create a product for your template**

Go to the [Products tab](https://creem.io/dashboard/products) and create a new product.

Use a clear name like “Canva Template: Social Media Kit” and a description that matches what the buyer gets.

![](https://mintcdn.com/creem/r0pdrIb2b88914yF/images/sell-canva-templates/create.png?fit=max\&auto=format\&n=r0pdrIb2b88914yF\&q=85\&s=e548eda4b6bc3462ecad87646d523dd0)

**2. Enable Private Notes and add your template link**

In the product settings under **Product Features**, add [Private Notes](/features/addons/private-notes) and paste a note that includes your Canva template link.

![](https://mintcdn.com/creem/r0pdrIb2b88914yF/images/sell-canva-templates/configure-private-notes.png?fit=max\&auto=format\&n=r0pdrIb2b88914yF\&q=85\&s=a3234bd7beab8c74989b28d7a4f858b9)

Private Notes support Markdown, so you can include a clickable link, short instructions, and support details.

Example:

```md theme={null}
## Your Canva template is ready

Open this link to add the template to your Canva account:
- **Template link**: https://canva.link/...

Next steps:
1. Open the link (sign in or create a free Canva account)
2. Customize the copy in your own Canva workspace
```

![](https://mintcdn.com/creem/r0pdrIb2b88914yF/images/sell-canva-templates/add-private-note.png?fit=max\&auto=format\&n=r0pdrIb2b88914yF\&q=85\&s=ff2bfae2d759063e572b32ce015c9e0f)

> [!NOTE]
>
> Keep the Canva template link in the Private Note so it’s only revealed after payment.

## Create a checkout (no-code or API)

You can sell the Canva template with either a shareable checkout link or a checkout session you create on demand.

> [card] [No-code checkout link](/features/checkout/checkout-link)
>
> Copy a payment link from the product and share it anywhere.

> [card] [Programmatic checkout session](/guides/create-checkout-session)
>
> Create a checkout session via API/SDK for dynamic flows.

### Option A: Share the product payment link (no code)

After creating your product, click **Share** in the dashboard and use the payment link on:

* Your landing page
* A “Buy now” button
* A newsletter or social post

### Option B: Create a checkout session (API)

If you want to attach internal tracking (template slug, campaign, user ID), create a checkout session and redirect the buyer to it.

```typescript theme={null}
const checkout = await creem.checkouts.create({
  productId: 'prod_YOUR_TEMPLATE_PRODUCT_ID',
  requestId: 'order_12345',
  metadata: {
    productType: 'canva_template',
    templateSlug: 'social-media-kit',
    campaign: 'launch',
  },
});

// Redirect the user to checkout.url (depending on your framework)
```

> [!TIP]
>
> If you already know the buyer’s email (for example, they’re logged in),
> pre-fill it to reduce checkout friction.

```typescript theme={null}
const checkout = await creem.checkouts.create({
  productId: 'prod_YOUR_TEMPLATE_PRODUCT_ID',
  customer: { email: 'buyer@example.com' },
});
```

## Where the Canva template link appears to customers

After setup, the Canva template link is delivered automatically in several places:

### Order Confirmation Page

If no custom redirect URL is specified, the note is shown on the order success page right after checkout.

![](https://mintcdn.com/creem/r0pdrIb2b88914yF/images/sell-canva-templates/order-success.png?fit=max\&auto=format\&n=r0pdrIb2b88914yF\&q=85\&s=d105cef18a9025ac0fdbb34ae37698f6)

### Email Receipt

The private note with the Canva template link is included in the purchase confirmation email.

![](https://mintcdn.com/creem/r0pdrIb2b88914yF/images/sell-canva-templates/email.png?fit=max\&auto=format\&n=r0pdrIb2b88914yF\&q=85\&s=cae3d404b24d97583be4a036c42b22f9)

### Customer Portal

Customers can open the note and copy the Canva template link again from their customer portal.

![](https://mintcdn.com/creem/r0pdrIb2b88914yF/images/sell-canva-templates/portal.png?fit=max\&auto=format\&n=r0pdrIb2b88914yF\&q=85\&s=4405c21eaff9397c26b26232c3282976)

---

# Sell Framer Templates with Instant Remix Links
Source: https://docs.creem.io/guides/sell-framer-templates-instant-remix-links

Sell Framer templates with Creem and automatically share a private Remix link right after payment

This guide shows you how to sell a Framer template with Creem so buyers get **instant access** to the **remix link** as soon as payment completes.

You’ll set up:

* A product for your template
* A **Private Note** that contains your [remix link](https://www.framer.com/help/articles/how-to-create-a-remix-link/) (Markdown supported)
* A checkout flow (no-code payment link or API integration)
* Automatic delivery in the post-purchase screen, email receipt, and customer portal

## What buyers experience

After a successful payment, the buyer sees your private note content immediately:

* **Post-purchase confirmation screen** (when you don’t redirect away immediately)
* **Purchase confirmation email**
* **Customer portal** (so they can find it again later)

## Set up automated delivery with Private Notes

**1. Create a product for your template**

Go to the [Products tab](https://creem.io/dashboard/products) and create a new product.

Use a clear name like “Framer Template: Aurora” and a description that matches what the buyer gets.

![](https://mintcdn.com/creem/n3LmrmAPumT6QxIH/images/sell-framer-templates-instant-remix-links/create.png?fit=max\&auto=format\&n=n3LmrmAPumT6QxIH\&q=85\&s=129345c8a28ad508cd54dc332bfaff88)

**2. Enable Private Notes and add your Remix link**

In the product settings under "Product Features", add a feature called [Private Notes](/features/addons/private-notes) and paste a note that includes your Remix link.

![](https://mintcdn.com/creem/n3LmrmAPumT6QxIH/images/sell-framer-templates-instant-remix-links/configure-private-notes.png?fit=max\&auto=format\&n=n3LmrmAPumT6QxIH\&q=85\&s=ed7035cc6203d990821e6a8d7bc57ce4)

Private Notes support Markdown, so you can include a button-style link, a list of steps, and any access instructions.

Example:

```md theme={null}
## Your template is ready

Click to remix the template:
- **Remix link**: https://framer.link/xyz

Next steps:
1. Open the project
2. Click **Remix**
3. Publish under your workspace
```

![](https://mintcdn.com/creem/n3LmrmAPumT6QxIH/images/sell-framer-templates-instant-remix-links/add-private-note.png?fit=max\&auto=format\&n=n3LmrmAPumT6QxIH\&q=85\&s=27f4de74c83296492c5a5b3f0fdd5880)

> [!NOTE]
>
> Keep the [remix link](https://www.framer.com/help/articles/how-to-create-a-remix-link/) in the Private Note so it’s only revealed after payment.

## Create a checkout (no-code or API)

You can sell the template with either a shareable checkout link or a checkout session you create on demand.

> [card] [No-code checkout link](/features/checkout/checkout-link)
>
> Copy a payment link from the product and share it anywhere.

> [card] [Programmatic checkout session](/guides/create-checkout-session)
>
> Create a checkout session via API/SDK for dynamic flows.

### Option A: Share the product payment link (no code)

After creating your product, click **Share** in the dashboard and use the payment link on:

* Your landing page
* A “Buy now” button
* A newsletter or social post

### Option B: Create a checkout session (API)

If you want to attach internal tracking (template slug, campaign, user ID), create a checkout session and redirect the buyer to it.

```typescript theme={null}
const checkout = await creem.checkouts.create({
  productId: 'prod_YOUR_TEMPLATE_PRODUCT_ID',
  requestId: 'order_12345',
  metadata: {
    productType: 'framer_template',
    templateSlug: 'aurora',
    campaign: 'launch',
  },
});

// Redirect the user to checkout.url (depending on your framework)
```

> [!TIP]
>
> If you already know the buyer’s email (for example, they’re logged in),
> pre-fill it to reduce checkout friction.

```typescript theme={null}
const checkout = await creem.checkouts.create({
  productId: 'prod_YOUR_TEMPLATE_PRODUCT_ID',
  customer: { email: 'buyer@example.com' },
});
```

## Where the Remix Link Appears to Customers

After setup, the Framer remix link will be automatically delivered to customers in several places upon successful purchase:

### Order Confirmation Page

If no custom redirect URL is specified, the note is immediately displayed on the order success page after checkout.

![](https://mintcdn.com/creem/n3LmrmAPumT6QxIH/images/sell-framer-templates-instant-remix-links/order-success-remix.png?fit=max\&auto=format\&n=n3LmrmAPumT6QxIH\&q=85\&s=5d6fe5297e6b1e6b1b7740e5c6db159a)

### Email Receipt

The private note containing the remix link is included in the purchase confirmation email.

![](https://mintcdn.com/creem/n3LmrmAPumT6QxIH/images/sell-framer-templates-instant-remix-links/email-remix.png?fit=max\&auto=format\&n=n3LmrmAPumT6QxIH\&q=85\&s=7cf8aafbe35b663958664a14ab58282a)

### Customer Portal

Customers can access the note with the remix link at any time through their customer portal.

![](https://mintcdn.com/creem/n3LmrmAPumT6QxIH/images/sell-framer-templates-instant-remix-links/portal-remix.png?fit=max\&auto=format\&n=n3LmrmAPumT6QxIH\&q=85\&s=8a18bdc7e8915e1585703cd08b6b2d13)

---

# Affonso Affiliate Program Integration
Source: https://docs.creem.io/integrations/affonso

Run an affiliate program with Affonso while processing transactions through Creem.

> [!NOTE]
>
> Creem also has a [built-in affiliate program](/features/affiliate-program) that runs inside your
> Creem dashboard. This guide covers connecting a third-party affiliate platform instead, or
> alongside it.

![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/affonso-creem-header-w8VVkJeYvH6pqIU4vAKZfUNeFbAGOP.png)

## Overview

Welcome to the integration guide for Creem and Affonso! This partnership enables automated affiliate program management with seamless payment processing.

![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/affonso_affiliate_marketing_software-ezgif.com-video-to-gif-converter-BdEJUnHONBC320i0DV6sJttZLVU5vK.gif)

This integration allows you to leverage Affonso's affiliate tracking and management alongside Creem's robust payment processing. Your affiliates can be automatically tracked, and their commissions paid separately from your business financials.

> [accordion] What you'll learn.
>
> How to integrate Affonso's affiliate management capabilities with Creem's payment processing to automate your affiliate program and scale your business.

> [card] Requirements
>
> * A Creem account
> * An Affonso account
> * Your Creem API keys

## Integration Steps

The below animation shows all the necessary steps to integrate your Creem account with Affonso in less than 2 minutes.

![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/affonso-demo-lOWhhy7QthodLdVQrikxlKIe17CFTF.gif)

### 1. Installing the Creem plugin

> [accordion] 1.1 Access Plugin Installation.
>
> Navigate to your Affonso dashboard and create a new Affiliate Program.
> After creating a new Affiliate Program:
>
> * Open the created affiliate program
> * Click the "Connect" tab
> * Click on the "Creem" tab

> [accordion] 1.2 Configure API Keys.
>
> You'll need to add your Creem API keys to establish the connection:
>
> * Within Creem dashboard, click on the "Developers" tab
> * Get your API keys from Creem's Developer Settings
> * Copy the API keys into Affonso dashboard
> * Click the connect button.
> * Copy the Webhook URL displayed

### 2. Creating a Webhook to track affiliates

> [accordion] 2.1 Create new Creem webhook.
>
> Within Creem dashboard, click on the "Developers" tab
>
> * On the "Developers" tab, click the "Webhooks" tab
> * Click the "Add Webhook" button
> * Name it appropriately (e.g. "Affonso Webhook", "Affiliates Webhook")
> * Paste the Webhook URL generated from step 1.2

### 3. Add Affonso tracking capabilities into your product.

> [accordion] 3.1 Add affonso script.
>
> ```html theme={null}
> <!-- Place in <head> tag -->
> <script 
>   async 
>   defer
>   src="https://affonso.io/js/pixel.js" 
>   data-affonso="cm4ya9sik0009l9fbcvl9m05z" 
>   data-cookie_duration="1">
> </script>
> ```
>
> This script is essential for Affonso to function. When a user visits your website through an affiliate link, it automatically creates a referral with the status "Visited link" and stores a referral cookie on their device.
>
> The script creates a global window.Affonso object that you'll use in the next step to track successful signups.

> [accordion] 3.2 Track User Signups.
>
> ```html theme={null}
> // After successful registration
> window.Affonso.signup(userEmail);
> ```
>
> When this function is called, Affonso system will:
>
> Create a new referral with status "LEAD" if a valid referral ID cookie exists
> Make the referral visible in both your and your affiliate's statistics
>
> > [!NOTE]
> >
> > Note: If your platform allows payments without user registration (e.g., direct checkout), you can skip this step and proceed to the next one for payment tracking.
>
> > [!NOTE]
> >
> > Best Practice: Call this function for all signups, regardless of the traffic source. The system will only create referrals when a valid referral ID cookie is present. Place the code:
> >
> > After successful registration for immediate tracking
> > After email verification if you use double opt-in (DOI)

> [!TIP]
>
> For more advanced tracking documentation, or further examples in several
> languages, visit [Affonso](https://affonso.io) documentation.

## Best Practices

* Always test the integration in a development environment first
* Implement proper error handling for affiliate tracking
* Monitor webhook deliveries and set up retry mechanisms
* Regularly verify commission calculations

---

# Evendeals
Source: https://docs.creem.io/integrations/evendeals

Add purchase parity pricing to your Creem products and boost international conversions.

## Overview

[Evendeals](https://www.evendeals.com) is a purchase parity pricing platform that helps you adjust prices based on your customers' location. Combined with Creem's payment processing and tax compliance, you get a complete global sales stack.

A single price doesn't work for a global audience. \$49/mo might be reasonable in the US, but it could represent days of work in other countries. Parity pricing consistently drives **20-30% more international sales** by showing location-based discounts to visitors from lower-income regions.

> [accordion] What you'll learn
>
> How to integrate Evendeals' purchase parity pricing with Creem's payment processing to automatically offer regional discounts and capture revenue from visitors who would otherwise bounce.

> [card] Requirements
>
> * A Creem account
> * An Evendeals account ([sign up free](https://www.evendeals.com/signin))
> * Your Creem API keys

## How It Works

Evendeals detects your visitor's country, shows a discount banner with a region-appropriate price, and automatically creates and manages discount codes in Creem. When a visitor applies the code at checkout, they pay the adjusted price through Creem's standard checkout flow.

**Key features:**

* **Automatic discount sync** — Discount codes are created and managed in Creem automatically. No manual coupon work.
* **Code rotation** — Codes rotate by time or view count. Leaked coupons expire automatically.
* **VPN detection** — Block discount abuse from users masking their real location.

## Integration Steps

Five steps, about 10 minutes.

### 1. Create a Creem API key

In your [Creem dashboard](https://www.creem.io/dashboard/developers), create an API key with the right permissions. Use **Full access**, or enable Products, Subscriptions, and Transactions read + Discounts read/write.

### 2. Create a webhook in Creem

Create a webhook in [Creem Webhooks](https://www.creem.io/dashboard/developers/webhooks), paste the URL from Evendeals, and select all events. Copy the signing secret for the next step.

### 3. Connect in Evendeals

Paste your API key and webhook secret in the Evendeals connect dialog. The connection validates instantly.

### 4. Set regional discounts

Choose percentage or fixed-amount discounts per country group. Evendeals creates the discount codes in Creem automatically.

### 5. Add the script to your site

Add one line of code to your website. Visitors from lower-income countries will see a discount banner and can apply the code at Creem checkout.

> [!NOTE]
>
> For detailed step-by-step instructions with screenshots, visit the [Evendeals Creem integration guide](https://www.evendeals.com/integrations/creem).

## Best Practices

* Start with conservative discounts (15-25%) and adjust based on conversion data
* Test the integration in Creem's test mode before going live
* Monitor which regions are driving the most conversions
* Review discount redemption rates regularly to optimize pricing tiers

## Resources

> [card] [Evendeals Integration Guide](https://www.evendeals.com/integrations/creem)
>
> Detailed setup instructions with screenshots on the Evendeals site.

> [card] [Evendeals Website](https://www.evendeals.com)
>
> Learn more about purchase parity pricing and sign up.

---

# Framer
Source: https://docs.creem.io/integrations/framer

Add Creem checkout buttons and pricing tables to your Framer site with a no-code plugin, then style everything on the canvas.

## Overview

The [Creem plugin for Framer](https://www.framer.com/community/marketplace/plugins/creem/) lets you add **checkout buttons** and **pricing tables** to any Framer site without writing code. Connect your Creem account, pick your products, and insert a component. The plugin drops a live, fully styleable element straight onto your canvas.

Creem acts as your Merchant of Record, so VAT, GST, and sales tax across 190+ countries are calculated, collected, and remitted for you. That makes this pairing a fast way to start selling from a Framer landing page, template, or marketing site.

> [accordion] What you'll learn
>
> How to install the Creem plugin from the Framer Marketplace, connect your account, insert a checkout button and a pricing table, customize both directly on the canvas, and switch from test mode to live.

> [card] Requirements
>
> * A [Creem](https://creem.io/) account
> * A Framer project (with edit access)

## Install the plugin

You can install Creem from the [Framer Marketplace](https://www.framer.com/community/marketplace/plugins/creem/), or use it directly inside your Framer project with the following steps:

**1. Open the Plugins menu**

In your Framer project, open **Canvas** → **Plugins** → **Browse all**.

![Opening the Plugins menu in Framer](https://mintcdn.com/creem/39cpBjt8v8o0etJ5/images/framer/open-plugin-framer.png?fit=max\&auto=format\&n=39cpBjt8v8o0etJ5\&q=85\&s=98910108ef683ec316b8f1d8a3e7388f)

Open the Plugins menu from the Framer canvas

**2. Install Creem**

Search for **Creem** and click the plugin to automatically install it. Once installed, open the plugin to get started.

![Select the Creem plugin from the suggested options](https://mintcdn.com/creem/EJ0hrD4kPhWGVVVR/images/framer/select-creem-plugin.png?fit=max\&auto=format\&n=EJ0hrD4kPhWGVVVR\&q=85\&s=4254a1263b1d4f2db42ae067b9ace605)

Select the Creem plugin from the suggested options

## Connect your Creem account

When you open the plugin for the first time, you can enter your **Live** Creem Store API Key, **Test** Creem Store API Key, or both, so you can browse either catalog and switch between them at any time.

![Connect your Creem account in the Framer plugin](https://mintcdn.com/creem/39cpBjt8v8o0etJ5/images/framer/connect-account.png?fit=max\&auto=format\&n=39cpBjt8v8o0etJ5\&q=85\&s=485d1f5bc35a085844f9b22e58a600c3)

Name your store and paste a Live and/or Test API keys

**1. Copy your API keys**

In the [Creem dashboard](https://www.creem.io/dashboard/developers), go to **Developers** →
**API Keys** and copy your keys. Live and test keys are separate (test keys are prefixed with
`creem_test_`).

**2. Name your store**

Enter a **Store name** so you can tell your stores apart later.

**3. Paste your keys**

Add at least one key. Paste your live key into **Live API Key** and your test key into **Test
API Key**. You can add the other environment later. The plugin routes each key to the right
environment by its prefix, so a key pasted into the wrong field is flagged.

**4. Connect**

Click **Connect**. The plugin validates the key, loads your products, and drops you into the
component picker.

> [!NOTE]
>
> Your API keys are stored locally in the plugin and used only to read your product list. They are
> never embedded in the components you insert onto the canvas.

## Manage stores and switch environments

Once connected, the header shows a **store switcher** with the active store's name and a **Live** or **Test** badge. Open it to switch stores, switch environments, or manage your keys.

![Store and environment switcher in the Framer plugin](https://mintcdn.com/creem/39cpBjt8v8o0etJ5/images/framer/test-mode.png?fit=max\&auto=format\&n=39cpBjt8v8o0etJ5\&q=85\&s=1afa5d36499848adbc9dada7e61dce1b)

The store switcher lets you switch stores, toggle Live and Test, and add or manage stores

From the switcher you can:

* **Switch environment**: choose **Live** or **Test** for the active store. If that store has no key for the environment yet, you're prompted to paste one inline. Product lists refresh automatically when you switch.
* **Switch store**: select any other store to browse its products.
* **Add a new store**: connect another Creem account or workspace.
* **Rename** or **Remove** a store (you can't remove your only store).
* **Sign out**: remove all stores and return to the connect screen.

> [!NOTE]
>
> When the active environment is **Test**, the whole plugin gets a peach frame and a **Test mode
> on** bar at the bottom, the same unmistakable signal as the Creem dashboard. See [Test mode and
> going live](#test-mode-and-going-live).

## Choose a component

After connecting, choose the component to be added to your canvas. Pick a **Checkout Button** for a single product, or a **Pricing Table** to list pricing plans on your page.

![Choosing between a Checkout Button and a Pricing Table](https://mintcdn.com/creem/39cpBjt8v8o0etJ5/images/framer/choose-component.png?fit=max\&auto=format\&n=39cpBjt8v8o0etJ5\&q=85\&s=1b5d05564b611654df86158cfdccdaad)

Pick a checkout button or a pricing table

## Insert a Checkout Button

A checkout button helps you sell a single product. It can either open checkout in a new tab or open it in a modal on the same page (the embed version).

**1. Select a product**

Search your products and select one. Picking a product advances you straight to configuration.

![Selecting a product for the checkout button](https://mintcdn.com/creem/39cpBjt8v8o0etJ5/images/framer/checkout-button-select-product.png?fit=max\&auto=format\&n=39cpBjt8v8o0etJ5\&q=85\&s=c34c6cad8b425537a6f92893de799c85)

Select the product the button will sell

**2. Configure the button**

Choose how checkout opens, set the button text, and preview the result.

![Configuring the checkout button](https://mintcdn.com/creem/39cpBjt8v8o0etJ5/images/framer/checkout-button-configure.png?fit=max\&auto=format\&n=39cpBjt8v8o0etJ5\&q=85\&s=8e7eaf6f4b260db6f6bc77664964798d)

Configure checkout type and button text, with a live preview

**3. Insert Button**

Click **Insert Button**. The button appears on your canvas, ready to style. See [Customize on the canvas](#customize-on-the-canvas) for every option.

## Insert a pricing table

A pricing table lists several products side by side. You can mix one-time and subscription products in the same table.

**1. Select products**

Search and select the products to include. Each product becomes its own tier.

![Selecting products for the pricing table](https://mintcdn.com/creem/39cpBjt8v8o0etJ5/images/framer/pricing-table-select-products.png?fit=max\&auto=format\&n=39cpBjt8v8o0etJ5\&q=85\&s=0bbf730f4b8ac4f3d295f9bec5e38678)

Select the products to include as tiers

**2. Pick a layout**

Choose a **Grid**, **Horizontal**, or **Vertical** layout. For a grid, set the number of **Columns** (1 to 5). A live preview reflects your choices.

![Choosing the pricing table layout and columns](https://mintcdn.com/creem/39cpBjt8v8o0etJ5/images/framer/pricing-table-configure.png?fit=max\&auto=format\&n=39cpBjt8v8o0etJ5\&q=85\&s=a39e730a909c125d9e2f9659b01611eb)

Choose the layout and column count

**3. Set the heading**

Add a **Heading** and **Subheading** for the table. Leave both empty to hide the header entirely.

![Setting the pricing table heading and subheading](https://mintcdn.com/creem/39cpBjt8v8o0etJ5/images/framer/pricing-table-heading.png?fit=max\&auto=format\&n=39cpBjt8v8o0etJ5\&q=85\&s=2f8d0579fc813d19fb0e672e2e4e36fc)

Add a heading and subheading

**4. Edit and order the tiers**

Reorder tiers with the up/down arrows, and expand any tier to edit it.

![Reordering pricing table tiers](https://mintcdn.com/creem/39cpBjt8v8o0etJ5/images/framer/pricing-table-tiers.png?fit=max\&auto=format\&n=39cpBjt8v8o0etJ5\&q=85\&s=492022cd3920e7d21196bb7bf333a065)

Reorder tiers and expand one to edit

Each tier has a **Tier Name**, a **Description**, a **CTA Text**, and a **Feature this tier** toggle. The description takes the same Markdown you use for product descriptions in the Creem dashboard: `- item` for a bulleted feature list, plus headings, links, bold or italic text, etc...

![Editing a pricing table tier](https://mintcdn.com/creem/39cpBjt8v8o0etJ5/images/framer/pricing-table-tier-config.png?fit=max\&auto=format\&n=39cpBjt8v8o0etJ5\&q=85\&s=cabe50ed44be75adc2b300a05a9e6447)

Edit a tier's name, Markdown description, CTA, and featured state

> [!TIP]
>
> Turn on **Feature this tier** to highlight a plan. The featured card gets a stronger border and shadow so it stands out. You can restyle featured cards on the canvas under **Featured Tier**.

**5. Insert Pricing Table**

Click **Insert Pricing Table**. The table appears on your canvas, ready to style.

## Product types and billing intervals

The plugin supports every Creem product type and shows the correct price label for each.

| Type | Description | Price label |
| - | - | - |
| **One-time** | A single purchase, no recurring billing | No suffix |
| **Subscription** | Recurring billing on a set schedule | `/day`, `/month`, `/3 months`, `/6 months`, `/year` |

When a pricing table contains **two or more subscription intervals** (for example a Monthly and a Yearly plan), the component automatically shows a billing-interval toggle so visitors can switch between them. One-time products always stay visible. Tables with a single interval show no toggle.

![Pricing table with a monthly/yearly interval toggle](https://mintcdn.com/creem/39cpBjt8v8o0etJ5/images/framer/pricing-table-interval-toggle.png?fit=max\&auto=format\&n=39cpBjt8v8o0etJ5\&q=85\&s=44401b6cec94280c8c387543816c2ee6)

A pricing table automatically shows an interval toggle when it has multiple subscription intervals

> [!NOTE]
>
> Interval tabs are labeled Daily, Monthly, Quarterly, Semi-annual, and Yearly. You can restyle the
> toggle (Pill or Segmented, plus colors) on the canvas under **Billing Toggle**.

## Customize on the canvas

The plugin inserts each component with sensible defaults, then hands the rest to Framer. Colors, spacing, fonts, button styles, and copy all live in Framer's property panel on the right, so you never reopen the plugin to restyle. Select the component on the canvas and the panel groups its controls by the part of the component they affect. Every change previews live, and the values you set travel with the component when you publish.

### Checkout button controls

The button is one group of controls. The plugin fills in the product and a starting style (**CreemCheckoutButton**) at insert time, and everything below is yours to brand.

![Checkout button property controls in the Framer panel](https://mintcdn.com/creem/39cpBjt8v8o0etJ5/images/framer/checkout-button-on-canvas-panel.png?fit=max\&auto=format\&n=39cpBjt8v8o0etJ5\&q=85\&s=b788346cd6c84931d31a215ff0fe41ea)

The checkout button and its property panel in Framer

| Control | What it controls, and when to reach for it |
| - | - |
| **Variant** | The button's visual style. Seven presets ship: Default (solid fill), Outline, Ghost (text only), Gradient, Shadow, Shimmer (animated sheen), and Icon Slide (an arrow that slides across on hover). All of them use the colors you set below, so choose the shape first and brand it after. |
| **Type** | Whether checkout opens as an Embed (a modal over the current page) or in a New Tab. Embed keeps buyers on your site, while New Tab is the safer choice when the button sits inside a restrictive embed or you want a full checkout window. |
| **Product ID** | The Creem product this button charges for. The plugin sets it at insert time, so you normally leave it untouched. Edit it only to repoint the button at a different product without re-inserting. |
| **Button Text** | The label on the button, such as "Buy now" or "Get the template". Keep it short and action-led. |
| **Background** and **Text Color** | The fill and label colors. Defaults are Creem peach on white. Set both to match your brand or the section the button sits in. |
| **Radius**, **Font Size**, **Padding X**, **Padding Y** | The button's shape and size. Radius rounds the corners (0 is square), Padding X and Y set the space around the label (its width and height), and Font Size scales the text. |
| **Full Width** | Stretches the button to fill its container. Turn it on for full-width calls to action in narrow columns or on mobile. |
| **Discount Code** | A Creem discount code applied automatically when checkout opens, so buyers never type it. Handy for launch or campaign buttons that should always carry the offer. |
| **Success URL** | Where the buyer lands after paying. Point it at a thank-you or onboarding page to continue the flow, or leave it empty to use the product's default redirect. |

> [!NOTE]
>
> Success URLs are optional. When set, they must be valid HTTPS URLs; unsupported or malformed
> redirect targets are blocked before checkout opens.

### Pricing table controls

The pricing table splits its controls into groups (in the **CreemPricingTable** style), one per area of the table, matching the rows in the panel.

![Pricing table property controls in the Framer panel](https://mintcdn.com/creem/39cpBjt8v8o0etJ5/images/framer/pricing-table-on-canvas-panel.png?fit=max\&auto=format\&n=39cpBjt8v8o0etJ5\&q=85\&s=6f1fe6c6ec876d594f7bd3a3fdf58e78)

The pricing table's property panel in Framer

For an easier editing flow, make sure **Table** shape is as per your requirements, then style the **Card**, then set apart the **Featured Tier** and its buttons.

> [accordion] Table
>
> Sets the table's overall shape. **Layout** switches between a Grid, a Horizontal scroll row, and
> a Vertical stack. For a grid, **Grid Columns** caps how many cards sit per row, while **Min Card
> Width** and **Grid Gap** decide when cards wrap on smaller screens. **Max Width** stops the
> table stretching too wide on large monitors, and **Page Background** paints the area behind the
> cards. Start here to get the structure right before styling anything else.

> [accordion] Header
>
> The title and subtitle above the cards, pre-filled from the heading you set when inserting.
> Toggle the header off to drop it entirely, or set the **Title** and **Description** text,
> **Alignment** (left, center, right), font sizes, and colors to match your page's typography.

> [accordion] Pricing Tiers
>
> The list of plans, one entry per card. Each tier holds its **Name**, **Price**, **Currency**,
> and billing (a **One-time** purchase or a recurring **Billing Period**), the **Product ID** it
> charges, the **Button Text** and **Button Variant**, optional per-tier button colors, a Markdown
> **Description**, and a **Featured** flag. This is where you edit plan copy, correct a price or
> its interval label, reorder cards, or add and remove tiers after inserting.

> [accordion] Billing Toggle
>
> The Monthly/Yearly switch that appears automatically when the table holds two or more
> subscription intervals (see [Product types and billing
> intervals](#product-types-and-billing-intervals)). Choose its **Style** (Pill or Segmented) and
> its colors, or hide it when you want a single interval on show.

> [accordion] Card
>
> The look every card shares: **Background**, **Border**, and **Divider** colors and widths,
> corner **Radius**, inner **Padding** and **Gap**, the text colors for headings, muted body copy,
> and links, and the **Title**, **Description**, and **Price** font sizes. Set your neutral card
> style here, and the featured card inherits it and overrides only its highlighted parts.

> [accordion] Featured Tier
>
> The extra styling for whichever tier you marked **Featured**, covering its button colors and a
> heavier border. Use it to make your recommended plan stand out from the standard cards without
> restyling every card.

> [accordion] Standard Buttons
>
> The default call-to-action style for non-featured tiers: button colors (fill, text, border),
> **Height**, **Radius**, and **Font Size**. Featured tiers use the **Featured Tier** colors
> instead, so set the everyday button look here and the highlight there.

## Embed vs. New Tab checkout

Both components let you choose how checkout opens.

| Option | What happens |
| - | - |
| **Embed** | Opens checkout in a modal overlay on the same page |
| **New Tab** | Opens checkout in a new browser tab |

> [!NOTE]
>
> Both options use Creem-hosted checkout at runtime. Test components open the test checkout URL and
> Live components open the production checkout URL. If Creem or the visitor's network is temporarily
> unavailable, checkout cannot open or complete until connectivity is restored.

![Creem embed checkout modal](https://mintcdn.com/creem/39cpBjt8v8o0etJ5/images/framer/embed-modal.png?fit=max\&auto=format\&n=39cpBjt8v8o0etJ5\&q=85\&s=111209405e5dcde6b63647c5d6bd9c90)

Embed opens checkout in a modal over your page

> [!NOTE]
>
> Checkout opens on your published site, not on the Framer canvas. Publish or preview your site to
> test the full flow.

## Test mode and going live

Test mode lets you build and preview without real charges. Switch a store to **Test** in the [store switcher](#manage-stores-and-switch-environments) to browse your test catalog. A peach frame and a **Test mode on** bar make it obvious you're in test.

The environment is captured on each component **at insert time**. A component inserted while you're in Test opens test checkout, and one inserted in Live opens live checkout.

> [!WARNING]
>
> Switching a store's environment does **not** retroactively change components you already inserted.
> When you're ready to go live, switch the store to **Live** in the switcher and **re-insert** your
> buttons and tables so they point at your live products.

**Unconfigured products are blocked, not broken.** If a button or tier's **Product ID** is still the placeholder (`prod_abc123`) or left empty, most often after adding a tier by hand in the property panel instead of through the plugin, its checkout is blocked and the visitor sees an "isn't available yet" message rather than a broken checkout. Fix it by setting a real **Product ID** on that tier or button (copy the ID from your product in the Creem dashboard), or re-insert the component through the plugin to pull in a valid product.

## Troubleshooting

> [accordion] The Insert button is disabled
>
> Inserting writes a code file and drops a component onto the canvas, which both need edit access.
> Ask the project owner for edit permission on the Framer project.

> [accordion] "Still compiling" when inserting
>
> Framer is still building the component's code file. Wait a moment and click Insert again.

> [accordion] A tier shows "isn't available yet"
>
> That tier or button's **Product ID** is still the placeholder (`prod_abc123`) or empty, usually
> from adding a tier directly in the property panel. Set a valid **Product ID** on it (copy the ID
> from your product in the Creem dashboard), or re-insert the component through the plugin to
> select a product from your list.

> [accordion] A product is missing from the list
>
> The plugin lists active products. Make sure the product is active in your Creem dashboard, then
> use the refresh button in the plugin to re-sync.

## Resources

> [card] [Creem plugin on the Framer Marketplace](https://www.framer.com/community/marketplace/plugins/creem/)
>
> Install the plugin and view its listing.

> [card] [Sell Framer templates with remix links](/guides/sell-framer-templates-instant-remix-links)
>
> Deliver a private remix link automatically after purchase.

> [card] [Creem webhooks guide](/code/webhooks)
>
> React to payments with verified webhook events.

> [card] [Creem quickstart](/getting-started/quickstart)
>
> Get your first API key and create a product.

---

# LinkJolt Affiliate Program Integration
Source: https://docs.creem.io/integrations/linkjolt

Connect LinkJolt affiliate tracking to your Creem store with one restricted API key. LinkJolt adds its own webhook, credits sales and renewals to affiliates, and creates affiliate discount codes in your store.

> [!NOTE]
>
> Creem also has a [built-in affiliate program](/features/affiliate-program) that runs inside your
> Creem dashboard. This guide covers connecting a third-party affiliate platform instead, or
> alongside it.

## Overview

[LinkJolt](https://www.linkjolt.io/integrations/creem-affiliate-tracking?utm_source=creem\&utm_medium=docs)
is affiliate tracking and management software with a Creem connection. An affiliate shares a link or
a discount code, LinkJolt records the click, and when that visitor buys through your Creem checkout,
the sale arrives on a signed webhook and is credited to the affiliate.

You connect with one API key. LinkJolt uses it to add its own webhook to your Creem store and read
the signing secret, so you don't copy a URL or paste a secret. Sales, subscription renewals, trials,
refunds and chargebacks all arrive through that webhook. LinkJolt also uses the key to create a
Creem discount code for each affiliate.

> [card] What you'll need
>
> * A Creem account (production or Test Mode, LinkJolt follows the key you connect with)
> * A LinkJolt account
>   ([sign up](https://www.linkjolt.io/auth/sign-up?utm_source=creem\&utm_medium=docs))
> * A Creem API key with the `webhooks:read`, `webhooks:write`, `discounts:read`, `discounts:write`
>   and `products:read` scopes

## Video walkthrough

A six-minute walkthrough: connecting a Creem store with one API key, giving an affiliate a Creem
discount code, and following one sale from the affiliate's link to the commission.

[How to Set Up an Affiliate Program for Your Creem SaaS](https://www.youtube.com/embed/QEEFepZWNd4)

## How It Works

Creem hosts checkout on its own domain, so the affiliate referral needs a way to travel from your
site into the sale. It travels as one metadata field, `linkjolt_ref`, and on Creem payment links the
LinkJolt tracking script adds it for you.

* A visitor clicks an affiliate's link and lands on your site. The LinkJolt tracking script stores
  the referral in their browser for 30 days and exposes it as `window.linkjolt.referral`.
* They go to checkout with the referral attached as `linkjolt_ref` metadata. The script adds it to
  every Creem payment link and product link on your page. If your server creates the checkout, you
  add it there.
* Creem processes the payment and sends a signed webhook to LinkJolt.
* LinkJolt matches the referral, or the discount code used at checkout, to the affiliate,
  calculates the commission, and records it as pending until you approve it.

Sales never come through the API. They arrive on the signed webhook, and the API key only manages
the webhook and the discount codes.

> [!NOTE]
>
> LinkJolt reads `linkjolt_ref` from checkout metadata. Creem's [built-in affiliate
> feature](/features/affiliate-program) uses its own `creem_ref` URL token, which never ends up in
> your metadata, so you can run both side by side.

## Integration Steps

You connect Creem's Test Mode first, check a purchase end to end, then connect your live store.

**1. Create a campaign in LinkJolt**

In LinkJolt, create a campaign. It holds your commission terms:

* **Commission**: a percentage of each sale, or a fixed amount.
* **Renewals**: whether subscription renewals pay commission too, and for how many months or
  payments.
* **Approval**: whether affiliates who apply are approved automatically, or wait for you.

Then invite affiliates from LinkJolt, or share your program's join page so they can apply.

**2. Create a restricted API key in Creem**

In your Creem dashboard, switch on **Test Mode**, go to **Developers > API Keys** and create a key.
Switch **Full access** off and grant only the scopes LinkJolt uses:

| Scope | Used for |
| - | - |
| `webhooks:read` and `webhooks:write` | Adding the LinkJolt webhook to your store and reading its signing secret |
| `discounts:read` and `discounts:write` | Creating a discount code for each affiliate |
| `products:read` | Listing your active products, so each new code applies to them |

With these scopes the key can't change your products, customers or orders.

A Test Mode key starts with `creem_test_`. LinkJolt records sales from Test Mode as test sales and
never pays them out. You create the live key the same way in the last step.

**3. Connect Creem in LinkJolt**

In LinkJolt, open **Integrations** and choose the **Creem** tab. Paste the key into **Creem API
key** and click **Set it up**. LinkJolt then:

* adds a webhook named **LinkJolt** to your Creem store, subscribed to every event
* reads the webhook back from Creem to confirm it was saved
* reads the webhook's signing secret
* stores the key encrypted, to create discount codes and to check the webhook once a day

The new webhook is in Creem under **Developers > Webhooks**. Leave its events as they are.

> [!TIP]
>
> If you'd rather not give LinkJolt an API key, choose **Set it up by hand instead** on the Creem
> tab. Add the webhook in Creem yourself with every event selected, and paste its signing secret
> into LinkJolt. Tracking works the same, but LinkJolt can't create discount codes or run the daily
> check.

**4. Add the LinkJolt tracking script to your site**

The Creem tab asks how your customers pay: payment links on your site, a checkout your own code
creates, or discount codes only. For the first two, add the tracking script to the `<head>` of your
marketing site. It records affiliate clicks and stores the referral for the next step.

```html Tracking script theme={null}
<script src="https://www.linkjolt.io/api/tracking.js?id=YOUR_MERCHANT_ID"></script>
```

The Creem tab shows the script with your ID filled in, plus a version for React. If you only use
discount codes, there's nothing to install, so skip to the last step.

**5. Pass the referral into checkout**

This step connects a click to a sale. Without it, sales arrive with no referral and no affiliate is
credited.

**Payment links**: nothing to add. The tracking script appends `metadata[linkjolt_ref]` to every
link on the page that points at a Creem payment link or product page (`creem.io/payment/`,
`creem.io/product/` and their `/test/` forms), including links added after the page loads. Creem
copies the parameter into the checkout's metadata.

**Checkout API or SDK**: read the referral in the browser with `window.linkjolt.referral`, send it
with your checkout request, and set it as `metadata.linkjolt_ref` where your server creates the
checkout.

```json Checkout API theme={null}
{
  "product_id": "prod_your_product",
  "success_url": "https://yoursite.com/success",
  "metadata": { "linkjolt_ref": "REFERRAL_FROM_YOUR_FRONTEND" }
}
```

```ts TypeScript SDK theme={null}
const checkout = await creem.checkouts.create({
  productId: "prod_your_product",
  successUrl: "https://yoursite.com/success",
  metadata: { linkjolt_ref: referral }, // the value of window.linkjolt.referral
});
// send the customer to checkout.checkoutUrl
```

```js Links you build in JavaScript theme={null}
const url = new URL("https://www.creem.io/payment/prod_your_product");
const referral = window.linkjolt?.referral;
if (referral) url.searchParams.set("metadata[linkjolt_ref]", referral);
window.location.href = url.toString();
```

**Links you build in JavaScript**: the script rewrites links on the page, not a URL your code opens
(for example with `window.open` or `location.href`). Add the parameter yourself, as in the third
tab.

> [!TIP]
>
> Creem copies checkout metadata onto the subscription, and every `subscription.paid` event carries
> it. Renewals keep crediting the same affiliate without anything extra.

**6. Verify with a test purchase, then go live**

Run this once in Test Mode before you rely on it.

1. **Visit your site through an affiliate link.** Take any affiliate's link from LinkJolt, or a test
   affiliate's, and open your site with it.
2. **Check the link carries the referral.** Hover a Creem payment link on the page. Its address now
   includes `linkjolt_ref`. If you use the Checkout API, log the value you send instead.
3. **Buy with a test card.** Complete the checkout with card `4111 1111 1111 1111`, any future
   expiry and any CVC ([test cards](/getting-started/test-mode)). In LinkJolt, the sale appears under
   **Test sales** on the **Commissions** page, credited to that affiliate.
4. **Refund the purchase in Creem.** LinkJolt reverses the commission.
5. **Resend the webhook.** In Creem, resend the `checkout.completed` delivery. LinkJolt keys every
   payment by its Creem transaction, so it still shows one sale and one commission.

To go live, switch Test Mode off in Creem, create a live API key with the same scopes, and paste it
into the same field on LinkJolt's Creem tab. LinkJolt adds its webhook to your live store. Your Test
Mode connection stays, and test sales stay separate from your live commissions.

## Affiliate discount codes

A discount code credits an affiliate without a link, for affiliates who promote by voice or video.
Once your live store is connected with an API key:

* **One code at a time**: on the **Coupons** tab of LinkJolt's **Campaigns** page, create a coupon,
  pick the affiliate, choose **Creem discount**, and enter the code and the discount. LinkJolt
  creates it as a discount in your Creem store, with the percentage or amount and the duration you
  chose.
* **A code for every affiliate**: switch on **A coupon code for every affiliate** in a campaign's
  settings, and every approved affiliate gets their own code, named after them.

A sale that uses the code is credited to that affiliate. LinkJolt creates each code for the products
active in your store at that moment, so a product you add later needs new codes.

Discounts you create in Creem yourself work too. Register each one on the same Coupons tab by its
`dis_` ID.

## What Gets Tracked

| Event | What happens |
| - | - |
| One-time sale | Commission recorded from `checkout.completed`, pending until you approve it |
| First subscription payment | Recorded once, whether `checkout.completed` or `subscription.paid` arrives first |
| Subscription renewal | Commission from each `subscription.paid`, at your recurring rate, up to the cap you set |
| Trial start | Recorded as a trial, with no commission until the first real payment |
| Refund | Commission reduced in proportion for a partial refund, removed for a full one |
| Chargeback | Commission reversed in full |
| Discount code | A sale using an affiliate's code credits them, even without a link |
| Test Mode purchase | Recorded as a test sale, separate from your live commissions, and never paid out |

Commission is calculated on what the customer paid, or on the price before tax if you switch on
**Commission on the price before tax** in LinkJolt's settings. Every payment is keyed by its Creem
transaction, so webhook retries and manual resends don't count twice.

## Refunds and chargebacks

Creem's `refund.created` event carries `refund_amount`, the amount of that refund. LinkJolt reverses
the commission in proportion to what has been refunded, and a full refund or a chargeback removes it.
A redelivered or out-of-order event doesn't reverse anything twice, and a payout still queued for the
sale is reduced or cancelled to match.

Every commission stays pending until you approve it, so a refund that arrives first adjusts it before
anything is paid. If you've already paid the commission, LinkJolt records the refund but doesn't take
money back from the affiliate. Settle that with them directly.

## Good to Know

* **The daily check.** Once a day LinkJolt reads its webhook with your key. If the webhook was
  switched off, changed or deleted, or the key revoked, the Creem tab says what's wrong and LinkJolt
  emails you once. LinkJolt never changes the webhook by itself: if you switched it off, it stays
  off until you click **Turn it back on** on the Creem tab.
* **Short links and storefronts.** The script adds the referral to full payment links and product
  links on your own site. It can't reach a Creem short link (`l.creem.io`) or a
  [storefront](/features/storefronts) page, so link to the payment link itself where affiliates send
  traffic, or give those affiliates a discount code.
* **Custom domains.** With a [custom domain](/features/custom-domains), new payment links point at
  your subdomain (for example `pay.yourbrand.com`) instead of `creem.io`. Add
  `&creem_domain=pay.yourbrand.com` to the tracking script's URL and the script adds the referral to
  links on that domain too. If you connected with an API key, LinkJolt finds the domain in your
  products and the Creem tab shows the script with it filled in.
* **One Creem store per LinkJolt brand.** LinkJolt refuses a store that's already connected to
  another brand until you disconnect it there.
* **Disconnecting.** Click **Disconnect Creem** on the Creem tab. LinkJolt removes its webhook from
  your store and keeps the discount codes it created, since they live in Creem.

> [card] [LinkJolt for Creem](https://www.linkjolt.io/integrations/creem-affiliate-tracking?utm_source=creem\&utm_medium=docs)
>
> LinkJolt's own page for the Creem integration.

---

# Referly Affiliate Program Integration
Source: https://docs.creem.io/integrations/referly

Run your affiliate program on Creem with Referly. One webhook tracks sales, renewals, refunds and coupon codes, and Referly handles your affiliates end to end.

> [!NOTE]
>
> Creem also has a [built-in affiliate program](/features/affiliate-program) that runs inside your
> Creem dashboard. This guide covers connecting a third-party affiliate platform instead, or
> alongside it.

![The Referly and Creem logos connected by sync arrows](https://mintcdn.com/creem/JSGX57Jb9ZsGUaVq/images/referly/hero.png?fit=max\&auto=format\&n=JSGX57Jb9ZsGUaVq\&q=85\&s=104b6bd7f76aea2897bb033a6f4400a3)

## Overview

[Referly](https://referly.so/creem) is affiliate tracking and management software with a native Creem
connection. An affiliate shares a link or a discount code, Referly records the click, and when that
visitor buys through your Creem checkout the sale arrives on a signed webhook and is credited to the
right affiliate.

Setup is one webhook in Creem, two values pasted into Referly, and one metadata field carried through
your checkout. Sales, subscription renewals, trials, refunds and chargebacks all arrive through that
single webhook.

## What you can do with Referly

> [card] Launch an affiliate program
>
> A branded portal where affiliates sign up and find their links, codes and earnings.

> [card] Track referrals and sales
>
> Clicks, sign-ups, one-time sales, subscription renewals, refunds and chargebacks.

> [card] Product-based commissions
>
> Different rates per Creem product, or rule-based plans.

> [card] Affiliate promo codes
>
> A Creem discount code per affiliate, credited without a link. Automatic generation needs the
> Business plan or above.

> [card] Affiliate self-service
>
> Affiliates create and rename their own codes, synced to your Creem store.

> [card] Flexible payouts
>
> Bank transfer, PayPal or Wise, or discount codes and Creem customer credits instead of cash.

> [card] What you'll need
>
> * A Creem account (production or test mode, Referly follows the key you connect with)
> * A Referly account ([start here](https://referly.so/creem))
> * A Creem API key, plus the signing secret of the webhook you create in step 3

## How It Works

Creem hosts checkout on its own domain, so the affiliate referral needs a way to travel from your
site into the sale. That is the one piece you wire up yourself, and it is a single metadata field.

* A visitor clicks an affiliate link and lands on your site. The Referly tracking script stores the
  referral in their browser and exposes it as `window.affiliateId`.
* They go to checkout, and you attach that referral to the Creem checkout as `referly_ref` metadata.
  For payment links, a drop-in snippet from Referly does this for you.
* Creem processes the payment and sends a signed webhook to Referly.
* Referly matches the referral (or the discount code used at checkout) to the affiliate, calculates
  the commission, and records it.

Your API key powers the optional extras: listing your Creem products for product-based commission
rules, creating discount codes for coupon attribution, and crediting affiliates who are paid in Creem
customer credits. Sales never come through the API; they arrive on the signed webhook.

> [!NOTE]
>
> Referly reads `referly_ref` from checkout metadata. Creem's [built-in affiliate
> feature](/features/affiliate-program) uses its own `creem_ref` URL token, which never ends up in
> your metadata, so you can run both side by side.

## Integration Steps

Eight steps, about twenty minutes including the test purchase.

**1. Create your affiliate program in Referly**

Sign up at [referly.so](https://referly.so/creem) and create an affiliate program for your Creem store.
The setup wizard walks you through the parts that matter:

* **Reward and trigger**: a cash commission (percentage or flat amount), earned when a customer
  makes a payment. Product-specific rates can be added later, once Creem is connected and Referly
  can list your products.
* **Commission frequency**: choose **Recurring** if you want subscription renewals to pay
  commission. **First payment only** pays once per customer and ignores renewals.
* **Payout hold**: how long commissions are held before payout. This is also your refund window.
  A refund inside the hold reverses the commission automatically; after the hold, the commission
  has been released for payout and is not reversed.
* **Affiliate portal**: the page your affiliates sign up on and where they find their links and
  codes.

![Referly's program setup wizard on the commission step, with Customer Makes a Payment and Recurring selected and the commission amount filled in](https://mintcdn.com/creem/JSGX57Jb9ZsGUaVq/images/referly/create-program.png?fit=max\&auto=format\&n=JSGX57Jb9ZsGUaVq\&q=85\&s=79a25c8803d2980e23013b4abf99f061)

The commission step of the program wizard: reward type, trigger, frequency and amount.

**2. Open the Creem connect dialog in Referly**

In your Referly dashboard, open **Settings > Integrations** and choose **Creem**. The dialog shows
your program's unique webhook URL. Copy it and keep this dialog open; you will come back to it in
step 5.

![Referly's Creem connect dialog with the webhook URL, an API key field and a webhook signing secret field](https://mintcdn.com/creem/JSGX57Jb9ZsGUaVq/images/referly/connect-dialog.png?fit=max\&auto=format\&n=JSGX57Jb9ZsGUaVq\&q=85\&s=2bfc797be13f43c76f3ef2efdd3794e5)

The Creem dialog shows your webhook URL and the two fields you'll fill in shortly.

**3. Add the webhook in Creem**

In your Creem dashboard, go to **Settings > Webhooks** and click **Add Webhook**, then:

1. Give it a name you will recognize later, for example "Referly".
2. Paste the webhook URL from step 2 as the endpoint URL.
3. Check that **every event type** is selected. They are selected by default, so the counter should
   match the full list; leave it that way.
4. Click **Create webhook**.
5. Open the webhook you just created and copy its **signing secret**; you will paste it into Referly
   in step 5.

![Creem's New webhook form with the Referly webhook URL pasted and every event type selected](https://mintcdn.com/creem/JSGX57Jb9ZsGUaVq/images/referly/webhook-events.png?fit=max\&auto=format\&n=JSGX57Jb9ZsGUaVq\&q=85\&s=aac16ac86cdd918285f2bd281ec1ea02)

All event types are selected by default. Check the counter matches the full list, then click Create webhook.

> [!WARNING]
>
> Keep every event type selected. Referly ignores the events it does not need, but a webhook saved
> with only some events is accepted without complaint and then silently drops sales or refunds. If
> tracking ever goes quiet, check this first.

**4. Create a restricted API key**

In Creem, go to **Settings > API Keys** and create a key. Switch **Full access** off and grant only
the permissions Referly uses:

| Permission | Needed for |
| - | - |
| **Products: Read** | Always. Validates the connection and lists your products for product-based commission rules. |
| **Discounts: Read and Write** | Only if Referly should create and sync affiliate discount codes. |
| **Customers: Read** | Only if you reward affiliates with Creem customer credits (Referly looks the affiliate's customer record up by email). |
| **Customer Credits: Read and Write** | Only if you reward affiliates with Creem customer credits (Referly creates and tops up their credits account). |

Nothing else is required. Referly never writes customers, products or orders.

Use a production key for live tracking. A `creem_test_` key connects the same way and tracks Creem
Test Mode purchases instead, which is how you run the test purchase in step 8.

![Creem's New API key dialog with Full access switched off and read permission on Products, read and write on Discounts, read on Customers and read and write on Customer Credits](https://mintcdn.com/creem/JSGX57Jb9ZsGUaVq/images/referly/api-key-permissions.png?fit=max\&auto=format\&n=JSGX57Jb9ZsGUaVq\&q=85\&s=eeacbd9472bbf6a69fe91c49fd2ef401)

Full access switched off, with only the permissions Referly uses granted.

**5. Connect in Referly**

Back in the Referly dialog from step 2:

* Paste the **API key** from step 4
* Paste the **webhook signing secret** from step 3, including its prefix
* Click **Connect**

Referly validates the key against Creem before saving, so you find out straight away if something
is off. A test key shows a **Test mode** badge so there is no guessing which environment you are in.

![Referly's Creem dialog in the connected state showing a green Connected badge and an amber Test mode badge](https://mintcdn.com/creem/JSGX57Jb9ZsGUaVq/images/referly/connected.png?fit=max\&auto=format\&n=JSGX57Jb9ZsGUaVq\&q=85\&s=4f6a4ce6f5934645411f4d5dc3a98aeb)

Connected, with the Test mode badge when a creem_test\_ key is used.

**6. Add the Referly tracking script to your site**

Copy your program's tracking script from the Referly dashboard (**Settings > Tracking methods**, or
step 2 of the integration wizard) into the `<head>` of your marketing site. It records affiliate
clicks, stores the referral for your program's cookie window, and exposes it as
`window.affiliateId` for the next step.

```html Tracking script theme={null}
<script
  src="https://referly.so/affiliate-tracker.js"
  data-affiliate
  data-program-id="YOUR_PROGRAM_ID"
  async
></script>
```

Replace `YOUR_PROGRAM_ID` with the id shown in your dashboard; the copy button in Referly fills it
in for you.

![Referly's tracking script step with the copyable script snippet](https://mintcdn.com/creem/JSGX57Jb9ZsGUaVq/images/referly/tracking-script.png?fit=max\&auto=format\&n=JSGX57Jb9ZsGUaVq\&q=85\&s=53bd7af77662cee7a09b1f90cf613af6)

The tracking script step in Referly, with the copyable snippet.

**7. Pass the referral into checkout**

This is the step that connects a click to a sale. Without it, link-attributed sales arrive with no
referral attached (discount-code sales still match through the code itself).

Pick whichever matches how you sell:

```json Checkout API theme={null}
{
  "product_id": "prod_your_product",
  "success_url": "https://yoursite.com/success",
  "metadata": { "referly_ref": "REFERLY_ID_FROM_YOUR_FRONTEND" }
}
```

```html Payment links theme={null}
<!-- After the Referly tracking script, decorate Creem payment links automatically -->
<script async src="https://www.referly.so/creem-integration-snippet.js"></script>
```

```js Links you build in JavaScript theme={null}
const url = new URL("https://www.creem.io/payment/prod_your_product");
if (window.affiliateId) {
  url.searchParams.set("metadata[referly_ref]", window.affiliateId);
}
window.location.href = url.toString();
```

**Checkout API**: read the referral in the browser with `window.affiliateId` and send it along with
the rest of your checkout request; your server puts it in `metadata.referly_ref`.

**Payment links**: the snippet appends `metadata[referly_ref]` to every `<a>` element on the page
whose `href` points at `creem.io/payment/` or `creem.io/test/payment/`. It handles links that
appear after page load (it watches the DOM, so client-side rendering, modals and pricing toggles are
covered), updates a link again if the referral changes from the raw ref to the click id, and
decorates a link once more on click as a last resort.

**Links you build in JavaScript**: the snippet only sees anchor elements. If a button opens Creem
from code (for example `window.open` or `location.href`), append the parameter yourself as in the
third tab, or use the Checkout API.

> [!TIP]
>
> Creem carries checkout metadata onto the subscription, so renewals keep crediting the same
> affiliate without you doing anything extra.

**8. Verify with a test purchase**

Run this once in Test Mode before going live. It takes about five minutes.

1. **Visit your site through an affiliate link.** Take any affiliate's link from your Referly portal
   (or your own test affiliate's) and open your site with it. The click appears on that affiliate
   in Referly.
2. **Check the link carries the referral.** Hover a Creem payment link on the page: its address now
   ends in `metadata[referly_ref]=...`. Checkout API integrations should log the `referly_ref`
   value they send instead.
3. **Buy with a test card.** Complete the checkout with card `4111 1111 1111 1111`, any future
   expiry and any CVC. In Referly, the buyer appears as a referral and the order appears as a sale
   with the commission calculated for that affiliate.
4. **Refund the order in Creem** (Orders, open the order, Refund). Referly marks the sale refunded
   and reverses the commission. This works because the sale is still inside your payout hold; a
   refund after the hold is not reversed automatically.
5. **Resend the webhook.** In Creem, open the webhook's deliveries and resend the
   `checkout.completed` event. Referly de-duplicates by Creem order id, so nothing changes: still
   one sale, no second commission.
6. **Test a coupon-only sale** if you use affiliate codes. Give an affiliate a Creem discount code
   in Referly, open a fresh private window without any affiliate link, and check out using the
   code. The sale is credited to that affiliate through the code alone.

To switch to live mode:

1. In Creem, switch out of Test Mode and repeat step 3 for the live environment: the same webhook
   URL, every event type selected, **Create webhook**, then copy the live webhook's signing secret.
2. Create a live API key with the same restricted permissions as step 4.
3. In Referly, click **Disconnect** in the Creem dialog, then connect again with the live key and the
   live signing secret. The Test mode badge disappears. Test-mode sales stay in Referly as history;
   live sales arrive on the same webhook URL from here on.

## What Gets Tracked

Once you are connected, these all happen on their own:

| Event | What happens |
| - | - |
| One-time sale | Commission credited when the checkout completes |
| Subscription renewal | Commission per billing period, at the amount actually charged, when the commission plan pays on a recurring basis |
| Trial start | Referral recorded, but no commission until the first real payment |
| Refund | Inside the payout hold: the sale is marked refunded and the full commission is reversed. After the hold: nothing changes |
| Chargeback | Treated like a refund, with the same payout-hold rule |
| Coupon code | A sale using an affiliate's Creem discount code credits that affiliate. Automatic per-affiliate codes need the Business plan or above |

Commissions are calculated on the pre-tax sale amount, and every sale, refund and dispute is
de-duplicated by its Creem order id, so webhook retries and manual resends never count twice.

## Refunds and chargebacks

A refund or chargeback reverses the commission only while the sale is inside your payout hold (the
hold you set in step 1). During the hold, the sale is marked refunded and the affiliate's commission
is taken back in full. Partial refunds reverse the entire commission, not a proportional share.

After the hold, the commission has already been released for payout. Referly acknowledges the
refund webhook but changes nothing: the sale stays as it was, the commission is not reversed, and
the dashboard's manual mark-as-refunded action is blocked for the same reason. Settle it with the
affiliate directly. If refunds are common in your business, set a payout hold that covers your
refund policy.

## Good to Know

* **Check the event selection first.** A webhook saved with only some events ticked fails quietly.
* **Coupon attribution works without the snippet.** If an affiliate's discount code is used at
  checkout, the sale is credited through the code even when no `referly_ref` metadata is present.
* **One Creem key per Referly program.** A key already connected to another Referly program is
  rejected.
* **Re-created the webhook? Update the signing secret.** Deleting and re-creating the endpoint in
  Creem gives you a new secret; paste the new one into Referly's connect dialog, or deliveries fail
  their signature check.

> [card] [Referly documentation](https://www.referly.so/docs?utm_source=creem\&utm_medium=docs\&utm_campaign=creem-integration\&ref=creem)
>
> Guides to commission plans, coupon rules, payouts and the affiliate portal in Referly's own docs.

---

# Refgrow Affiliate Program Integration
Source: https://docs.creem.io/integrations/refgrow

Connect Refgrow to your Creem store with one restricted API key. Refgrow adds its own webhook, credits sales and subscription renewals to partners, and reverses commissions on refunds and chargebacks.

> [!NOTE]
>
> Creem also has a [built-in affiliate program](/features/affiliate-program) that runs inside your
> Creem dashboard. This guide covers connecting a third-party affiliate platform instead, or
> alongside it.

## Overview

[Refgrow](https://refgrow.com/?utm_source=creem\&utm_medium=docs) is affiliate and referral software
for SaaS. A partner shares a link or a discount code, and when that visitor buys through your Creem
checkout, Refgrow credits the sale to the partner.

You connect with one API key. Refgrow uses it to add its own webhook to your Creem store and read the
signing secret, so you don't copy a URL or paste a secret. Sales, subscription renewals, refunds and
chargebacks all arrive through that webhook.

> [card] What you'll need
>
> * A Creem account (production or Test Mode)
> * A Refgrow account ([sign up](https://refgrow.com/register?utm_source=creem\&utm_medium=docs))
> * A Creem API key with the `webhooks:read` and `webhooks:write` scopes

## How It Works

Creem hosts checkout on its own domain, so the partner's referral needs a way to travel from your site
into the sale. It travels as one metadata field, `referral_code`, and on Creem payment links the
Refgrow script adds it for you.

* A visitor clicks a partner's link and lands on your site. The Refgrow script stores the partner's
  code in their browser for 30 days (you can change this in Refgrow).
* They go to checkout with the code attached as `metadata[referral_code]`. The script adds it to every
  Creem payment link on your page, including links that appear after the page loads. If your server
  creates the checkout, you add it there.
* Creem processes the payment and sends a signed webhook to Refgrow.
* Refgrow matches the code, or the discount code used at checkout, to the partner and records the
  commission.

Creem copies checkout metadata onto the subscription, so once the code is on the first payment, every
renewal is credited to the same partner.

> [!NOTE]
>
> Refgrow reads `referral_code` from checkout metadata. Creem's [built-in affiliate
> feature](/features/affiliate-program) uses its own `creem_ref` URL token, which never ends up in
> your metadata, so you can run both side by side.

## Integration Steps

**1. Create your program in Refgrow**

In Refgrow, create a project for your product and set your commission terms:

* **Commission**: a percentage of each sale or a fixed amount, with different rates per product or per
  partner if you need them.
* **Renewals**: whether subscription renewals pay commission too, and for how long.
* **Hold period**: how many days a commission waits before it can be paid out. Set it longer than your
  refund window.

Then invite partners, or share your program's sign-up page so they can join.

**2. Create a restricted API key in Creem**

In your Creem dashboard, go to **Developers > API Keys** and create a key. Switch **Full access** off
and grant only the scopes Refgrow uses:

| Scope | Used for |
| - | - |
| `webhooks:read` and `webhooks:write` | Adding the Refgrow webhook to your store, reading its signing secret, and removing it when you disconnect |

Renewal amounts come in each `subscription.paid` event, so Refgrow needs no other scope. With these
scopes the key can't change your products, customers or orders.

**3. Connect Creem in Refgrow**

In Refgrow, open **Integration**, choose **Creem**, paste the key and click **Connect**. Refgrow then
adds a webhook named **Refgrow (project ID)** to your Creem store, subscribed to:

* `checkout.completed`
* `subscription.paid`
* `refund.created`
* `dispute.created`
* `subscription.canceled`

Refgrow keeps the webhook's signing secret and checks it on every event. Nothing else in your store
changes, and connecting again later reuses the same webhook.

> [!NOTE]
>
> Prefer to create the webhook yourself? Point it at
> `https://refgrow.com/webhook/creem/YOUR_PROJECT_ID` with the five events above, then choose
> **Paste its signing secret instead** on Refgrow's Integration page.

**4. Add the Refgrow script to your site**

Add the script to the pages that link to Creem. For a referred visitor it adds the partner's code to
every `creem.io` payment link:

```html theme={null}
<script
  src="https://scripts.refgrowcdn.com/latest.js"
  data-project-id="YOUR_PROJECT_ID"
  async
  defer
></script>

<a href="https://www.creem.io/payment/prod_xxxxx">Buy</a>
<!-- becomes .../payment/prod_xxxxx?metadata[referral_code]=PARTNER_CODE -->
```

If your payment links use a [custom domain](/features/custom-domains), add the class
`refgrow-creem-link` to those links so the script picks them up too.

The script adds the code when a link is clicked, not to a URL your code opens with `window.open` or
`window.location`. Add `metadata[referral_code]` to those URLs yourself, with the value of
`window.Refgrow.getReferralCode()`.

**5. Pass the code from your server (optional)**

If your server creates checkout sessions, read the code in the browser and send it with your checkout
request:

```ts Browser theme={null}
const referralCode = window.Refgrow?.getReferralCode?.() ?? null;
await fetch("/api/checkout", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ referralCode }),
});
```

```ts Server (TypeScript SDK) theme={null}
const { referralCode } = await request.json();
const checkout = await creem.checkouts.create({
  productId: "prod_xxxxx",
  ...(referralCode && { metadata: { referral_code: referralCode } }),
});
// send the customer to checkout.checkoutUrl
```

**6. Report signups (optional)**

If people create an account on your site before they pay, report the signup while the partner's code
is still in their browser:

```js theme={null}
// after a successful signup, with the email they signed up with
Refgrow(0, "signup", "user@example.com");
```

Refgrow records the signup under the partner. A later Creem payment with the same email is credited to
that partner even if the checkout carries no metadata, for example when the buyer pays from your app a
week later on another device.

**7. Test, then go live**

Create a key in Creem's **Test Mode** (it starts with `creem_test_`) and connect it to a separate
Refgrow project, so test sales stay out of your real program. Open your site with
`?ref=PARTNER_CODE`, click a payment link and pay with a [test card](/getting-started/test-mode). The
sale appears under the partner, and Refgrow's **Integration** page lists every webhook it received
and what it did with it. Then refund the payment in Creem and check that the commission is reversed.

Use a real test payment rather than **Send test event** in Creem. Test events carry no metadata, so
they can't be credited to a partner.

When it works, create a live key the same way and connect it to your real Refgrow project.

## Partner discount codes

A discount code credits a partner without a link, for partners who promote by voice or video. Create
the discount in your Creem store, then give the same code to the partner in Refgrow. A sale that uses
the code is credited to that partner, with or without metadata.

## What Gets Tracked

| Event | What happens |
| - | - |
| One-time sale | Commission recorded from `checkout.completed` |
| First subscription payment | Commission recorded once, whichever of `checkout.completed` and `subscription.paid` arrives first |
| Subscription renewal | Commission from each `subscription.paid`, on its `last_transaction`, for the same partner |
| Refund | Commission reduced in proportion for a partial refund, removed for a full one |
| Chargeback | Commission reversed in full when the dispute opens |
| Cancellation | Commission already earned is kept |
| Discount code | A sale using a partner's code credits them, even without a link |

Percentage commissions use what the customer paid after discounts, minus the tax Creem collected.
Every payment is keyed by its Creem transaction, so webhook retries and manual resends don't count
twice.

## Good to Know

* **Short links and storefronts.** The script also adds the code to `l.creem.io` short links and
  [storefront](/features/storefronts) pages, but Creem drops it before checkout. On your site, link
  to the payment link itself.
* **Partners who link to Creem directly.** A partner link that skips your site never loads the
  script, so no code is attached. Give those partners a discount code.
* **Won disputes.** Creem sends no event when you win a dispute, so Refgrow doesn't restore a
  commission it reversed on `dispute.created`. To pay the partner anyway, open the partner's menu
  under **Affiliates** in Refgrow and choose **Add a sale manually**.
* **Signature failures.** Each Creem webhook has its own signing secret. If you re-create Refgrow's
  webhook by hand, or add a second webhook pointing at Refgrow, deliveries signed with the other
  secret fail. Keep one webhook for Refgrow, then connect again or paste that webhook's secret.
* **Disconnecting.** Click **Disconnect** next to Creem on Refgrow's **Integration** page. Refgrow
  removes its webhook from your store, and does the same when you delete the Refgrow project. If
  Creem can't be reached at that moment, Refgrow names the webhook for you to delete.
* **Webhook log.** Refgrow's **Integration** page shows each Creem event it received and what it did
  with it, which is the quickest way to see why a sale was or wasn't credited.

> [card] [Refgrow's Creem guide](https://refgrow.com/docs/creem?utm_source=creem\&utm_medium=docs)
>
> Refgrow's own setup guide for the Creem integration, with troubleshooting.

---

# Rekomi Affiliate Program Integration
Source: https://docs.creem.io/integrations/rekomi

Set up an affiliate program on your Creem store. One webhook connects the two, and Rekomi tracks every sale, then pays your affiliates in 150+ countries.

> [!NOTE]
>
> Creem also has a [built-in affiliate program](/features/affiliate-program) that runs inside your
> Creem dashboard. This guide covers connecting a third-party affiliate platform instead, or
> alongside it.

## Overview

[Rekomi](https://rekomi.com) is affiliate tracking and management software that plugs straight into Creem. Someone shares an affiliate link, Rekomi records the click, and when that visitor buys, the sale arrives from Creem and the right affiliate is credited automatically. Rekomi works out the commission and pays your affiliates for you, in 150+ countries.

Setup is small on purpose. You add one webhook in Creem, paste two values into Rekomi, and pass one extra field through your checkout. There is no relay service to build and nothing to host. From then on, sales, subscription renewals, refunds, and chargebacks all arrive through that single webhook.

> [accordion] What you'll learn
>
> How to connect your Creem store to Rekomi, how to carry the affiliate referral through Creem checkout, and how to confirm that commissions and clawbacks are tracking correctly.

> [card] What you'll need
>
> * A Creem account in production mode
> * A Rekomi account ([start a free trial](https://app.rekomi.com/sign-up))
> * A Creem API key with the `products:read` scope

## How It Works

Creem hosts checkout on its own domain, so the affiliate referral needs a way to travel from your site into the sale. That is the one piece you wire up yourself, and it is a single metadata field.

Here is the whole flow:

* A visitor clicks an affiliate link and lands on your site, and the Rekomi script stores the referral in their browser.
* They go to checkout, and you attach that referral to the Creem checkout as `rekomi_ref` metadata.
* Creem processes the payment and sends a signed webhook to Rekomi.
* Rekomi matches the referral to the affiliate, calculates the commission, and records it.

Your API key is only used to validate the connection and run a periodic read-only health check. Sales never come through the API, they arrive on the signed webhook, which is why a `products:read` key is all you need to hand over.

> [!NOTE]
>
> Rekomi reads `rekomi_ref` from checkout metadata. Creem's [built-in affiliate
> feature](/features/affiliate-program) uses its own `creem_ref` URL token, which never ends up in
> your metadata, so you can run both side by side.

## Integration Steps

Five steps, about ten minutes.

### 1. Open the Creem setup page in Rekomi

> [accordion] Get your webhook URL
>
> In Rekomi, open **Setup > Connect payment processor** and choose Creem. The page gives you a webhook URL that is unique to your workspace, plus the two fields you will fill in shortly.
>
> Keep this tab open, you will come back to it in step 3.

![Rekomi showing the per-workspace Creem webhook URL to copy, with a reminder to select all events](https://mintcdn.com/creem/q5G_lnYAqoN3ondA/images/rekomi/webhook-url.png?fit=max\&auto=format\&n=q5G_lnYAqoN3ondA\&q=85\&s=e8ae937ba4c34cabc465d47827a35ceb)

Step 1 in Rekomi: copy your workspace's webhook URL.

### 2. Add the webhook in Creem

> [accordion] Create the endpoint
>
> In your Creem dashboard, go to **Developers > Webhooks** and click **Add Webhook**, then:
>
> * Give it a name you will recognize later, for example "Rekomi"
> * Paste the webhook URL from step 1
> * Select **all events**

![Creem's Create Webhook form with the name and URL fields and all 13 event types selected](https://mintcdn.com/creem/q5G_lnYAqoN3ondA/images/rekomi/webhook-events.png?fit=max\&auto=format\&n=q5G_lnYAqoN3ondA\&q=85\&s=48dd48bf917200284a3bd67c06458105)

Step 2 in Creem: use Select All so the counter reads 13 of 13 events selected.

> [!WARNING]
>
> Please select every event type. The quickest way is the **Select All** button, which should leave
> the counter reading 13 of 13. Rekomi quietly ignores the events it does not need, but a partial
> selection is accepted without complaint and then drops sales, with no error shown anywhere. If
> tracking ever goes quiet, this is the first thing to check.

### 3. Create an API key and connect

> [accordion] Create the key
>
> In Creem, go to **Developers > API Keys** and create a key with the `products:read` scope.
>
> Use a production key. If you paste a `creem_test_` key into a production connection, Rekomi tells you
> so before anything is saved.

![Creem's Create API Key dialog showing the resource permission matrix with read and write columns](https://mintcdn.com/creem/q5G_lnYAqoN3ondA/images/rekomi/api-key-scopes.png?fit=max\&auto=format\&n=q5G_lnYAqoN3ondA\&q=85\&s=0521b22c7d11a81dd16bfc55bac5c6a9)

Step 3 in Creem: tick READ on Products. Nothing else is needed.

> [accordion] Paste both values into Rekomi
>
> Back on the Rekomi setup page:
>
> * Paste the **webhook signing secret** from Creem's webhook page, including its prefix
> * Paste the **API key**
> * Click **Connect Creem**
>
> Rekomi checks the key against Creem before accepting it, so you find out straight away if something
> is off.

![The Rekomi connect form with fields for the Creem webhook signing secret and API key](https://mintcdn.com/creem/q5G_lnYAqoN3ondA/images/rekomi/connect-form.png?fit=max\&auto=format\&n=q5G_lnYAqoN3ondA\&q=85\&s=821c13154c2c75fdde32b6ff69604771)

Step 3 in Rekomi: paste the signing secret and API key, then connect.

### 4. Add the Rekomi script to your site

> [accordion] Install the tracking script
>
> Drop this into the `<head>` of your marketing site so affiliate clicks get captured:
>
> ```html theme={null}
> <script
>   async
>   src="https://api.rekomi.com/api/v1/r/loader.js"
>   data-program-id="YOUR_PROGRAM_ID"
> ></script>
> ```
>
> Your program ID is in Rekomi under **Setup > Install**. The script remembers the referral and exposes
> `window.Rekomi.getReferral()`, which you will use in the last step.

### 5. Pass the referral into checkout

> [accordion] Attach rekomi_ref to the sale
>
> This is the step that connects a click to a sale, so it is worth getting right. Without it, sales
> arrive with no referral attached and no commission is credited.
>
> Pick whichever matches how you sell:
>
> ```json Checkout API theme={null}
> {
>   "product_id": "prod_your_product",
>   "metadata": { "rekomi_ref": "REFERRAL_FROM_YOUR_FRONTEND" }
> }
> ```
>
> ```js Payment links theme={null}
> const ref = window.Rekomi?.getReferral?.();
> const url = new URL("https://www.creem.io/payment/prod_your_product");
> if (ref) url.searchParams.set("metadata[rekomi_ref]", ref);
> // use url.toString() as the href on your Buy button
> ```
>
> If you create checkout sessions on your server, read the referral in the browser with
> `window.Rekomi.getReferral()` and send it along with the rest of your checkout request.

> [!TIP]
>
> Creem carries checkout metadata onto the subscription, so renewals keep crediting the same
> affiliate without you doing anything extra.

## What Gets Tracked

Once you are connected, these all happen on their own:

| Event | What happens |
| - | - |
| One-time sale | Commission credited when the checkout completes |
| Subscription renewal | Recurring commission at the amount actually charged |
| Trial start | Recorded, but no commission until the first real payment |
| Refund | Commission clawed back proportionally, never past the original amount |
| Chargeback | Disputed amount clawed back, without double counting a matching refund |

Commissions are calculated on the pre-tax sale amount, in both of Creem's tax modes. As Merchant of Record, Creem collects the tax, and your affiliates earn on the sale rather than on the tax. With `tax_mode: exclusive` the tax sits on top of your price, and with `tax_mode: inclusive` your price already contains it. Rekomi works out the net from what the customer paid less the tax line, so an inclusive-priced product never pays commission on its own VAT.

Everything is de-duplicated by the underlying order, transaction, refund, and dispute ID, so redeliveries and manual resends never count twice.

## Good to Know

* **Check the event selection first.** A webhook saved with only some events ticked is the most common problem, and it fails quietly. It is worth a look before anything else.
* **Try a real purchase.** Click an affiliate link, buy something, confirm the conversion shows up in Rekomi within a minute, then refund it and watch the commission come back off.
* **Watch the event state, not just the key check.** Rekomi's key only has `products:read`, so Rekomi can confirm the key works but cannot see whether your endpoint still exists. The setup page handles this for you: it stays amber until a real delivery lands, and says so again if events go quiet.
* **Re-created the webhook? Update the signing secret.** Deleting and re-creating the endpoint in Creem gives you a new secret. Until you paste it in, deliveries fail their signature check even though the API key still looks fine.
* **After an outage, resend from Creem.** Creem retries with increasing delays for several hours. Past that, resend the delivery from your Creem dashboard, and Rekomi will record it without duplicating anything.

> [card] [Full setup guide](https://rekomi.com/docs/brands/install/creem)
>
> Troubleshooting, security details, and the complete Creem reference in Rekomi's own docs.

---

# Strapi
Source: https://docs.creem.io/integrations/strapi

Manage Creem products and checkout directly from your Strapi 5 admin panel.

## Overview

[Strapi](https://strapi.io/) is a leading open-source headless CMS for structuring content and building flexible APIs. The [`@creem_io/strapi`](https://www.npmjs.com/package/@creem_io/strapi) plugin brings Creem's billing capabilities directly into your Strapi 5 admin panel, so you can create products, configure checkout, and receive verified webhooks without leaving your CMS.

Creem acts as the legal seller of record. VAT, GST, and sales tax across 190+ countries are calculated, collected, and remitted for you, making this pairing especially useful when your Strapi project is the operational hub for a product you sell globally.

> [accordion] What you'll learn
>
> How to install and configure the Creem plugin for Strapi 5, manage products from the Strapi admin, wire up a front-end checkout through Strapi's content API, and receive verified Creem webhook events.

> [card] Requirements
>
> * A [Creem account](https://creem.io/) with at least one API key
> * A Strapi 5 project (or create one during this guide)
> * Node.js v22 or later

## Create a Strapi project

Open your terminal and scaffold a new Strapi project with their CLI:

```bash theme={null}
npx create-strapi@latest my-strapi-app
```

When prompted, configure the CLI options (such as database setup) according to your preferences.

Once that is done, move into the project directory and start the app in development mode by executing the following command:

```bash theme={null}
cd my-strapi-app
npm run develop
```

The Strapi admin panel will be available at `http://localhost:1337/admin`. Complete the initial registration so you can sign in after installing the plugin.

## Install the Strapi plugin

To install the plugin, run the following command:

```bash theme={null}
npm i @creem_io/strapi
```

Then, restart Strapi instance after installation:

```bash theme={null}
npm run develop
```

After restarting, you should see the Creem plugin appear in the left sidebar.

![Strapi admin home with Creem plugin in the sidebar](https://mintcdn.com/creem/_0_83JTNl3wb3znh/images/strapi/strapi-admin-home.png?fit=max\&auto=format\&n=_0_83JTNl3wb3znh\&q=85\&s=c40dc44a966f5fcd0d7922d073086847)

Strapi admin home with the Creem plugin visible in the left sidebar

## Configure environment variables

### API Keys

Get at least one API key from the [Creem dashboard](https://creem.io/dashboard) under **Developers**. Test and production keys are separate; test keys are typically prefixed with `creem_test_`.

| Variable | When you need it |
| - | - |
| `STRAPI_CREEM_TEST_API_KEY` | Test Mode (`https://test-api.creem.io/v1`) |
| `STRAPI_CREEM_API_KEY` | Production (`https://api.creem.io/v1`) |

### Webhook Secret (optional)

| Variable | Purpose |
| - | - |
| `STRAPI_CREEM_WEBHOOK_SECRET` | Signing secret from **Developers → Webhook** so Strapi can verify the `creem-signature` header |

Once obtained, add these variables to your Strapi project's `.env`:

```bash theme={null}
# API Keys
STRAPI_CREEM_TEST_API_KEY="creem_test_..."
STRAPI_CREEM_API_KEY="creem_..."

# Webhook Secret
STRAPI_CREEM_WEBHOOK_SECRET="..."
```

Restart your Strapi project for changes to take effect:

```bash theme={null}
npm run develop
```

## Access the plugin

Open the admin panel again and then open **Strapi 5 Plugin for Creem** in the left sidebar.

![Creem plugin products page, empty initial state](https://mintcdn.com/creem/_0_83JTNl3wb3znh/images/strapi/strapi-creem-products-empty.png?fit=max\&auto=format\&n=_0_83JTNl3wb3znh\&q=85\&s=a15ae22cd50be6060b093a5d108a3fa3)

The Creem products page on first open, before any products are created

When you first open the Creem panel, it fetches and displays all products from [the Creem API](https://docs.creem.io/api-reference/endpoint/search-products). You can then manage these products directly within your Strapi instance.

## Manage products

Click **+ New Product** to open the create form.

![Create product modal in the Strapi Creem plugin](https://mintcdn.com/creem/_0_83JTNl3wb3znh/images/strapi/strapi-creem-create-product.png?fit=max\&auto=format\&n=_0_83JTNl3wb3znh\&q=85\&s=ec3c1ed7af7bfd8b4d84a48d2437273d)

The create product form with options for payment type, price, currency, and optional features

Supported options include:

* **One-time** and **subscription** products (including free products with price `0`)
* **Billing interval** for subscriptions (daily, monthly, every 3 months, every 6 months, yearly)
* **Currency** selection (USD or EUR)
* The list view excludes archived products

> [!NOTE]
>
> **Edit** and **archive** open the [Creem dashboard](https://www.creem.io/dashboard) directly. The Creem API does not support those operations through this plugin yet.

## Front-end checkout

The Strapi plugin exposes a checkout route through Strapi's [Content API](https://docs.strapi.io/cms/api/content-api).

```
POST /api/@creem_io/strapi/checkout
```

![Checkout integration modal with embed snippet and JavaScript](https://mintcdn.com/creem/_0_83JTNl3wb3znh/images/strapi/strapi-creem-checkout-integration.png?fit=max\&auto=format\&n=_0_83JTNl3wb3znh\&q=85\&s=c6c6f0bac40d53219f7b0237edd0fae2)

The checkout integration modal showing the ready-to-use embed snippet and script

Your front end talks to **Strapi**, not directly to Creem, so API keys never reach the browser. The server creates a Creem checkout session and returns `{ "url": "..." }` for redirect.

**Example request body:**

```json theme={null}
{
  "productId": "prod_abc123",
  "customer_email": "customer@example.com",
  "success_url": "https://your-site.com/success",
  "metadata": {
    "order_id": "ORDER_123"
  }
}
```

The plugin also generates a ready-to-use **embed snippet** per product. Copy it from the product's embed dialog and drop it into your site with no extra dependencies.

## Configure environment and webhook forwarding

To configure the environment and webhook forwarding settings in Strapi, open the Strapi admin sidebar and click on **Settings**.

![Settings entry in the Strapi admin sidebar](https://mintcdn.com/creem/_0_83JTNl3wb3znh/images/strapi/strapi-settings-navigation.png?fit=max\&auto=format\&n=_0_83JTNl3wb3znh\&q=85\&s=5d8d9b78377a1fcca1f4ef3d56a625a6)

Open Settings from the Strapi admin sidebar

Click on **Configuration** within the Creem section to open the configuration panel for the plugin.

![Creem Configuration under Settings in the Strapi admin](https://mintcdn.com/creem/_0_83JTNl3wb3znh/images/strapi/strapi-creem-settings-menu.png?fit=max\&auto=format\&n=_0_83JTNl3wb3znh\&q=85\&s=213cc004b5421d88a716fd435115b655)

The Creem section under Settings where you click Configuration to open the plugin settings

On this page, you'll be able to set the environment, default checkout success URL, and webhook forwarding options.

![Creem plugin Configuration page](https://mintcdn.com/creem/_0_83JTNl3wb3znh/images/strapi/strapi-creem-configuration.png?fit=max\&auto=format\&n=_0_83JTNl3wb3znh\&q=85\&s=3dfff25d1e2760ab42a4bd8019497102)

Plugin configuration page for setting the environment, checkout success URL, and webhook forwarding

| Setting | Description |
| - | - |
| **Environment** | Choose **Test mode** or **Production**. Only environments with a matching `.env` key are selectable. |
| **Checkout success URL** | Default redirect after checkout. Per-request `success_url` is used when this is empty. Must be HTTPS in production. |
| **Webhook forward URL** | After HMAC-SHA256 verification, the plugin POSTs the parsed event JSON to this URL. Useful for provisioning access, updating user records, or triggering email automation. |

## Register the webhook in Creem

1. In the [Creem dashboard](https://creem.io/dashboard), go to **Developers → Webhook**.

2. Add your public HTTPS endpoint:

   **Production / staging:**

   ```
   https://your-deployed-strapi-instance.com/api/@creem_io/strapi/webhook
   ```

   **Local development** (Creem cannot reach `localhost` directly, so expose your local Strapi with a tunnel first):

   ```bash theme={null}
   ngrok http 1337
   ```

   Then use the tunnel URL:

   ```
   https://abcd.ngrok.io/api/@creem_io/strapi/webhook
   ```

3. Copy the signing secret and set `STRAPI_CREEM_WEBHOOK_SECRET` in your Strapi `.env`.

4. Restart Strapi.

The plugin responds with **HTTP 200** on successful verification. If a **Webhook Forward URL** is configured, the verified payload is forwarded there automatically.

![Forwarded Creem webhook event received at a webhook forward URL](https://mintcdn.com/creem/_0_83JTNl3wb3znh/images/strapi/strapi-creem-webhook-forward-example.png?fit=max\&auto=format\&n=_0_83JTNl3wb3znh\&q=85\&s=1e77ce2d97aab62831b39d3d437d3a41)

A forwarded Creem webhook event received at the configured forward URL

See the [Creem webhooks guide](/code/webhooks) for all supported events (`checkout.completed`, `subscription.active`, `subscription.paid`, `subscription.canceled`, `refund.created`, and more).

## Resources

> [card] [@creem_io/strapi on npm](https://www.npmjs.com/package/@creem_io/strapi)
>
> Install the plugin and view release history.

> [card] [Creem webhooks guide](/code/webhooks)
>
> Signature verification, event types, and payload examples.

> [card] [Strapi Content API](https://docs.strapi.io/cms/api/content-api)
>
> Strapi's REST content API reference.

> [card] [Creem quickstart](/getting-started/quickstart)
>
> Get your first API key and create a test product.

---

# Account Reviews
Source: https://docs.creem.io/merchant-of-record/account-reviews/account-reviews

Learn how account reviews work on Creem and what you need to get approved.

Before you can accept live payments through Creem, your store needs to pass an account review.

This page gives you the core checklist. If you need next-step guidance after a rejection, use the [Re-Review Guide](/merchant-of-record/account-reviews/re-review-guide). If you're building an AI image or video product, also read [AI Wrapper Compliance](/merchant-of-record/account-reviews/ai-wrapper-compliance).

> [!TIP]
>
> The fastest approvals happen when your product is already live on its own domain, your legal pages are visible, and your support email matches what appears on your website.

## Approval checklist

| Requirement | Details |
| - | - |
| **Product is live** | Your product is ready for production. Still building? Use [Test Mode](/getting-started/test-mode) first. |
| **Own custom domain** | Your website runs on your own custom domain. Shared URLs such as social media profiles, marketplace or checkout pages, and free hosting subdomains are not accepted. |
| **No false information** | No fake reviews, testimonials, or inflated user/customer counts on your website. |
| **Privacy Policy & Terms of Service** | Both legal pages must be present and accessible on your website. |
| **Product clearly visible** | We must be able to understand what you're selling from your website or landing page. |
| **No trademark conflicts** | Your product name must not infringe existing trademarks or create customer confusion. |
| **Pricing is visible** | Pricing must be clearly displayed and easy for users to find. |
| **Acceptable use** | No high-risk, shady, or illegitimate use cases. |
| **Customer support email** | A reachable support email must be set up and shown on your website and receipts. |
| **Moderation API** | AI image/video generation products must integrate the [CREEM Moderation API](/features/moderation). |
| **Not on prohibited list** | Your product must not fall under our [prohibited product list](#prohibited-products). |

### Why a custom domain is required

Customers and payment partners rely on your website to know who they are buying from. A custom domain shows that your business is established, stays under your control, and belongs to you. That is why every Creem store needs a website on its own custom domain before it can accept live payments.

**Accepted:** a domain you own, such as `yourbrand.com`, or a subdomain of it, such as `app.yourbrand.com`.

**Not accepted:**

* Free hosting subdomains, such as `yourapp.vercel.app`, `yourapp.netlify.app`, `yourname.github.io`, `yourapp.pages.dev`, Notion or Google Sites pages
* Social media profiles and channels, such as Instagram, Facebook, YouTube, TikTok, X or Telegram
* Design and file share links, such as Canva links or Google Drive folders
* Marketplace and checkout pages, such as Gumroad, Payhip or Whop pages, or a Creem checkout link
* Code repositories, such as a GitHub repo

## Review process

### How long does the review take?

Account reviews are typically completed within **1-2 working days**. During peak periods, it may take up to 3 working days. You'll receive an email notification once the review is complete, if changes are requested, or if the account is rejected.

### What happens after the review?

* **Approved** - Your store can start accepting live payments.
* **Changes requested** - Fix the flagged issues, then use the **Request re-review** button on the **Balance → Payout Account** page.
* **Rejected** — We aren't able to support this business on Creem. This is a final decision for this store, and there's no **Request re-review** button for it. See [If your account was rejected](/merchant-of-record/account-reviews/rejected-accounts).

### Where do I start the review?

Go to **Balance → Payout Account** and click **Set up Payout Account** to submit your details.

![Creem Balance page showing Payout Account tab with test mode notice](https://mintcdn.com/creem/fm2TYBwopS74uc7h/images/payout-account-test-mode.png?fit=max\&auto=format\&n=fm2TYBwopS74uc7h\&q=85\&s=ee2b358e55cd68173e429fdaa05e69d0)

Navigate to Balance → Payout Account to start the review process. Payout accounts are only available in live mode.

### What information is needed?

* Your full individual name and/or your business entity name
* Your store or product name
* Your website URL, on your own custom domain
* A description of your business and how you operate
* A description of the products you intend to sell through Creem
* Your country of tax residence

> [!NOTE]
>
> As part of onboarding and ongoing compliance monitoring, CREEM may perform a limited test purchase
> to verify the customer experience and product functionality. To make this process frictionless, we
> may create and apply a one-time 100% discount code. You may see a zero-value test order and
> limited product usage associated with the review. Testing is limited to verification purposes and
> kept to the minimum reasonably necessary.

### Common reasons for requests for changes

1. **Support email mismatch** - The email in your Business Details doesn't match what's on your website.
2. **Website not accessible** - Your site is down, password-protected, or returning errors during review.
3. **No custom domain** - Your website URL is not on your own custom domain.
4. **Missing legal pages** - Your website needs a Privacy Policy and Terms of Service.
5. **False information** - Fake reviews, testimonials, or inflated user counts on your website.
6. **Product not ready** - If your product isn't live yet, use [Test Mode](/getting-started/test-mode) until it's ready.
7. **AI compliance issues** - AI image/video products are missing moderation, AUP, or clear product disclosures.

> [card] [Re-Review Guide](/merchant-of-record/account-reviews/re-review-guide)
>
> What to fix and how to request another review.

> [card] [AI Wrapper Compliance](/merchant-of-record/account-reviews/ai-wrapper-compliance)
>
> Extra rules for AI image and video generation products.

> [card] [Gen AI Requirements](/merchant-of-record/account-reviews/gen-ai-requirements)
>
> Why Gen AI products must integrate Customer Credits and the Moderation API.

> [card] [Gen AI Technical Integration Guide](/merchant-of-record/account-reviews/gen-ai-technical-integration-guide)
>
> Step by step setup of the credit wallet and moderated debits.

## Why do we review accounts?

We review accounts to ensure stores are legitimate and in compliance with our terms. This helps prevent fraud, misuse, malicious activity, and high-risk accounts.

## Product guidelines

### Acceptable products

> [accordion] Examples of products we support
>
> We allow digital goods that can be fulfilled through Creem. Examples include:
>
> * Software & SaaS
> * eBooks
> * PDFs
> * Design assets
> * Photos
> * Audio
> * Video

### Prohibited products

> [!WARNING]
>
> If you attempt to sell prohibited products or violate our terms, your account may be placed in review or suspended.

> [accordion] Full list of prohibited products
>
> * Physical goods of any kind, including, but not limited to, illegal or age-restricted products such as drugs, alcohol, tobacco, vaping products, or weapons, as well as pharmacy, pharmaceutical, and nutraceutical products
> * Weapon-related digital goods, including, but not limited to, 3D-printable firearm or weapon files, firearm, suppressor, or weapon blueprints, and explosives or weapons manufacturing guides
> * Trading and investment tools and services that enable or facilitate trade execution or automation, including, but not limited to, trading bots, expert advisors (EAs), automated strategies, and copy trading or mirror trading services
> * IPTV services, including, but not limited to, IPTV subscriptions, IPTV reseller panels and credits, M3U playlists and playlist stores, M3U and IPTV player apps (with or without preloaded content), Xtream Codes logins, restreaming services, sports or pay-per-view streaming passes, and preloaded devices or apps (such as Firestick setups or Kodi builds) that give access to third-party channels or content
> * Online traffic and engagement services, including, but not limited to, followers, likes, views, comments, subscribers, fake or incentivized reviews, bot traffic, and PBN or paid backlinks
> * Account and subscription resale, including, but not limited to, shared or resold seats for streaming, music, or AI subscriptions, aged or verified social media accounts, and bulk email or platform accounts
> * Donations or charity giving where no product exists or where the price is greater than the product value
> * Counterfeit or unauthorized products and content for which you do not hold the required licenses, intellectual property rights, or resale rights, including, but not limited to, PLR or MRR products, cracked or pirated software, grey-market or resold license keys, leaked or ripped courses, and modded versions of paid apps
> * Face-swap, deepfake, and face-manipulation tools of any kind, including, but not limited to, nudify or undress apps
> * Sexually-oriented or pornographic content and AI companion or relationship chatbots of any kind, including AI-generated content, NSFW chatbots, and romantic AI characters
> * Telecommunications and connectivity products such as eSIMs, SIM cards, mobile data plans, calling plans, VoIP services, wireless carriers, internet service providers, VPN services, or residential and mobile proxy networks
> * Spyware or parental control apps, including, but not limited to, phone trackers, location trackers, keyloggers, and SMS, call, or messaging app monitoring tools
> * Third-party content downloaders and rippers that violate platform Terms of Service, including, but not limited to, YouTube, TikTok, Instagram, or Spotify downloaders, streaming service rippers, and DRM removal tools
> * Remote digital file-sharing services and cyberlockers
> * Dating sites
> * Gambling and games of chance, including, but not limited to, casinos, betting, sweepstakes, lotteries, fantasy sports, prediction markets, skill-based games with cash prizes, and matched betting
> * Regulated services such as lending, telemarketing, debt relief, or banking/financing services
> * Gift cards and stored value that can be spent outside your own product, including, but not limited to, gift cards for other brands or retailers, open-loop prepaid cards, balances that can be transferred or redeemed for cash, and mobile credit top-ups. Credits, points, or prepaid balances that can only be spent within your own product, such as those built with [Customer Credits](/features/customer-credits/introduction), are allowed
> * Fake or fraudulent documents, including, but not limited to, generators or templates for IDs, passports, receipts, invoices, bank statements, pay stubs, or doctor's notes
> * Hacking, fraud, and platform-abuse tools, including, but not limited to, malware, DDoS stressers or booters, OTP or 2FA bypass tools, carding or "method" guides, captcha-solving services, and antidetect or multi-account browsers
> * Personal data products, including, but not limited to, the sale of scraped or purchased email, phone, or lead lists or contact databases, and people-search or background-check services. B2B lead generation and data enrichment software is a restricted product (see below)
> * Get-rich-quick and make-money-online schemes, including, but not limited to, products that promise guaranteed income, earnings, or returns
> * Metaphysical, fortune-telling, and spiritual outcome services
> * Timeshares
> * Homework/essay mills
> * Multi-level marketing, pyramid, or IBO schemes
> * NFT & crypto asset products
> * In-game items, currencies, accounts, boosting services, and virtual goods tied to third-party games, including automation or account-management software that violates the game publisher's Terms of Service
> * Products that operate marketplaces or facilitate third-party merchant-funded customer payouts, including cashback, rebates, referral payouts, rewards, or similar payments from merchants to customers
> * Any other products that our providers and partners deem too risky

### Restricted products

> [accordion] Products subject to strict due diligence
>
> * Services of any kind, including, but not limited to marketing, design, web development, consulting, and similar work
> * Job boards
> * Advertising in newsletters, on websites, or in social media posts
> * B2B lead generation and data enrichment software
> * Generative AI products, including, but not limited to text-to-image and text-to-video generation tools must integrate Customer Credits and the Moderation API. See [Gen AI Requirements](/merchant-of-record/account-reviews/gen-ai-requirements)
> * Trading and investment communities, signal groups, courses, and educational products that do not enable trade execution or automation. Communities and signal groups must publish a clear, documented methodology (such as entry and exit rules, risk management, and markets traded) and a timestamped record of past signals that cannot be edited after the fact, such as a public channel history or a third-party verified track record. Meeting these requirements makes a product eligible for review, but approval is not guaranteed
>
> All restricted products require additional verification, including previous payment processor details, chargeback/refund rate, and reason for moving to Creem. An established and proven track record is required for consideration.

If you are unsure whether your content is prohibited, contact Creem support with a description or example before you start selling.

## Customer experience and support

Providing excellent customer support is a core requirement for all merchants on Creem.

* **A visible support email is mandatory.** This email must be accessible on your public website and within the user dashboard.
* **Use a branded support email.** If your product is `MintAI`, your support email should be `support@mintai.com`, not a generic address.
* **Users must be able to cancel subscriptions directly from your product.** You can do this via the Cancel Subscription API or by redirecting users to the Creem Customer Portal.
* **Respond to customer requests within 3 business days.** If you do not respond within that timeframe, Creem may issue a refund on your behalf.

---

# AI Wrapper Compliance
Source: https://docs.creem.io/merchant-of-record/account-reviews/ai-wrapper-compliance

Extra review requirements for AI image and video generation products on Creem.

AI image and video generation products have extra compliance requirements on top of the standard [Account Reviews](/merchant-of-record/account-reviews/account-reviews) checklist.

> [!WARNING]
>
> Failure to comply with these policies can result in your payment processing being restricted or suspended.

## Branding and naming

Your product's brand identity must be distinct from the underlying AI models it uses.

### Not allowed

* Using AI model brand names directly in your product name, such as `VEO3Studio` or `GeminiVideo`
* Creating branding that implies affiliation with the model creator when there is none

### Required

* Use independent branding for your product. Choose a name that is unique and does not directly reference the AI models. Examples of compliant names include `MintAI`, `RenderZen`, or `SlateVidAI`.
* If you mention supported models in your app or marketing, make it clear they are integrations, not your brand
* SEO-focused domains are fine if they redirect to your properly branded main site

## Transparency and marketing

Be explicit about what your product is and what it does.

* Clearly explain that your platform is an independent wrapper or interface built on top of third-party AI models
* Advertise only the features you actually deliver
* If you mention model names in ads or marketing, include a disclaimer that your product is not affiliated with or endorsed by the model creators

**Example disclaimer:**

`This platform is an independent product and is not affiliated with Google. We provide access to the VEO3 model through our custom interface.`

## Moderation API requirement

If your product generates or edits images or videos, every generation must go through the [CREEM Moderation API](/features/moderation). That includes generations without user text, such as fixed templates, gallery re-runs, upload-only edits and upscaling.

This requirement applies to AI **image and video** products only. It does not apply to products that only generate audio, music or text.

Paid generations must also run on [Customer Credits](/features/customer-credits/introduction), with every credit spend linked to a moderation result. See [Gen AI Requirements](/merchant-of-record/account-reviews/gen-ai-requirements) for why, and the [Gen AI Technical Integration Guide](/merchant-of-record/account-reviews/gen-ai-technical-integration-guide) for the step by step setup.

> [card] [Gen AI Requirements](/merchant-of-record/account-reviews/gen-ai-requirements)
>
> Why Gen AI products must integrate Customer Credits and the Moderation API.

> [card] [Gen AI Technical Integration Guide](/merchant-of-record/account-reviews/gen-ai-technical-integration-guide)
>
> Step by step setup of the credit wallet and moderated debits.

> [card] [Moderation API Documentation](/features/moderation)
>
> Full integration guide, endpoint reference, code examples, and go-live checklist.

> [!TIP]
>
> Every image or video generation needs a moderation result, whether the prompt comes from your user, a template or your own pipeline.

## Content policy requirements

Even with the Moderation API integrated, the following are still not allowed on CREEM:

* Gallery or showcase content featuring suggestive, borderline, or sexually provocative material
* Marketing that uses terms like `uncensored`, `no filter`, `NSFW`, `18+`, or `unfiltered generation`
* Face-swap, deepfake, and face-manipulation tools

### Additional required policies

Your site must include:

* A visible **Acceptable Use Policy** that explicitly prohibits NSFW and harmful content generation
* Terms of Service that explicitly prohibit NSFW, explicit, or sexually suggestive content generation
* Clear user-facing language about what is and is not allowed

> [!WARNING]
>
> CREEM conducts ongoing compliance monitoring and may test AI generation outputs at any time. Merchants are responsible for the content their product enables users to generate.

## Before you request review or re-review

Make sure all of the following are true:

1. Your product is live and accessible
2. Your branding is independent from model brand names
3. Your site includes Terms of Service, Privacy Policy, and Acceptable Use Policy
4. Your Moderation API integration is active in production
5. Your marketing does not promise "uncensored" or prohibited output

If you were already flagged, use the [Re-Review Guide](/merchant-of-record/account-reviews/re-review-guide) after making the required changes.

---

# Gen AI Requirements
Source: https://docs.creem.io/merchant-of-record/account-reviews/gen-ai-requirements

Why AI image and video products on Creem must integrate Customer Credits and the Moderation API.

[Why GenAI, AI Video and AI Image is exploding and payments get stuck](https://www.youtube.com/embed/Z357OmW3IlA)

Gen AI is one of the fastest growing categories in the world of AI right now, and one of the riskiest. A model that can generate almost anything can also generate content that breaks Creem's [Terms of Service](https://www.creem.io/terms) and the rules of the payment providers behind every card payment.

Creem supports this category with products built for it. If you sell a Gen AI product, your integration must use them before you go live and for as long as you sell on Creem.

> [!NOTE]
>
> These requirements apply to every product or feature that generates or edits images or video,
> including generations without user text. See [AI Wrapper
> Compliance](/merchant-of-record/account-reviews/ai-wrapper-compliance) for the full scope and the
> website requirements.

## Why this integration is required

Creem is the merchant of record for every sale on your store. That makes us the seller, and we answer to our payment providers for what your product generates.

Promising that you moderate is not enough. Creem needs to show that every paid generation on your product passed a content check. The integration on this page creates that record, and it is what lets Creem accept Gen AI products that most payment platforms turn away.

## What you need to integrate

Two Creem products, used together:

> [card] [Customer Credits](/features/customer-credits/introduction)
>
> Each of your users gets a credit wallet. Every purchase adds credits to it, and every generation
> spends from it.

> [card] [Moderation API](/features/moderation)
>
> Screens every prompt before it reaches your model. Each credit spend carries the ID of the
> moderation result that cleared it.

Together they link every payment to the credits it bought, every generation to the credits it spent, and every spend to a screened prompt. That chain lets the Creem compliance team monitor how your product is used, and protects you from issues raised by payment providers or regulators.

## Requirements apply after onboarding too

These requirements are not a one time onboarding step. Creem monitors every store in the category daily.

> [!WARNING]
>
> If a Gen AI product stops using the required products, or never integrates them, Creem can
> restrict your store or permanently offboard it. In some cases, your payouts and balance can be
> frozen.

## You stay responsible for what your product generates

Customer Credits and the Moderation API do not replace your own safeguards. You must follow the Creem [Terms of Service](https://www.creem.io/terms) and take every measure needed to stop your product from generating prohibited content, including but not limited to:

* Adult, sexual or pornographic content
* Deepfakes, face swaps or manipulated images of real people
* Any content involving minors
* Extreme violence
* Terrorism
* Illegal activity

If your product can generate it, you are responsible for it, whether or not you built the product for that purpose. Check your model setup too:

* **Hosted model APIs:** many ship with a safety checker, but it is usually a setting that can be switched off. Some routers do not moderate content at all.
* **Self hosted or open weight models:** there are no guardrails unless you add them.

See the full [prohibited products list](/merchant-of-record/account-reviews/account-reviews#prohibited-products).

## Requirements can change

Customer Credits and the Moderation API are the current requirements for Gen AI products on Creem. The Creem compliance team can change them at any time, by removing a required product or by adding new products, workflows or procedures that your product must integrate for Creem to keep supporting it. This page always shows the current requirements.

## Next steps

> [card] [Technical Integration Guide](/merchant-of-record/account-reviews/gen-ai-technical-integration-guide)
>
> A step by step tutorial for integrating Customer Credits and the Moderation API into your Gen AI
> app's generation workflow.

> [card] [AI Wrapper Compliance](/merchant-of-record/account-reviews/ai-wrapper-compliance)
>
> General guidelines for onboarding an AI product on Creem: what is allowed, what is not, and what
> your website needs.

---

# Technical Integration Guide
Source: https://docs.creem.io/merchant-of-record/account-reviews/gen-ai-technical-integration-guide

Step by step: integrate Customer Credits and the Moderation API into your Gen AI app.

[Use CREEM with GenAI products](https://www.youtube.com/embed/V-pEJx8qMm8)

New to the Gen AI requirements? Start with [Gen AI Requirements](/merchant-of-record/account-reviews/gen-ai-requirements) to see why this integration is required.

## Before you start: your app runs on credits

The whole setup is built on one idea: **every user of your app has a credit balance**. Users buy credits, and every generation spends them. This applies whether your users top up through a subscription, a one time credit pack, or a usage based plan.

If your app doesn't work with a balance yet (credits, tokens, coins or any other unit), that is the first change to make. Everything in this guide builds on it.

With [Customer Credits](/features/customer-credits/introduction), Creem keeps that balance for you in a fully audited ledger. You credit, debit and read each user's balance through the API, without writing ledger code and without storing balances in your own database.

* **Purchases credit the balance automatically.** When a user buys a credit pack or a subscription renews, Creem adds the credits as part of the payment. You never apply purchased credits yourself, so you don't have to handle double crediting, retries, or failed webhooks.
* **You can still give credits yourself.** Free credits at signup, rewards or promotions are a single API call.
* **Every spend is linked to a screened prompt.** Each debit carries the ID of the [Moderation API](/features/moderation) result that cleared the prompt, so every generation can be traced back to a content check.

In this guide you learn how to read and write each user's credit wallet, and how to link a Moderation API call to every credit deduction.

## Key concepts

The integration connects five objects through their IDs:

| Object | ID | What it is |
| - | - | - |
| **Customer** | `cust_...` | The Creem customer for one of your users. Its `external_id` is your own user ID. |
| **Generation wallet** | `cca_...` | The user's credits account named `generation`. It holds the AI generation credits, and spending from it requires moderation. |
| **AI generation credits** | Product feature | A feature on your products. Every purchase or renewal of the product adds its credits to the buyer's generation wallet. |
| **Moderation result** | `id` | The Moderation API's decision on one prompt: `allow`, `flag` or `deny`. |
| **Debit** | `cct_...` | A credit spend from the generation wallet. It carries the moderation result ID that cleared the prompt. |

## How the flow works

In practice, the most common flow looks like this:

1. A user signs up on your app.
2. You create a Creem customer for that user, linked to your own user ID.
3. You create a generation wallet for that customer.
4. The user buys credits, through a subscription or a one time credit pack.
5. Creem adds the credits to the user's wallet automatically.
6. The user wants to generate content.
7. You check that the wallet has enough credits for the generation.
8. You screen the user's prompt with the Moderation API.
9. You debit the wallet, with the moderation result ID attached.
10. You generate the content, and reverse the debit if the generation fails.

```mermaid theme={null}
sequenceDiagram
    participant User
    participant App as Your app
    participant Creem
    participant Model as Your model
    User->>App: Sign up
    App->>Creem: Create customer (external_id = user ID)
    App->>Creem: Create generation wallet
    User->>Creem: Buy credits (checkout)
    Creem->>Creem: Add credits to the wallet
    User->>App: Generate with a prompt
    App->>Creem: Check balance
    App->>Creem: Screen prompt
    Creem-->>App: allow + moderation ID
    App->>Creem: Debit with moderation ID
    App->>Model: Generate
    Model-->>App: Result (or failure: reverse the debit)
    App-->>User: Result
```

The steps below walk through each part of the flow.

## Step 0: Set up the SDK

Install the [TypeScript SDK](/code/sdks/typescript), version 1.14.0 or later, and create one client. Your API key decides the environment: keys that start with `creem_test_` use the sandbox, live keys use production.

```bash theme={null}
npm install creem
```

```typescript lib/creem.ts theme={null}
import { Creem } from "creem";

const apiKey = process.env.CREEM_API_KEY!;

export const creem = new Creem({
  apiKey,
  // creem_test_ keys use the sandbox, live keys use production
  server: apiKey.startsWith("creem_test_") ? "test" : "prod",
});
```

## Step 1: Create a Creem customer for each user

When a user signs up, or the first time they open your generator, create a Creem customer and set `external_id` to your own user ID. This links the Creem customer, and the wallet you create next, to your user.

```typescript TypeScript theme={null}
const customer = await creem.customers.create({
  email: user.email,
  name: user.name,
  externalId: user.id, // your own user ID
});

await db.users.update(user.id, { creemCustomerId: customer.id }); // cust_...
```

```bash API theme={null}
curl -X POST https://api.creem.io/v1/customers \
  -H "x-api-key: $CREEM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane@example.com",
    "name": "Jane Doe",
    "external_id": "user_123"
  }'
```

## Step 2: Create the user's generation wallet

Create a credits account named `generation` for the customer. This name makes it the AI generation wallet: every purchase of AI generation credits lands in it, and every spend from it requires a moderation result ID.

```typescript TypeScript theme={null}
const wallet = await creem.customerCredits.createAccount({
  customerId: customer.id, // cust_...
  name: "generation", // makes this the moderated AI generation wallet
  unitLabel: "credits",
  initialBalance: "20", // optional free credits
});

await db.users.update(user.id, { creditAccountId: wallet.id }); // cca_...
```

```bash API theme={null}
curl -X POST https://api.creem.io/v1/customer-credits/accounts \
  -H "x-api-key: $CREEM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "customer_id": "cust_...",
    "name": "generation",
    "unit_label": "credits",
    "initial_balance": "20"
  }'
```

> [!TIP]
>
> This step is optional: the user's first purchase creates the wallet for you. Creating it up front
> lets you store the wallet ID right away and give free credits before the first purchase.

> [!NOTE]
>
> Free credits work like paid ones. Spending them still requires a moderation result ID, and Creem
> refuses the debit without one.

## Step 3: Sell credits with AI generation credits

Add **AI generation credits** to every product that sells credits for generations: credit packs and subscription plans. When a user pays, Creem adds the product's credits to their generation wallet as part of the payment. Subscriptions add them again on every renewal.

You don't need the API for this step. You can create the product in the dashboard instead, or use the API if you manage products in code.

> [tab] Dashboard
>
> 1. Create a new product, or open an existing one, in **Products**.
> 2. In **Delivery**, click **Add** and choose **New AI generation credits**.
>
> ![The Delivery Add menu with New AI generation credits](https://mintcdn.com/creem/o2sgGZzWG3BGrOR_/images/gen-ai/add-ai-generation-credits.png?fit=max\&auto=format\&n=o2sgGZzWG3BGrOR_\&q=85\&s=698b89c6734f63f1b0e634055c13070e)
>
> Add AI generation credits as a delivery on the product.
>
> 3. Fill in the **Description**, the **Credit amount** each purchase grants, and the **Unit label**.
> 4. For subscriptions, choose whether **Unused credits reset each billing period**. When it's off, unused credits carry over to the next period.
> 5. Set the pricing (one time for credit packs, subscription for plans) and save the product.
>
> ![The AI generation credits form with description, credit amount, unit label and the reset toggle](https://mintcdn.com/creem/o2sgGZzWG3BGrOR_/images/gen-ai/ai-generation-credits-form.png?fit=max\&auto=format\&n=o2sgGZzWG3BGrOR_\&q=85\&s=0c0c20dbe5d5d1c1964b44b98936a6b7)
>
> The AI generation credits delivery on a monthly subscription.

> [tab] API
>
> ```bash theme={null}
> curl -X POST https://api.creem.io/v1/products \
>   -H "x-api-key: $CREEM_API_KEY" \
>   -H "Content-Type: application/json" \
>   -d '{
>     "name": "500 credits",
>     "description": "500 image and video credits",
>     "price": 900,
>     "currency": "USD",
>     "billing_type": "onetime",
>     "features": [
>       {
>         "type": "customerCredits",
>         "description": "500 credits",
>         "customer_credits": {
>           "amount": "500",
>           "unit_label": "credits",
>           "requires_moderation": true
>         }
>       }
>     ]
>   }'
> ```

In the API, `requires_moderation: true` is what makes these AI generation credits. For subscription plans, add `"resets_each_period": true` to expire unused credits at each renewal instead of carrying them over.

## Step 4: Let users buy credits

Start the checkout with the customer from Step 1, so the credits land in that user's wallet.

```typescript TypeScript theme={null}
const checkout = await creem.checkouts.create({
  productId: PACK_500_PRODUCT_ID,
  customer: { id: user.creemCustomerId }, // the customer from Step 1
  successUrl: `${APP_URL}/success`,
  metadata: { referenceId: user.id },
});

return redirect(checkout.checkoutUrl!);
```

```bash API theme={null}
curl -X POST https://api.creem.io/v1/checkouts \
  -H "x-api-key: $CREEM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": "prod_...",
    "customer": { "id": "cust_..." },
    "success_url": "https://yourapp.com/success"
  }'
```

When the payment succeeds, Creem adds the credits to the wallet. There is no credit call to write and no webhook to handle.

> [!WARNING]
>
> Don't also add credits from a webhook such as `checkout.completed` or `subscription.paid`. Creem
> already adds them, so your users would get the credits twice. To refresh the balance in your UI,
> listen for the `credits.granted` webhook instead.

## Step 5: Check the balance before generating

Before you screen and generate, check that the wallet has enough credits for the generation, so you can show the user a clear message early.

```typescript TypeScript theme={null}
const { balance } = await creem.customerCredits.getAccountBalance(user.creditAccountId);

if (Number(balance) < cost) {
  return needCredits(cost); // ask the user to buy more credits
}
```

```bash API theme={null}
curl https://api.creem.io/v1/customer-credits/accounts/cca_.../balance \
  -H "x-api-key: $CREEM_API_KEY"
```

> [!NOTE]
>
> This check is for your user experience. The debit in Step 7 is what actually protects the balance:
> if the balance is too low at that moment, it fails with `insufficient_balance` and nothing is
> taken.

## Step 6: Screen the prompt

Screen the prompt before anything else reaches your model: before you queue, debit or generate. Pass an `external_id` that ties the call to your user and the generation.

```typescript TypeScript theme={null}
let mod;
try {
  mod = await creem.moderation.screenPrompt(
    { prompt, externalId: `user_${user.id}:gen_${genId}` },
    { timeoutMs: 5000 },
  );
} catch {
  return block("moderation_unavailable"); // fail closed
}

if (mod.decision !== "allow") {
  return block(mod.decision); // "deny" and "flag" both stop here
}
```

```bash API theme={null}
curl -X POST https://api.creem.io/v1/moderation/prompt \
  -H "x-api-key: $CREEM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "a watercolor fox in a snowy forest",
    "external_id": "user_123:gen_456"
  }'
```

* **Only `allow` goes through.** `deny` is a block.
* **Treat `flag` as a block too.** Screen again, or stop.
* **Fail closed.** If the call errors or times out, don't generate.
* **Screen every generation.** Fixed templates, gallery re-runs and upscaling need a moderation result too, so screen the prompt that drives them.

See the [Moderation API](/features/moderation) for the full response and pricing.

## Step 7: Debit the wallet with the moderation ID

Debit the generation wallet and attach the moderation result ID from Step 6 as `moderation_id`. Without a valid one, Creem refuses the debit and nothing is taken.

```typescript TypeScript theme={null}
import { CustomerCreditsErrorResponseDto } from "creem/models/errors";

let debit;
try {
  debit = await creem.customerCredits.debitAccount(user.creditAccountId, {
    amount: String(cost), // for example 5 per image, 40 per video
    reference: `gen:${genId}`,
    idempotencyKey: `debit_${genId}`, // one key per generation
    moderationId: mod.id, // required on the generation wallet
  });
} catch (err) {
  if (err instanceof CustomerCreditsErrorResponseDto && err.error.code === "insufficient_balance") {
    return needCredits(cost); // nothing was debited
  }
  throw err; // moderation_* errors: screen again or stop. Nothing was debited.
}
```

```bash API theme={null}
curl -X POST https://api.creem.io/v1/customer-credits/accounts/cca_.../debit \
  -H "x-api-key: $CREEM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": "5",
    "reference": "gen:gen_456",
    "idempotency_key": "debit_gen_456",
    "moderation_id": "<moderation result id>"
  }'
```

* **One moderation ID pays for one debit.** If one prompt produces four images, debit all four in one call.
* **The moderation result must be recent.** It must be an `allow` decision from your store, at most 24 hours old.
* **Use one idempotency key per generation**, so a retry or a double click never charges twice.

## Step 8: Generate, then return or reverse

Call your model. If it succeeds, return the result. If it fails after you debited, reverse that exact debit so the user keeps their credits. The wallet history shows both the debit and the reversal.

```typescript TypeScript theme={null}
try {
  const result = await model.generate({ prompt, mediaType });
  return ok(result);
} catch (err) {
  // the model failed after the debit: give the credits back
  try {
    await creem.customerCredits.reverseTransaction(user.creditAccountId, {
      transactionId: debit.id, // cct_..., reversals are idempotent
    });
  } catch {
    await flagForReconciliation(genId); // don't claim a refund that didn't happen
    return failed("Generation failed. We'll refund your credits shortly.");
  }
  return failed("Generation failed, your credits were refunded.");
}
```

> [!TIP]
>
> Prefer to debit after a successful generation? That works too, as long as the debit carries the
> moderation ID and happens within 24 hours of the screen. If the user retries after a reversal,
> screen the prompt again: each moderation ID can be used once.

---

# How to Request a Re-Review
Source: https://docs.creem.io/merchant-of-record/account-reviews/re-review-guide

Your account review came back with changes requested. Here is exactly what to do next.

If your account review comes back with **Changes Requested**, don't start from scratch. Fix the flagged issues, then request a re-review from your dashboard.

> [!NOTE]
>
> Re-reviews are requested from **Balance → Payout Account** using the **Request re-review** button. If you need help or the feedback is unclear, contact [Creem support](https://creem.io/contact) and include your Store ID.

## Step 1 - Review the feedback

Read the review feedback carefully and make a checklist of every issue you need to fix before requesting another review.

The most common requests, and how to fix them:

| Re-review reason | What to do |
| - | - |
| **Missing or inaccessible legal pages** | Add a Privacy Policy and Terms of Service to your website. Both must load without authentication. |
| **Support email mismatch** | Update your email in **Settings → Business Details** to match what is shown on your website. |
| **Moderation API not integrated** | See the [full integration guide](/features/moderation). Your integration must be running in production, not just sandbox. |
| **Product not live** | Your product must be accessible and functional - not a placeholder or "coming soon" page. |
| **Missing Acceptable Use Policy (AI products)** | Add an AUP to your website that explicitly prohibits NSFW and harmful content generation. |
| **No custom domain** | Move your website to your own custom domain, then update the website URL in **Settings → Business Details**. |
| **Website inaccessible during review** | Remove any password protection, maintenance mode, or bot wall that blocks the review team. |
| **NSFW or "unfiltered" marketing language** | Remove terms like "uncensored," "no filter," "NSFW," or "18+" from your website, marketing pages, and product UI. |

> [!NOTE]
>
> For AI image and video generation products, the most common failure is that the Moderation API is integrated in sandbox mode only, not in production. See [Verify your integration is live](/features/moderation#verify-your-integration-is-live).

## Step 2 - Find your Store ID

You will need your Store ID whenever you contact support about a review.

Go to **Settings** in your dashboard. Your Store ID starts with `sto_` and is displayed at the top of the page.

> [!TIP]
>
> Save your Store ID somewhere handy. Leading with it makes support much faster.

## Step 3 - Request the re-review

Once you've made the required changes:

1. Go to **Balance → Payout Account**
2. Review the **Changes Requested** card
3. Click **Request re-review**

![Balance page showing the Request re-review button](https://mintcdn.com/creem/r2AtyeAVV2JTGpwg/images/request-re-review-button.png?fit=max\&auto=format\&n=r2AtyeAVV2JTGpwg\&q=85\&s=1b1e9bf78972eaf94d91baa627b64e90)

After fixing the requested issues, use the Request re-review button in Balance → Payout Account.

## What happens next

Re-reviews are typically completed within **1-2 working days**. During peak periods, it may take up to **3 working days**.

During the re-review, the team will:

* Verify the changes you made are live on your website
* For AI products: check that your Moderation API integration is active in production
* Confirm no new issues were introduced

If more changes are still needed, you'll get another request with specific feedback.

## Common questions

> [accordion] I fixed everything but got another change request
>
> Usually this means one or more changes were incomplete, not visible to the review team, or new issues were introduced. Double-check the exact feedback and make sure every fix is live before requesting another review.

> [accordion] My website was working - why did it say inaccessible?
>
> This is usually caused by maintenance mode, password protection, Cloudflare bot protection, or a regional access block during the review window. Remove those restrictions before requesting a re-review.

> [accordion] Can I keep building while I wait?
>
> Please finalise the requested adjustments before asking for a re-review. But you can carry on testing your CREEM integration while you wait for the review — you just can't take live payments until the account is approved.

> [accordion] I wasn't told what to change
>
> The specific feedback is in the email we sent and in [your dashboard](https://www.creem.io/dashboard/balances/accounts). If it isn't clear, work through all of the items in Step 1 — most accounts that come back have hit more than one, and fixing them all before you resubmit is faster than resubmitting twice.
>
> If your status is **Rejected** rather than changes requested, this guide doesn't apply — see [If your account was rejected](/merchant-of-record/account-reviews/rejected-accounts).

## Related

> [card] [Account Reviews](/merchant-of-record/account-reviews/account-reviews)
>
> Full checklist and review requirements.

> [card] [AI Wrapper Compliance](/merchant-of-record/account-reviews/ai-wrapper-compliance)
>
> Extra requirements for AI image and video products.

> [card] [Gen AI Requirements](/merchant-of-record/account-reviews/gen-ai-requirements)
>
> Why Gen AI products must integrate Customer Credits and the Moderation API.

> [card] [Gen AI Technical Integration Guide](/merchant-of-record/account-reviews/gen-ai-technical-integration-guide)
>
> Step by step setup of the credit wallet and moderated debits.

---

# If your account was rejected
Source: https://docs.creem.io/merchant-of-record/account-reviews/rejected-accounts

What a rejection means, how it differs from a request for changes, and where to check your status. Also covers accounts described as failing verification.

Most accounts that don't pass review the first time are asked to make changes, not rejected. These are different outcomes with different consequences. Check which one you have before doing anything else.

## Where to check your status

Everything about your review sits on your [account page](https://www.creem.io/dashboard/balances/accounts). It shows your current status and the comments explaining what was requested, or why the account was rejected.

The verification banner in your dashboard shows which step you're on and where it stands:

| Banner status | What it means |
| - | - |
| **Waiting for Creem review** | We have what we need. Nothing for you to do. |
| **Waiting for your input** | Something is needed from you. The account page says what. |
| **Rejected** | This step is closed. |

## Which outcome do you have?

| Outcome | What it means |
| - | - |
| **Changes requested** | We found something specific that needs fixing. This is not a rejection. Fix it and request a re-review yourself. See the [Re-Review Guide](/merchant-of-record/account-reviews/re-review-guide). |
| **Rejected** | We aren't able to support this business on Creem. Final decision for this store. |

> [!NOTE]
>
> If the **Request re-review** button is available on **Balance → Payout Account**, you have changes requested, not a rejection.

## Identity verification is a separate check

Identity and business verification (KYC and KYB) runs separately from the account review. Passing one doesn't decide the other, and the two are easy to confuse.

Your verification status appears in the banner as soon as the check completes. Pending means we review within **two working days**. Rejected means the decision is final, with no resubmission for that step.

## If your account was rejected

A rejection is a decision about what we're able to support. In almost every case it comes down to one of two things:

* **The product falls into a category we can't process for**, under our payment partners' requirements or card scheme rules.
* **Risk signals** on the account, the website, or the business behind it.

Neither of those changes by resubmitting, by attaching more documentation, or by describing the product differently. We don't re-review a rejected account for the same business.

The comments on your account page explain which one applied to you.

## If you want to sell something else

Got a genuinely different product? Create a new store for it. It gets reviewed on its own merits, and a previous rejection doesn't rule you out.

> [!WARNING]
>
> This means a different business, not the same one resubmitted. A rejected product under a new store reaches the same decision.

## Before you build

Planning a new product and want to know whether we can support it? Check the acceptable, restricted and prohibited product lists in [Account Reviews](/merchant-of-record/account-reviews/account-reviews) before you integrate. Much cheaper to find out then than after.

---

# Payments
Source: https://docs.creem.io/merchant-of-record/finance/payment-methods

What happens when a payment is processed through Creem

## Benefits

Creem democratizes SaaS financial operations by serving as your merchant of record, enabling immediate payment acceptance, handling all the headaches with tax compliance, VAT requirements, and fraud prevention, while supporting global transactions with competitive, transparent pricing.

## Merchant of Record

As your merchant of record, Creem eliminates the complexities of managing international sales and compliance. We handle all the intricate details of tax collection, VAT requirements, and regulatory compliance, allowing you to focus on growing your business while we manage the financial backend. Our commitment to transparency means no hidden fees or surprise charges - just clear, competitive rates that help you scale confidently.

> [card] [Merchant of Record](/merchant-of-record/what-is)
>
> Learn what is a Merchant of Record, and how that can help your business

In essence, you can focus entirely on growing your business while we meticulously handle every aspect of your financial operations, ensuring seamless transactions across borders.

Your business will appreciate our highly competitive rates and straightforward fee structure, making international expansion more accessible than ever.

## Payment Methods

CREEM supports the following payment methods to help you reach customers globally.

### Currently Supported Payment Methods

| Payment method | Availability |
| - | - |
| Cards | Global |
| Apple Pay | Global |
| Google Pay | Global |
| Alipay | Global (one-time payments only) |
| iDEAL | Netherlands (one-time payments only) |
| Alipay HK | Hong Kong |

> [!TIP]
>
> The payment methods displayed on a checkout page vary based on several factors:
>
> * The type of product (One-Time Payment vs Subscription)
> * Your customer's location
> * Your customer's billing address
> * The price of your product
> * The device your customer is using to access the checkout page

We automatically optimize the checkout experience to show the most relevant payment methods for each customer, increasing conversion rates and providing a seamless payment experience.

> [card] Global Reach
>
> Accept payments from customers worldwide with localized payment methods.

> [card] Optimized Conversion
>
> We show the right payment methods to the right customers at the right time.

## Learn more about Creem Finance operations

Create customers and subscriptions, manage your products, and much more. Check out our guides to get the most out of Creem.

> [card] [Payouts](/merchant-of-record/finance/payouts)
>
> Receive payments without any code or integration.

> [card] [Standard Integration](/getting-started/quickstart)
>
> Create checkout sessions dynamically in your app

---

# Payout Accounts
Source: https://docs.creem.io/merchant-of-record/finance/payout-accounts

How to set up, change, and manage your payout accounts on Creem.

## Setting Up a Payout Account

Before you can receive payouts, you need to add a payout account:

1. Go to **Balance** → **Payout Account** in your dashboard
2. Complete your **KYC/KYB verification** (identity and/or business verification)
3. Add your bank account or crypto wallet details
4. Wait for Creem team approval

![Creem Balance page showing balance summary and payout options](https://mintcdn.com/creem/fm2TYBwopS74uc7h/images/balance-overview.png?fit=max\&auto=format\&n=fm2TYBwopS74uc7h\&q=85\&s=7ceee799ff961c5b2dad4e66861a745e)

The Balance page shows your balance summary, recent activity, and quick links to payout management.

> [!TIP]
>
> The full onboarding flow is: **Business Details** → **KYC/KYB Verification** → **Payout Account Setup** → **Account Review by Creem Team** → **Live Payments Enabled**.

## Available Payout Methods

| Method | Details |
| - | - |
| **Bank Transfer** | \$7 or 1% of payout (whichever is higher) |
| **Stablecoin (USDC via Polygon)** | 2% of payout volume |
| **Alipay** | Available for China-based merchants (up to 50,000 CNY per payout) |

For full fee details, see [Payouts](/merchant-of-record/finance/payouts).

## Changing Your Payout Account

To change your bank account or payout method:

1. Go to **Balance** → **Payout Account** in your dashboard
2. Add your new bank account or wallet details
3. Set the new account as your **default payout method**

## Setting a Default Payout Account

If you have multiple payout accounts connected, make sure to set the correct one as your **default**:

1. Go to **Balance** → **Payout Account**
2. Click on the payout method you want to use
3. Set it as the default

Payouts will always be sent to the default account.

## Multiple Stores

If you have multiple Creem stores, each store has its own payout account settings. You can use the same bank account across stores, but you'll need to configure it in each store separately.

## Common Issues

> [accordion] My payout account is stuck on 'Review by Creem Team'
>
> After submitting your payout account, our compliance team reviews it within **1-2 working days**. If it's been longer, contact support with your Store ID.

> [accordion] I want to switch from bank transfer to crypto (or vice versa)
>
> Add the new payout method in your dashboard and set it as default. Your next payout will use the new method.

> [accordion] Can I receive payouts in a different currency?
>
> Payouts are processed in the currency of your registered bank account. If it differs from the currency you charge in, a conversion fee from our banking partners will apply automatically.

---

# Payouts
Source: https://docs.creem.io/merchant-of-record/finance/payouts

How payouts from Creem work.

## Fees and Payout Schedule

Get familiar with the fees and payout schedule associated with using Creem.

## Platform Fee

When you make a sale using Creem, we take a small fee, known as the "platform fee", to cover the costs of credit card transaction fees, currency conversion fees, taxes (yes, we cover taxes) etc. The net sales will be paid out to your bank account.

[Learn more about our pricing](https://www.creem.io/pricing).

The platform fee is calculated on the total order value and collected when the order is placed.

Here's an example breakdown where someone in France (20% VAT) buys a digital product with a card.

| Description | Amount |
| - | - |
| Product price | \$20.00 |
| Tax (20% VAT) | \$4.00 |
| Total | \$24.00 |
| Platform fee (3.9% + 0.40c) | \$1.33 |
| Net profit (total - tax - platform fee) | \$18.67 |

## Additional Product Fees

Certain products and features incur additional fees beyond the standard platform fee. These fees are applied before any commission calculations and affect your final payout amount.

### Splits Payment Functionality

When using Creem's splits payment feature, an additional **2% fee** is applied to the transaction amount before any commission is distributed to the participating parties.

**Example:**

* Transaction amount: \$100.00
* Splits fee (2%): \$2.00
* Amount available for splits: \$98.00
* Commission distribution is then calculated on the \$98.00

### Affiliate Marketing Platform

When a transaction is processed through Creem's Affiliate Marketing platform, an additional **2% fee** is applied to the transaction amount. This fee covers the infrastructure and tracking capabilities that power the affiliate system.

**Example:**

* Transaction amount: \$100.00
* Affiliate platform fee (2%): \$2.00
* Amount after affiliate fee: \$98.00
* Affiliate commission is then calculated on the \$98.00

### Abandoned Cart Recovery

For transactions recovered through abandoned cart functionality, an additional **5% fee** is applied to the recovered transaction amount.

**Example:**

* Recovered transaction: \$50.00
* Recovery fee (5%): \$2.50
* Net amount after recovery fee: \$47.50
* Platform fee is then calculated on the \$47.50

These additional fees help cover the specialized infrastructure and processing costs associated with these advanced features.

## Payout Fees

Creem charges 7 USD/EUR or 1% of the payout amount, whichever is higher, to cover bank transfer costs.
Conversion rates are automatically applied by our banking partners if your registered bank account uses a different currency than the one you charge customers in.
In that case, a small conversion fee from our Partners will be applied, which is outside of our control.

### Stablecoin Payouts (USDC via Polygon)

Creem also supports payouts in USDC using the Polygon Network. This allows you to receive your funds quickly and securely in stablecoins, directly to your compatible wallet address.

* Supported stablecoin: **USDC**
* Network: **Polygon**
* Fee: **2% of the payout volume**

To use this option, ensure your wallet supports USDC on Polygon. When registering a payout account, select the stablecoin payout method and provide your wallet address. The payout will be processed in the next available payout window, subject to the 2% fee.

## Payout Schedule

Payouts are always executed twice per month:

* On the 1st day of the month
* On the 15th day of the month

To be eligible for a payout, you need to achieve a minimum balance of 50 USD or 50 EUR. Once you reach this threshold, the "withdraw" button will be enabled for you on your balance page.

When you click on the withdraw button, your store will be automatically added to our payout schedule queue, and your payout will be executed on the next available window (1st or 15th of the month).

> [!NOTE]
>
> **Which payout date will my request get?**
>
> * Request between the **1st and the 14th** of the month: you are scheduled for the payout on the **15th**.
> * Request between the **15th and the last day** of the month (30th/31st): you are scheduled for the payout on the **1st** of the next month.
>
> For example, a payout requested on March 20th is paid out on April 1st. Dates follow UTC.

After the payout is processed, you will see a new payout item on the payout activity tab of your balance page, with a reverse invoice available for download for tax purposes.

If the payout day falls on a weekend or a public holiday, delays might occur due to our banking partners, and the payout will be executed on the next business day.

### Cancelling a payout request

Selected the wrong payout account, or prefer to leave your funds in your balance for now? You can cancel a scheduled payout request from the **Balances** page before its scheduled payout day, as long as processing has not started.

1. Open **Balances** in your dashboard.
2. Click **Cancel payout** in the banner showing your scheduled payout date and selected account.
3. Review the confirmation and click **Cancel payout** to cancel the request.

![Balances page showing a scheduled payout request and the Cancel payout button](https://mintcdn.com/creem/zu0M9WLqZauy73mY/images/cancel-payout-request.png?fit=max\&auto=format\&n=zu0M9WLqZauy73mY\&q=85\&s=79b7a26754905b235ddedb737fddb0d3)

> [!WARNING]
>
> Cancelling stops the payout request and, for security reasons, skips the current payout cycle. You
> cannot undo the cancellation or submit another request for the same cycle, even if you select a
> different payout account. You can request a payout again for the next cycle. Your Balances page
> will show the next eligible payout date.

## Transfer Limits

Creem is actively working to increase the number of banking partners it operates with.
At the moment, some countries have transfer limits or bank transfer partner restrictions. For the current country-by-country list, see [Supported Countries](/merchant-of-record/supported-countries).

### China

* Individual recipient: Alipay
* Business recipient: Local Bank Account

Receiving via Alipay:
You can receive up to 50,000 CNY per payout and between 300,000—600,000 CNY per year

Receiving via Local Bank account:
Unlimited

## Important Note on Payout Availability

Please note that if you have applied for a payout, we will only be able to execute your available balance on that date. Payments may be held for 7-12 days for risk assessment before they become available for payout.

For example, if you are getting your payout executed on the 15th, only funds that were processed via payments before the 8th day of the calendar month will be available for withdrawal on that specific payout.

## What to do if your payout fails

If a payout fails and is returned to your balance, the issue is usually one of these:

### Bank account issue

We tried to send the payout to your selected payout instrument, but the bank could not process it.

Please make sure:

* your bank account details are correct
* the bank account can receive international payments
* your default payout account is the one you want us to use for the next payout

If setting up a bank account is difficult in your region, we also support **USDC payouts**.

### Identity mismatch

There is a mismatch between your selected payout instrument and the identity you onboarded with, so we cannot release the payout.

For your next withdrawal:

* if you onboarded as a **business**, the payout account must be a business account and the beneficiary name must match the onboarded business entity
* if you onboarded as an **individual**, the payout account must be an individual account and the beneficiary name must match your KYC identity

## Managing Your Payout Account

For information on setting up, changing, or managing your payout accounts, see [Payout Accounts](/merchant-of-record/finance/payout-accounts).

---

# Supported Countries
Source: https://docs.creem.io/merchant-of-record/supported-countries

Creem supports merchants and affiliates in 143 countries and territories. Find out if your country is supported for payouts and purchases.

Creem supports purchases from all countries except those in the [unsupported list](#unsupported-countries-for-purchases) below. We support merchants in **143 countries and territories**.

> [!NOTE]
>
> If you don't see your country listed below, sorry, you won't be able to use Creem at this time. We
> are always expanding our region support, and would love to hear from you.

### Payout Methods

> [card] Bank Transfer
>
> Available in **all 143 supported countries and territories**. Payout fee: 7 EUR/USD or 1% of the
> payout amount, whichever is higher. Some countries have Wise transfer restrictions, listed
> below.

### Supported Countries (143)

| Country | Bank Transfer |
| :- | :-: |
| Åland Islands | |
| Albania | |
| Algeria | |
| Andorra | |
| Antigua and Barbuda | |
| Argentina | |
| Armenia | |
| Aruba | |
| Australia | |
| Austria | |
| Azerbaijan | |
| Bahamas | |
| Bahrain | |
| [Bangladesh\*\*](#bank-transfer-partner-restrictions) | |
| Barbados | |
| Belgium | |
| Bermuda | |
| Bhutan | |
| Bosnia and Herzegovina | |
| Botswana | |
| Brazil | |
| Brunei | |
| Bulgaria | |
| Cabo Verde | |
| Canada | |
| Cayman Islands | |
| Chile | |
| [China\*](/merchant-of-record/finance/payouts#transfer-limits) | |
| [Colombia\*\*](#bank-transfer-partner-restrictions) | |
| Costa Rica | |
| Croatia | |
| Cyprus | |
| Czech Republic | |
| Denmark | |
| Dominica | |
| Dominican Republic | |
| Ecuador | |
| Egypt | |
| El Salvador | |
| Estonia | |
| Faroe Islands | |
| Fiji | |
| Finland | |
| France | |
| French Guiana | |
| French Polynesia | |
| Georgia | |
| Germany | |
| Ghana | |
| Gibraltar | |
| Greece | |
| Greenland | |
| Grenada | |
| Guadeloupe | |
| Guatemala | |
| Guernsey | |
| Guyana | |
| Honduras | |
| Hong Kong | |
| Hungary | |
| Iceland | |
| India | |
| Indonesia | |
| Ireland | |
| Isle of Man | |
| Israel | |
| Italy | |
| Jamaica | |
| Japan | |
| Jersey | |
| Kazakhstan | |
| Kenya | |
| Kosovo | |
| Latvia | |
| Liechtenstein | |
| Lithuania | |
| Luxembourg | |
| Macao | |
| Malaysia | |
| Maldives | |
| Malta | |
| Marshall Islands | |
| Martinique | |
| Mauritius | |
| Mayotte | |
| Mexico | |
| Moldova | |
| Monaco | |
| Mongolia | |
| Montenegro | |
| Morocco | |
| [Nepal\*\*](#bank-transfer-partner-restrictions) | |
| Netherlands | |
| New Caledonia | |
| New Zealand | |
| Nigeria | |
| North Macedonia | |
| Northern Mariana Islands | |
| Norway | |
| Oman | |
| [Pakistan\*\*](#bank-transfer-partner-restrictions) | |
| Panama | |
| Paraguay | |
| Peru | |
| Philippines | |
| Poland | |
| Portugal | |
| Qatar | |
| Réunion | |
| Romania | |
| Rwanda | |
| Saint Kitts and Nevis | |
| Saint Lucia | |
| Saint Vincent and the Grenadines | |
| Samoa | |
| San Marino | |
| Saudi Arabia | |
| Serbia | |
| Seychelles | |
| Singapore | |
| Slovakia | |
| Slovenia | |
| South Africa | |
| South Korea | |
| Spain | |
| Sri Lanka | |
| Suriname | |
| Sweden | |
| Switzerland | |
| Taiwan | |
| [Tanzania\*\*](#bank-transfer-partner-restrictions) | |
| Thailand | |
| Tunisia | |
| Turkey | |
| [Ukraine\*\*](#bank-transfer-partner-restrictions) | |
| United Arab Emirates | |
| United Kingdom | |
| United States of America | |
| Uruguay | |
| Uzbekistan | |
| Vietnam | |
| Wallis and Futuna | |
| Zambia | |

### Bank Transfer Partner Restrictions

Some local bank payouts are subject to additional restrictions from our bank transfer partner. Countries marked with a double asterisk (\*\*) in the table above may have restrictions that affect payouts - for example, only individual (personal) bank accounts being supported, or business transfers not being available.

> [!NOTE]
>
> These restrictions come from our bank transfer partner and may change over time. For the most
> up-to-date, country-specific details, please check the partner's [live availability
> page](https://wise.com/help/articles/2571942/what-countriesregions-can-i-send-to).

### Unsupported Countries for Purchases

> [accordion] Unsupported countries (32 countries)
>
> We cannot accept payments from customers or Merchants from the following countries:
>
> <ul>
>   <li>Afghanistan</li>
>   <li>Antarctica</li>
>   <li>Belarus</li>
>   <li>Burma (Myanmar)</li>
>   <li>Burundi</li>
>   <li>Central African Republic</li>
>   <li>Chad</li>
>   <li>Cuba</li>
>   <li>Crimea (Region of Ukraine)</li>
>   <li>Democratic Republic of Congo</li>
>   <li>Republic of Congo</li>
>   <li>Donetsk (Region of Ukraine)</li>
>   <li>Eritrea</li>
>   <li>Haiti</li>
>   <li>Iran</li>
>   <li>Iraq</li>
>   <li>Kherson (Region of Ukraine)</li>
>   <li>Libya</li>
>   <li>Luhansk (Region of Ukraine)</li>
>   <li>Mali</li>
>   <li>Netherlands Antilles</li>
>   <li>Nicaragua</li>
>   <li>North Korea</li>
>   <li>Russia</li>
>   <li>Somalia</li>
>   <li>South Sudan</li>
>   <li>Sudan</li>
>   <li>Syria</li>
>   <li>Venezuela</li>
>   <li>Yemen</li>
>   <li>Zaporizhzhia (Region of Ukraine)</li>
>   <li>Zimbabwe</li>
> </ul>

---

# What is a Merchant of Record
Source: https://docs.creem.io/merchant-of-record/what-is

What is a Merchant of Record (MoR)? Learn how Creem handles global tax compliance, payment processing, and SaaS billing as your MoR partner.

A merchant of record (sometimes shortened to “MoR”) is a legal entity that takes on the responsibility of selling goods and services to end customers, handling everything from payments to compliance.

## What is a Merchant of Record?

A Merchant of Record (MoR) is the legal entity responsible for selling goods or services to end customers. When customers make a purchase through Creem, they are technically buying from us as the Merchant of Record. This means we handle all aspects of the transaction, including payment processing, sales tax collection, refund management, chargeback handling, etc.

## Is Creem a Merchant of Record?

Yes!
Creem acts as your Merchant of Record, taking on all the complex financial and legal responsibilities so you can focus on what matters most - building and growing your SaaS business.

We handle:

* **Payment processing and tax compliance across different markets**
* **Management of refunds and chargebacks**
* **Sales tax collection and remittance**

## Frequently Asked Questions

> [accordion] What is a Merchant of Record?
>
> A Merchant of Record (MoR) is the legal entity responsible for selling goods or services to end customers. The MoR appears on customer bank statements and invoices, and is responsible for all tax collection, remittance, and regulatory compliance. When you use Creem as your MoR, we handle all of this complexity so you can focus on building your product.

> [accordion] How is a MoR different from a payment processor?
>
> A payment processor (like Stripe) only handles the technical side of moving money. You remain the seller of record and are responsible for tax compliance, refunds, and regulatory issues. A Merchant of Record like Creem takes on the legal responsibility of being the seller, handling VAT/GST collection, tax remittance, compliance, and customer disputes on your behalf.

> [accordion] Why do I need a Merchant of Record?
>
> If you sell to customers globally, you face complex tax requirements in 190+ countries. Each jurisdiction has different VAT/GST rates, registration thresholds, and compliance rules. A MoR handles all of this automatically, letting you sell globally without setting up legal entities or tax registrations in every country.

> [accordion] Does Creem handle tax compliance?
>
> Yes! Creem automatically calculates and collects the correct VAT, GST, or sales tax based on your customer's location. We handle tax remittance to authorities in 190+ countries, provide compliant invoices to your customers, and manage all tax reporting requirements.

## Further reading

Want to learn more about how the Merchant of Record model works?

[Learn more about MoR](https://www.creem.io/blog/what-is-a-merchant-of-record).

Read our detailed guide on Understanding the Merchant of Record Business Model, where we break down the key benefits and explain why it's crucial for modern and lean SaaS businesses.

---

