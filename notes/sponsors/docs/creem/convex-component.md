<!-- Extracted verbatim from https://docs.creem.io/llms-full.txt, fetched 2026-12-02. Pages joined in order below. -->

# Advanced
Source: https://docs.creem.io/code/sdks/convex/advanced

Custom auth and RBAC, webhook middleware, checkout gates, internationalization, and custom billing models for the Creem Convex component.

Task guides for the parts you reach for once the basics work. For the ideas
behind them, see [Concepts](/code/sdks/convex/concepts).

> [accordion] Where this code goes, and what it assumes
>
> Examples on this page are fragments. They render inside the provider you mounted
> in the [Quickstart](/code/sdks/convex/quickstart):
>
> ```svelte theme={null}
> <CreemConvexProvider api={connectedApi} catalog={billingCatalog}>
>   <!-- examples from this page go here -->
> </CreemConvexProvider>
> ```
>
> If something below does not work, one of these is usually missing. Each links
> straight to the step that sets it up.
>
> * [Component registered](/code/sdks/convex/quickstart#register-component) — `app.use(creem)` in `convex/convex.config.ts`
> * [Secrets set](/code/sdks/convex/quickstart#set-secrets) — `CREEM_API_KEY` and `CREEM_WEBHOOK_SECRET` in Convex env
> * [Billing API exported](/code/sdks/convex/quickstart#export-billing-api) — `convex/billing.ts` calling `creem.api({ resolve })`
> * [Webhook registered](/code/sdks/convex/quickstart#register-webhook) — `creem.registerRoutes(http)` in `convex/http.ts`
> * [Products created](/code/sdks/convex/quickstart#create-products) — one Creem product per plan and billing cycle
> * [Products synced](/code/sdks/convex/quickstart#sync-products) — `npx convex run billing:syncBillingProducts`
> * [Styles imported](/code/sdks/convex/quickstart#import-styles) — `@creem_io/convex/styles` after the Tailwind import
> * [Catalog defined](/code/sdks/convex/quickstart#define-plans) — `billingCatalog` mapping plan IDs to product IDs
> * [Provider mounted](/code/sdks/convex/quickstart#render-pricing-page) — `<CreemConvexProvider>` around your billing UI

## Custom auth and RBAC

Billing and identity are separate domains that meet in one place: the `resolve`
callback. Your auth layer answers *who is calling and what may they act on*.
This component answers *what that billing entity owns and may change*. `resolve`
is the handover between the two.

On the billing side, the generated API enforces its own boundary: every
generated function except the public `products.list` and `products.get`, which
read no entity, derives the entity from `resolve`, scopes customer data to that entity, and verifies
explicitly selected subscriptions before reading or changing them. The only
entity a browser can name is the optional `entityId` of `uiModel` and
`checkouts.create`, which `<Subscription.Root entityId>` sends: your resolver
authorizes it, and the call fails when the resolver returns another entity.
Every other generated function acts on the entity your resolver returns by
default.

On the identity side, sessions, roles, and org membership stay with whatever auth
you already use. Convex Auth, Clerk, WorkOS, or your own tables all work the
same way here, because the component only ever sees the result.

### Quick start

`creem.api({ resolve })` generates ready-to-export Convex functions. Each one,
except the public `products.list` and `products.get`, calls your `resolve`
callback to authenticate and determine the `entityId`. For
team billing, verify membership and the required billing role before returning
an organization ID, since that check belongs to the identity domain. This is
what the [Quickstart](/code/sdks/convex/quickstart) uses.

### Full control

Call the resource namespaces (`creem.subscriptions.*`, `creem.checkouts.*`,
`creem.customers.*`, `creem.orders.*`, `creem.products.*`) inside your own Convex
functions and handle auth, entity resolution, and permission checks there. The
library exports **shared arg validators** matching exactly what the widgets send,
so your custom functions stay drop-in compatible:

| Export | Used by |
| - | - |
| `checkoutCreateArgs` | `<Subscription.Root>`, `<Product.Root>` |
| `uiModelArgs` | Every connected widget (`uiModel`) |
| `entityRequestArgs` | `<Subscription.Root entityId>` (checkout) |
| `subscriptionUpdateArgs` | `<Subscription.Root>` (plan switch, unit update) |
| `subscriptionCancelArgs` | `<Subscription.Root>` (cancel button) |
| `subscriptionResumeArgs` | `<Subscription.Root>` (resume button) |
| `subscriptionPauseArgs` | `<Subscription.Root>` (pause button) |
| `appPlanActivateArgs` | `<Subscription.Root>` (app-owned plan cards) |
| `creditsGetBalanceArgs` | `<Credits.Root>` |
| `expectedEntityArgs` | Part of each one above: `expectedEntityId` |
| `transactionsSearchArgs` | `<BillingHistory>` |
| `customersBillingEmailArgs` | `<BillingEmail>` (load) |
| `customersUpdateBillingEmailArgs` | `<BillingEmail>` (save button) |

`subscriptionUpdateArgs` carries a `kind` discriminator for the three mutually exclusive update targets. The exported `SubscriptionUpdateArgs` **type** is a true discriminated union:

```ts theme={null}
{ kind: "plan",     productId,          updateBehavior?: "proration-…" | "period-end" }
{ kind: "units",    units,              updateBehavior?: "proration-…" | "period-end" }
{ kind: "app-plan", appPlanId,         updateBehavior?: "period-end" | "immediate"   }
```

So `"immediate"` on a paid switch, or two targets at once, does not compile.

Convex requires top-level args to be a flat object, which means the wire validator itself is permissive. The generated mutation calls `parseSubscriptionUpdateArgs` to re-check the same rules for calls arriving over the wire. Use it in your own wrappers too:

```ts theme={null}
export const subscriptionsUpdate = mutation({
  args: subscriptionUpdateArgs,
  handler: async (ctx, args) => {
    const auth = await resolveAuth(ctx);
    await creem.subscriptions.update(ctx, {
      entityId: auth.entityId,
      ...parseSubscriptionUpdateArgs(args),
    });
  },
});
```

Admin-only billing, for example:

```ts title="convex/billing.ts" theme={null}
import {
  Creem,
  checkoutCreateArgs,
  customersUpdateBillingEmailArgs,
  subscriptionCancelArgs,
} from "@creem_io/convex";
import { ConvexError } from "convex/values";
import { action, mutation } from "./_generated/server";
import { api, components } from "./_generated/api";

const creem = new Creem(components.creem);

async function resolveAuth(ctx) {
  const session = await ctx.runQuery(api.auth.getSession);
  if (!session) throw new ConvexError("Not authenticated");
  const org = await ctx.runQuery(api.orgs.getActiveOrg);
  return {
    userId: session.userId,
    email: session.user.email,
    entityId: org?._id ?? session.userId,
    role: session.user.role,
  };
}

export const checkoutsCreate = action({
  args: checkoutCreateArgs,
  handler: async (ctx, args) => {
    const auth = await resolveAuth(ctx);
    if (auth.role !== "admin") throw new ConvexError("Forbidden");
    return await creem.checkouts.create(ctx, {
      entityId: auth.entityId,
      userId: auth.userId,
      email: auth.email,
      ...args,
    });
  },
});

export const subscriptionsCancel = mutation({
  args: subscriptionCancelArgs,
  handler: async (ctx, args) => {
    const auth = await resolveAuth(ctx);
    if (auth.role !== "admin") throw new ConvexError("Forbidden");
    await creem.subscriptions.cancel(ctx, { entityId: auth.entityId, ...args });
  },
});
```

The same pattern restricts who may change where invoices go:

```ts title="convex/billing.ts" theme={null}
export const customersUpdateBillingEmail = action({
  args: customersUpdateBillingEmailArgs,
  handler: async (ctx, args) => {
    const auth = await resolveAuth(ctx);
    if (auth.role !== "admin") throw new ConvexError("Forbidden");
    // The form sends the entity it shows; never save into a different one.
    if (args.expectedEntityId !== auth.entityId) {
      return { status: "entity-changed" as const };
    }
    return await creem.customers.updateBillingEmail(ctx, {
      entityId: auth.entityId,
      email: args.email,
    });
  },
});
```

Pair this with provider-level `permissions` so non-admins see disabled buttons instead of server errors. The server check above is what actually enforces the rule.

Credit grants and spending are deliberately not part of `ConnectedBillingApi`.
Expose an app-specific backend action for a business operation such as
`generateImage`, and let that action call `creem.credits.creditForEntity` or
`creem.credits.debitForEntity` with server-controlled amounts, references, and
idempotency keys.

### Resolver plan overrides

The resolver may return two optional overrides, for apps that own their plan
assignment rather than letting the component own it:

| Field | When to return it |
| - | - |
| `activePlanId` | Your app, rather than the component, decides the entity's current app-owned plan (free, trial, custom). Feeds `uiModel.activePlanId` and eligibility checks. |
| `activeFreePlanId` | Legacy narrower form of the same override. Prefer `activePlanId`. `undefined` keeps the default "first catalog free plan"; `null` means no free plan. |

Omit both and the component reads the active plan from its own app-plan
assignment rows.

### Billing a named entity

A widget can bill an entity other than the caller's default one, for example
an organization the user administers without having switched to it:
`<Subscription.Root entityId={organizationId} />`. The generated `uiModel` and
`checkouts.create` take that `entityId` and pass it to your resolver as its
second argument. The resolver gets a context with only `runQuery`, so it reads
the caller and checks the entity in an internal query of yours:

```ts title="convex/billing.ts" theme={null}
import type { ApiResolver } from "@creem_io/convex";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalQuery } from "./_generated/server";

export const billingIdentity = internalQuery({
  args: { entityId: v.optional(v.string()) },
  returns: v.union(
    v.object({ userId: v.string(), email: v.string(), entityId: v.string() }),
    v.null(),
  ),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const entityId = args.entityId ?? (await activeOrganizationOf(ctx, identity.subject));
    // The requested id comes from the browser: check it like the default one.
    await requireBillingAdmin(ctx, identity.subject, entityId);
    return { userId: identity.subject, email: identity.email!, entityId };
  },
});

const resolve: ApiResolver = (ctx, request) =>
  ctx.runQuery(internal.billing.billingIdentity, {
    entityId: request?.entityId,
  });
```

A call that names an entity is served for that entity or not at all: when the
resolver returns another `entityId` (one written before this option, which
ignores `request`), the call fails instead of reading or billing the default
entity.

A `Subscription.Root` with `entityId` is **purchase-only**: it starts new
checkouts for the named entity, and that's all. Plan changes, cancellation,
resume and unit updates act on the caller's default entity, so it offers none
of them and shows no scheduled-change banner. Billing widgets nested inside it
aren't supported: `Product.Root`, `BillingEmail`, `Credits.Root`,
`BillingPortal`, `BillingHistory`, `PaymentRecoveryButton`,
`ScheduledChangeBanner` and a `Subscription.Root` without `entityId` render
nothing there and make no call, and log one
console warning each. Its own parts (the cards, the choice, `Subscription.Item`
and its slots) keep working. Under a root without `entityId`, the nested
widgets work as before.

When `entityId` changes while an action is under way, nothing reaches another
entity than the one the action started for:

* an open dialog closes, so there is nothing left to confirm;
* a plan switch or app-plan activation whose `onBeforePlanChange` or
  `onBeforePlanActivation` resolves after the change stops without a message,
  because the root no longer allows it;
* any other billing call of the root, for example a checkout whose
  `onBeforeCheckout` awaited a sign-in, is refused when it would be sent, and
  the root shows "The billing entity changed, so nothing was sent". A Svelte
  `ScheduledChangeBanner` inside a default root logs the same refusal to the
  console instead, as it does with its other failures.

Behind those client checks, the server has the last word: every billing call
carries `expectedEntityId`, the entity the widget showed, and the generated
function refuses it with the same message when it would bill another one. That
also covers what the client can't see, such as the resolver's default moving
while a guard waits. See
[Reference → `expectedEntityId`](/code/sdks/convex/reference#expectedentityid).

`checkoutCreateArgs` stays without `entityId`, so a custom wrapper declared with
it alone rejects a call that names an entity, and spreading its arguments into
`creem.checkouts.create` never takes the entity from the browser.

A custom `uiModel` or `checkouts.create` that serves
`<Subscription.Root entityId>` declares the entity itself: `args: uiModelArgs` for the model and
`args: { ...checkoutCreateArgs, ...entityRequestArgs }` for the checkout. Take
`entityId` out of the arguments, authorize it, and pass the entity you
authorized to `creem.getBillingModel` or `creem.checkouts.create`. A wrapper
with `args: {}` or `args: checkoutCreateArgs` rejects the calls of a root that
names an entity.

## Webhook event middleware

`registerRoutes` accepts an `events` map for app-specific logic. Your handlers run after the component's built-in processing, which upserts customers, subscriptions, and orders.

The `ctx` is a Convex **action** context. It has no `ctx.db`, so reach your own tables through `ctx.runQuery` and `ctx.runMutation`, and use `ctx.runAction` for third-party calls:

```ts theme={null}
creem.registerRoutes(http, {
  path: "/creem/events", // default
  events: {
    "checkout.completed": async (ctx, event) => {
      // send confirmation email, grant entitlements, log analytics
      await ctx.runMutation(internal.onboarding.markPurchased, {
        checkoutId: event.object.id,
      });
    },
    "subscription.update": async (ctx, event) => {
      console.log("Subscription updated:", event.object.id);
    },
  },
});
```

Dispatched events: `checkout.completed`, `subscription.active`, `subscription.paid`, `subscription.canceled`, `subscription.scheduled_cancel`, `subscription.past_due`, `subscription.expired`, `subscription.trialing`, `subscription.paused`, `subscription.unpaid`, `subscription.update`, `refund.created`, `dispute.created`. Dispute events are available to custom handlers only (no built-in sync).

## Checkout gates and auto-resume

`onBeforeCheckout` fires before the widget calls `checkouts.create`, at either the provider or the widget level. Return `false` to abort. Use it for auth gates, terms acceptance, confirmation dialogs, or analytics:

```tsx theme={null}
<CreemConvexProvider
  api={billingApi}
  onBeforeCheckout={(intent) => {
    if (!currentUser) {
      pendingCheckout.save(intent); // sessionStorage helper from the library
      openSignInDialog();
      return false;
    }
    return true;
  }}
>
  ...
</CreemConvexProvider>
```

**Auto-resume after sign-in.** If your callback saved the intent with `pendingCheckout.save(intent)`, the widget notices when the Convex query re-fires with an authenticated user and re-triggers checkout itself. This works for modal auth such as Clerk or an Auth0 popup, and for redirect auth such as OAuth, with no manual resume code. An intent from a root that names an entity carries its `entityId` and resumes only in a `Subscription.Root` for the same entity; an intent without `entityId`, including one saved by an earlier version, belongs to the default entity, and only that one resumes in `Product.Root`.

Auto-resume drops an intent the sign-in has made unnecessary, to keep a sign-in from producing a duplicate purchase:

* `Subscription.Root` with the cards drops it when the entity has any active subscription, because the checkout would be a plan switch.
* `Subscription.Root layout="choice"` resumes it while the choice would still sell that plan: it drops it when the plan isn't offered, or the entity already subscribes to that tier at any cycle. A subscription to another tier doesn't block it.
* `Product.Root` drops it when the entity already owns that one-time product, also through a `transition` rule that grants it via another product. That check reads the `Product.Item` children, which register from their own effects: a `Product.Root` that mounts with the billing model already loaded can resume the intent before its items registered, and so check out a product the entity owns.

A root uses the saved intent up when it starts resuming it. If the root is replaced or unmounts before its resumed checkout starts, or while your callback is still pending, nothing is sent, and the person starts the checkout again.

Sibling guards for the other flows: `onBeforePlanChange` (paid switches and unit updates) and `onBeforePlanActivation` (app-owned plans like trials).

## Internationalization

Set `i18n` once on the provider. Every connected widget inherits it, covering
cards, dialogs, billing history, portal buttons, recovery banners, credits, and
accessibility labels:

```tsx theme={null}
<CreemConvexProvider
  api={billingApi}
  catalog={billingCatalog}
  i18n={{
    locale: "de-DE",
    labels: {
      subscription: {
        currentPlan: "Aktueller Tarif",
        subscribe: "Abonnieren",
        cancelSubscription: "Abo beenden",
        unitCount: (units) => `${units} Einheit${units === 1 ? "" : "en"}`,
      },
      priceInterval: {
        "every-month": "/Monat",
        "every-year": "/Jahr",
      },
    },
  }}
>
  ...
</CreemConvexProvider>
```

Product names and descriptions are merchant-owned content. Localize them in your catalog or with composition slots.

## Custom billing UI model

`uiModel` returns everything the widgets need. To add app-specific fields, write your own query on top of `creem.getBillingModel()`:

```ts theme={null}
export const getCustomBillingModel = query({
  args: {},
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    const billingData = await creem.getBillingModel(ctx, {
      entityId: user?._id ?? null,
      user: user ? { id: user._id, email: user.email } : null,
    });
    return {
      ...billingData,
      teamSize: user?.teamSize,
      featureFlags: user?.featureFlags,
    };
  },
});
```

A null `entityId` is handled gracefully, so public pricing pages get the catalog without auth.

## Creem server selection

The SDK defaults to the production API. Choose explicitly per deployment:

```bash theme={null}
npx convex env set CREEM_SERVER test   # test mode
npx convex env set CREEM_SERVER prod   # production (or omit)
```

See [Test Mode](/getting-started/test-mode) for the full test-environment workflow and test cards.

## Webhook debug logging

The webhook handler logs the event type and event ID. It deliberately does not
log the payload, which carries customer names and email addresses. When
debugging an integration, opt in to the full body:

```bash theme={null}
npx convex env set CREEM_WEBHOOK_DEBUG true
```

Unset it again once you are done - the verbose output puts customer PII in your
deployment logs.

## Related

* Why the entity model and API contract look the way they do: [Concepts](/code/sdks/convex/concepts)
* Upgrading from 0.3.x, or retiring another provider: [Migration](/code/sdks/convex/migration)
* Direct SDK access and troubleshooting: [Reference](/code/sdks/convex/reference)

---

# Concepts
Source: https://docs.creem.io/code/sdks/convex/concepts

How the Creem Convex component models billing: the entity that owns it, the four sources of billing state, and the API contract the widgets consume.

Three ideas explain most of the component's behaviour. Read this once and the
rest of the documentation stops holding surprises.

## The billing entity

Every subscription, order, and credit balance belongs to one billing entity, identified by the `entityId` your resolver returns. It is the first decision you make and the most awkward one to change later.

For personal billing, return the user ID. For organization or team billing, return the org ID. Checkout metadata and webhook resolution follow automatically, with no other code changes:

```ts theme={null}
// The resolver gets a context with only `runQuery`, so it reads the caller
// through an internal query.
export const billingIdentity = internalQuery({
  args: {},
  returns: v.union(
    v.object({ userId: v.string(), email: v.string(), entityId: v.string() }),
    v.null(),
  ),
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null; // anonymous; public pricing pages still render
    // Your own lookup, which checks the user's membership and billing role.
    const org = await activeOrganizationOf(ctx, identity.subject);
    return {
      userId: identity.subject,
      email: identity.email!,
      entityId: org?._id ?? identity.subject,
    };
  },
});

const resolve: ApiResolver = (ctx) => ctx.runQuery(internal.billing.billingIdentity);
```

> [!WARNING]
>
> Return `null` for an unauthenticated caller. Anything **thrown** from the resolver is treated as a
> real failure: it is logged and rethrown instead of quietly degrading a signed-in user to the
> logged-out pricing page. (Throwing the exported `CreemNotAuthenticatedError` is also accepted as
> an anonymous signal.)

### One Creem customer, several entities

Creem keeps one customer per store and email address. When the same person checks out for two billing entities, for example their personal account and an organization, both entities map to the same Creem customer. The component therefore records an owner on every subscription and order:

* The owner is the `entityId` field, taken from the checkout that created the row (`convexBillingEntityId` in its metadata, which Creem copies onto the subscription and the order).
* It is write-once. Any verified webhook, even one that arrives out of order, can fill a missing owner, but nothing changes an existing one; a conflicting claim is logged and ignored.
* Webhook side effects follow what the stored row accepted after the timestamp-guarded write: its owner and customer decide the customer mapping (and any re-pointing), and its status and start date decide whether app-owned plans end. A stale or conflicting event cannot trigger them through its own metadata, customer, or status.

What that scopes:

* **Scoped to the entity:** subscriptions and orders in `uiModel`, `snapshot`, `getBillingModel`, `getBillingSnapshot`, `subscriptions.list`/`listAll` and `orders.list`, read through an index on the owner. The subscription commands (`update`, `cancel`, `resume`, `pause`, `cancelScheduledUpdate`) reject another entity's subscription ID like an unknown one, and period-end updates are checked again when they apply.
* **Refused while the customer is shared:** `customers.portalUrl` throws a `ConvexError` with `code: "shared-customer"` (the Creem portal manages everything of the customer), and `<BillingPortal>` and `<PaymentRecoveryButton>` show `portal.sharedCustomer`. `customers.updateBillingEmail` returns `{ status: "shared-customer" }`, and `<BillingEmail>` shows `billingEmail.sharedCustomer`.
* **Still customer-wide:** `transactions.search` and `<BillingHistory>` list the Creem customer's transactions, and Customer Credits keep one balance per Creem customer.

A customer counts as shared for an entity when another entity is or ever was mapped to it, or owns one of its subscriptions or orders. The component keeps every mapping in a `customerEntityHistory` table, so re-pointing an entity to a new customer does not erase that evidence. `creem.customers.isShared(ctx, { entityId })` exposes the check.

#### Upgrading an existing deployment

Rows written before this version have no `entityId`. Until the backfill below gives them one:

* A row counts for the entity its metadata `convexBillingEntityId` records, and a claim naming another entity counts as evidence that the customer is shared.
* A row that records no entity counts for an entity only while no other entity has touched the customer; otherwise it belongs to no entity.
* Only the first 50 rows without an owner per table and customer are read. Until the backfill has run, an entity with more such rows can miss subscriptions and orders (and the access they grant) beyond those 50, and a customer with more than 50 counts as shared, so its untagged rows stay hidden and its portal and billing email are refused.

So run the backfill right after deploying.

Run the component's `backfillBillingEntityTags` mutation once after deploying. For each customer mapping it records the mapping in the history, then copies every recorded `convexBillingEntityId` into `entityId`, and only after that assigns the mapping's entity to the rows that record none, when no other entity has ever been mapped to the customer or owns one of its rows. Ambiguous rows keep no owner.

Paging contract: start without a cursor and pass back the returned `cursor` until `isDone`; the result also reports how many rows got an owner (`processed`). Each call examines at most `batchSize` rows (default and maximum 25) and moves past a customer only after examining all of its rows, so a long run of ambiguous rows does not hide later ones. The backfill is complete when a call returns `isDone: true`; a later run from the start then reports `processed: 0` in every call, which you can use to check it. Running the whole backfill again is safe. It pages with its own cursor because Convex does not allow `paginate()` inside a component. The row cap does not bound bytes: if rows carry very large metadata and a call fails on Convex's read limit, call again with the same `cursor` and a smaller `batchSize`.

```ts title="convex/billing.ts" theme={null}
export const backfillBillingEntities = internalAction({
  args: {},
  handler: async (ctx) => {
    let cursor: string | null = null;
    for (;;) {
      const page = await ctx.runMutation(components.creem.lib.backfillBillingEntityTags, {
        cursor,
      });
      if (page.isDone) return;
      cursor = page.cursor;
    }
  },
});
```

One case cannot be resolved: if an entity was re-pointed away from a customer before this version and left untagged rows there, nothing records that it was ever mapped, so those rows count for the entity that is still mapped to that customer.

By default, the component tracks the entity's active app-owned plan itself. Apps that own their plan assignment can override that from the resolver — see [Advanced → Resolver plan overrides](/code/sdks/convex/advanced#resolver-plan-overrides).

## The billing state model

Billing state comes from four places. Three of them store data. The fourth is derived from the other three, and that distinction is worth learning early:

| Source | Owned by | Holds | Read it from |
| - | - | - | - |
| **Creem subscriptions** | Creem, synced by webhook | Recurring subscriptions. An entity can hold several at once, such as a base plan plus add-ons | `snapshot.subscriptions[]` |
| **Creem orders** | Creem, synced by webhook | One-time purchases. Subscription checkouts create orders too | `snapshot.orders[]` |
| **App-plan assignments** | This component | Free plans, no-card trials, and custom internal plans, both current and scheduled | `snapshot.appPlanAssignments[]` |
| **`access`** | Derived, not stored | Everything the entity currently has, flattened across the three above | `snapshot.access[]` |

Write to the first three through checkout, webhooks, and `creem.appPlans.activate`. Do not treat `access` as a source of truth. It is recomputed on every read.

```ts theme={null}
{
  entityId: "org_123",
  subscriptions: [/* Creem recurring subscriptions, incl. add-ons */],
  orders: [/* one-time orders */],
  appPlanAssignments: [/* app-owned plans: free, no-card trials */],
  access: [/* derived: everything the entity currently has */],
  paymentRecoveryState: "none",
  availableBillingActions: ["portal", "cancel"],
}
```

`snapshot` (generated by `creem.api({ resolve })`) and `creem.getBillingSnapshot(ctx, { entityId })` both return this shape. Everything is synced into Convex, so reading it is a local reactive query with no Creem API round-trip.

### Easily confused pairs

| Pair | The distinction |
| - | - |
| `updateBehavior` vs `appPlanUpdateBehavior` | `updateBehavior` covers paid-to-paid switches and unit changes, using Creem proration or `"period-end"`. `appPlanUpdateBehavior` covers paid-to-app-owned, which is a cancellation flow, so it takes `"period-end"` or `"immediate"`. |
| `groupId` vs `eligibilityScopeId` | `groupId` is presentation: which audience tab a plan appears under. `eligibilityScopeId` is entitlement: which plans count as mutually exclusive alternatives for scoped trial expiry. A plan can use both, independently. |
| Creem-managed trial vs app-owned trial | A Creem-managed trial is a `category: "paid"` recurring plan with a trial configured on the Creem product. Creem owns the card, the subscription, and `subscription.trialing`. An app-owned trial is `category: "trial"` with `billingType: "custom"`. No Creem subscription exists, and the component records the activation. |

## The connected API contract

Widgets hold no Convex function references of their own. Every backend call goes through one `ConnectedBillingApi` object they read from the provider, and its fields decide what the UI can do. Export and wire only what your product should allow.

`connectCreemApi` maps the conventional `convex/billing.ts` export names onto that shape for you. Every reference is typed by function kind, args, **and** return type, so a missing or mis-wired export is a compile error rather than a blank widget:

```ts theme={null}
import { connectCreemApi } from "@creem_io/convex/react"; // or /svelte
import { api } from "../convex/_generated/api";

const billingApi = connectCreemApi(api.billing);
```

| API field | Generated export name | Used by | If omitted |
| - | - | - | - |
| `uiModel` | `uiModel` | All connected widgets | Required; widgets cannot load state |
| `checkouts.create` | `checkoutsCreate` | `Subscription.Root`, `Product.Root` | Required; no checkout is possible |
| `subscriptions.update` | `subscriptionsUpdate` | Plan switches, unit changes | Switch and unit controls hidden |
| `subscriptions.cancel` | `subscriptionsCancel` | Cancel buttons | Cancel controls hidden |
| `subscriptions.resume` | `subscriptionsResume` | Undo scheduled cancellation | Resume controls hidden |
| `subscriptions.cancelScheduledUpdate` | `subscriptionsCancelScheduledUpdate` | App-side period-end update undo | Pending update undo hidden |
| `plans.activate` | `plansActivate` | App-owned plans (free, no-card trials) | Trial/free plan cards cannot activate |
| `customers.portalUrl` | `customersPortalUrl` | `BillingPortal`, payment recovery button | Portal buttons hidden |
| `customers.billingEmail` | `customersBillingEmail` | `BillingEmail` | Billing email form hidden |
| `customers.updateBillingEmail` | `customersUpdateBillingEmail` | `BillingEmail` | Billing email form hidden |
| `transactions.search` | `transactionsSearch` | `BillingHistory` | Billing history can't render |
| `credits.getBalance` | `creditsGetBalance` | `Credits.Root` | Credit balance UI can't work |

Building the object by hand still works when you wrap the generated functions in your own RBAC actions. See [Advanced → Custom auth and RBAC](/code/sdks/convex/advanced#custom-auth-and-rbac).

## Where to go next

* Wire the entity and export the API: [Quickstart](/code/sdks/convex/quickstart)
* Enforce access on the server: [Entitlements](/code/sdks/convex/entitlements)
* Custom auth, RBAC, and webhook middleware: [Advanced](/code/sdks/convex/advanced)
* Exact signatures and props: [Reference](/code/sdks/convex/reference)

---

# Entitlements & Account UI
Source: https://docs.creem.io/code/sdks/convex/entitlements

Feature gating, usage limits, billing snapshot, billing history, payment recovery, and the customer portal in the Creem Convex component.

Gating features on billing state, evaluating usage limits, and the account-level widgets. The state model itself is explained in [Concepts](/code/sdks/convex/concepts#the-billing-state-model).

> [accordion] Where this code goes, and what it assumes
>
> Examples on this page are fragments. They render inside the provider you mounted
> in the [Quickstart](/code/sdks/convex/quickstart):
>
> ```svelte theme={null}
> <CreemConvexProvider api={connectedApi} catalog={billingCatalog}>
>   <!-- examples from this page go here -->
> </CreemConvexProvider>
> ```
>
> If something below does not work, one of these is usually missing. Each links
> straight to the step that sets it up.
>
> * [Component registered](/code/sdks/convex/quickstart#register-component) — `app.use(creem)` in `convex/convex.config.ts`
> * [Secrets set](/code/sdks/convex/quickstart#set-secrets) — `CREEM_API_KEY` and `CREEM_WEBHOOK_SECRET` in Convex env
> * [Billing API exported](/code/sdks/convex/quickstart#export-billing-api) — `convex/billing.ts` calling `creem.api({ resolve })`
> * [Webhook registered](/code/sdks/convex/quickstart#register-webhook) — `creem.registerRoutes(http)` in `convex/http.ts`
> * [Products created](/code/sdks/convex/quickstart#create-products) — one Creem product per plan and billing cycle
> * [Products synced](/code/sdks/convex/quickstart#sync-products) — `npx convex run billing:syncBillingProducts`
> * [Styles imported](/code/sdks/convex/quickstart#import-styles) — `@creem_io/convex/styles` after the Tailwind import
> * [Catalog defined](/code/sdks/convex/quickstart#define-plans) — `billingCatalog` mapping plan IDs to product IDs
> * [Provider mounted](/code/sdks/convex/quickstart#render-pricing-page) — `<CreemConvexProvider>` around your billing UI

## Gating UI with BillingGate

`BillingGate` conditionally renders based on which billing actions are available in the snapshot (`checkout`, `portal`, `cancel`, `reactivate`):

> [tab] React
>
> ```tsx title="Account page" theme={null}
> <BillingGate
>   snapshot={snapshot}
>   requiredActions="portal"
>   fallback={<p>Upgrade to access the billing portal.</p>}
> >
>   <p>You have portal access.</p>
> </BillingGate>
> ```

> [tab] Svelte
>
> ```svelte theme={null}
> <BillingGate snapshot={snapshot} requiredActions="portal">
>   {#snippet children()}
>     <p>You have portal access.</p>
>   {/snippet}
>   {#snippet fallback()}
>     <p>Upgrade to access the billing portal.</p>
>   {/snippet}
> </BillingGate>
> ```

## Usage limits

Catalog plans can carry `limits` (arbitrary numeric keys like `projects` or `aiMessages`). `evaluateUsageLimits` compares your app's usage counters against the active plan's limits:

```ts theme={null}
import { evaluateUsageLimits } from "@creem_io/convex/react"; // or /svelte

const usageLimits = evaluateUsageLimits({
  catalog: billingCatalog,
  planId: activePlanId,
  usage: {
    projects: 3,
    aiMessages: 72,
  },
});
```

The library evaluates the limits. Your app owns the actual usage counters and decides where they live.

> [!WARNING]
>
> UI gates are user experience, not security. Protected backend actions must check billing state
> server-side. Read the snapshot inside your Convex function before doing the work.

## UI permissions

`BillingPermissions` controls which widget buttons are enabled. Use it for role-based UI, such as letting only org admins manage billing. Set it once at the provider:

```tsx title="Account page" theme={null}
<CreemConvexProvider
  api={billingApi}
  permissions={{
    canCheckout: isAdmin,
    canChangeSubscription: isAdmin,
    canCancelSubscription: isAdmin,
    canResumeSubscription: isAdmin,
    canUpdateUnits: isAdmin,
    canAccessPortal: isAdmin,
    canManageBillingEmail: isAdmin,
  }}
>
  ...
</CreemConvexProvider>
```

Disabled permissions render greyed-out buttons. This is cosmetic gating only. Enforce the real rules in your Convex functions, as described in [Advanced → Custom auth and RBAC](/code/sdks/convex/advanced#custom-auth-and-rbac).

## Account widgets

### Billing portal

Opens the Creem customer portal, which is where payment methods, billing details, and invoice documents live. It hides itself when the entity has no Creem customer record yet, since customers are created on first checkout:

```tsx title="Account page" theme={null}
<BillingPortal />
<BillingPortal>Manage billing & invoices</BillingPortal>
```

Requires `customers.portalUrl` in the connected API.

### Billing email

The Creem customer portal does not let a customer change the email address
invoices and receipts go to. `<BillingEmail>` does: it shows the address Creem
currently uses, and saves a new one through Creem's customer API.

```tsx title="Account page" theme={null}
<BillingEmail />
```

Like the portal button, it renders nothing until the entity has a Creem
customer, and nothing when `canManageBillingEmail` is `false`. It reloads when
the billing entity changes. Each request also carries the entity the form
shows, and the generated actions refuse it when your resolver now returns a
different one, so switching organizations in another tab never saves one
organization's address into another. A failed load offers a retry button.

Requires `customers.billingEmail` and `customers.updateBillingEmail` in the
connected API. Export `customersBillingEmail` and `customersUpdateBillingEmail`
from `convex/billing.ts` and `connectCreemApi` wires them:

```ts title="convex/billing.ts" theme={null}
export const customersBillingEmail = customers.billingEmail;
export const customersUpdateBillingEmail = customers.updateBillingEmail;
```

The generated actions let any caller your `resolve` accepts change the
entity's billing email. If only billing admins may do that, write your own
action with `customersUpdateBillingEmailArgs`, keep the `expectedEntityId`
check, and check the role before calling
`creem.customers.updateBillingEmail`, as in
[Advanced → Custom auth and RBAC](/code/sdks/convex/advanced#custom-auth-and-rbac).

Creem rejects an address that another customer of your store already uses. The
widget then shows its generic save error. When the same person checked out for
several of your billing entities, those entities share one Creem customer; the
widget then refuses the change and says the address is shared, because it is
also the other entities' billing address.

`<BillingEmail />` is the ready-made layout. For your own markup, compose the
parts inside `<BillingEmail.Root>`; the root keeps the state and wires the
label, description, and error to the input:

```tsx title="Account page" theme={null}
<BillingEmail.Root className="rounded-xl border p-6">
  <BillingEmail.Label />
  <div className="flex gap-2">
    <BillingEmail.Input className="flex-1" />
    <BillingEmail.Save>Update</BillingEmail.Save>
  </div>
  <BillingEmail.Status />
  <BillingEmail.Error />
  <BillingEmail.Retry />
</BillingEmail.Root>
```

Svelte uses the same names: `<BillingEmail.Root>`, `<BillingEmail.Input />`,
and so on. See the [reference](/code/sdks/convex/reference#component-reference) for
every part.

### Billing history

Paginated transaction history, backed by Creem's transaction search. This renders transaction rows, not invoice documents:

```tsx title="Account page" theme={null}
<BillingHistory pageSize={5} />
```

![A billing history table with Date, Description, Type, Status, and Amount columns listing five paid transactions, above a pager running from page 1 to page 22](https://mintcdn.com/creem/IA-lLh1OWoZ0Tbxw/images/convex/billing-history-light.webp?fit=max\&auto=format\&n=IA-lLh1OWoZ0Tbxw\&q=85\&s=750f7765a6f65a1e82cbc9cdcbd5e40f)

Requires `transactions.search` in the connected API. Export `transactionsSearch` from `convex/billing.ts` and `connectCreemApi` wires it automatically.

> [!NOTE]
>
> **Portal-only today.** Payment methods, billing details, and invoice documents are handled by
> Creem's hosted portal, which `<BillingPortal>` opens for the customer. Prefer them embedded in
> your own UI as Widgets? Vote for [payment method, billing preference, and invoice
> APIs](https://creem.featurebase.app/p/payment-method-billing-preference-and-invoice-apis).

### Payment recovery

When a subscription is past due or a payment failed, surface it and route the user to the portal to fix their payment method:

```tsx title="Account page" theme={null}
<PaymentRecoveryBanner snapshot={snapshot} />
<PaymentRecoveryButton />
```

![A yellow past-due banner above a red payment-failed banner, followed by an Update payment method button](https://mintcdn.com/creem/IA-lLh1OWoZ0Tbxw/images/convex/payment-recovery-light.webp?fit=max\&auto=format\&n=IA-lLh1OWoZ0Tbxw\&q=85\&s=6fb5766466482b00200a787b73ddf65b)

The banner derives its state from `snapshot.paymentRecoveryState` (or accepts an explicit state). The button reads `customers.portalUrl` from the provider like every other connected widget, and renders nothing when no portal action is wired.

### Checkout success

Show a confirmation banner when the user returns from checkout. Creem's query parameters are parsed for you:

```tsx title="Account page" theme={null}
<CheckoutSuccessSummary />
```

React additionally exports a `useCheckoutSuccessParams()` hook returning the parsed params.

### Status banners

Presentational components for specific states, fed from the snapshot:

| Component | Shows |
| - | - |
| `ScheduledChangeBanner` | Scheduled cancellation or pending period-end update, with undo/resume |
| `TrialLimitBanner` | Trial expiration notice |
| `PaymentWarningBanner` | Pending, refunded, or partially refunded payment warning |

## Server-side entitlement checks

The same snapshot powers backend enforcement:

```ts title="convex/projects.ts" theme={null}
export const createProject = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const snapshot = await creem.getBillingSnapshot(ctx, {
      entityId: user.orgId ?? user._id,
    });
    // `access` only contains entitlements that are currently valid, so the
    // presence of a subscription item is the check. Do not add
    // `a.status === "active"`: that would deny users on a trial or in the
    // `past_due` dunning grace period, who should still have access.
    const hasPaidAccess = snapshot.access.some((a) => a.kind === "subscription");
    const projectCount = await countProjects(ctx, user.orgId ?? user._id);
    if (!hasPaidAccess && projectCount >= FREE_PROJECT_LIMIT) {
      throw new ConvexError("Upgrade to create more projects");
    }
    // ...create the project
  },
});
```

Widget gates keep the UI honest. This check is what actually protects the feature.

### Checking a single subscription

When you gate on `subscriptions.getCurrent` rather than the snapshot, test the
**status** - never the mere existence of a subscription. A returned
subscription may be `unpaid` or `paused`, in which case it must not grant
access:

```ts theme={null}
import { isActiveSubscriptionStatus } from "@creem_io/convex";

const subscription = await creem.subscriptions.getCurrent(ctx, { entityId });
const hasAccess = isActiveSubscriptionStatus(subscription?.status);
```

`isActiveSubscriptionStatus` treats `active`, `trialing`, `scheduled_cancel`,
and `past_due` as entitling. `past_due` is a payment-retry window rather than a
loss of access - surface it with
[`PaymentRecoveryBanner`](#payment-recovery) instead of cutting the user off.

---

# Integration Guide
Source: https://docs.creem.io/code/sdks/convex/integration

Sequential, self-contained setup guide for the Creem Convex component — optimized for AI-agent-driven greenfield and brownfield integrations.

> [!NOTE]
>
> This guide is the complete setup sequence in one page, with validation steps — optimized for AI
> agents and for careful step-by-step integration (agents can fetch it as markdown by appending
> `.md` to this page's URL). For learning the component and ongoing development, start with the
> [Quickstart](/code/sdks/convex/quickstart) and its sibling pages.

This guide walks through a complete Convex Creem integration for React or Svelte.

Use this order:

1. Set up the Convex component and webhook route.
2. Export the connected Convex billing API.
3. Define the browser-side billing catalog.
4. Wrap your billing UI in `CreemConvexProvider`.
5. Choose the billing path you need: subscriptions, one-time products, credits, account tools, or usage gates.

For brownfield projects, first inventory the billing integration you are replacing. Agent automation can add the Convex Creem component, routes, and catalog wiring, but it cannot know which old provider settings are still safe to remove from your deployment or payment dashboard. Before switching traffic, check:

* Existing webhook paths in your app and payment provider dashboard, such as `/api/stripe/webhook`, `/api/billing/webhook`, `/webhooks/lemonsqueezy`, or other custom billing endpoints. Keep them only if another live billing flow still depends on them.
* Public client env vars for the old billing UI, such as product, price, plan, checkout, or publishable-key variables in `VITE_*`, `NEXT_PUBLIC_*`, or `PUBLIC_*` namespaces.
* Server env vars for the old billing system, such as API keys, webhook signing secrets, customer portal configuration, price IDs used by server actions, or framework route secrets.
* Background jobs, scheduled syncs, or server functions that still read the old billing env vars or process the old webhook events.

Clean up the old webhook registrations and env vars manually after confirming the Convex Creem webhook is receiving events and any necessary historical data has been migrated or retained. Do not delete old secrets before rollback and data-retention requirements are clear.

***

## 1. Install

Install the package plus the peer dependencies for the frontend framework you use.

```bash theme={null}
npm install @creem_io/convex convex creem
```

For Svelte widgets:

```bash theme={null}
npm install svelte convex-svelte @ark-ui/svelte
```

For React widgets:

```bash theme={null}
npm install react react-dom @ark-ui/react
```

***

## 2. Register the Convex component

Create or update `convex/convex.config.ts`:

```ts theme={null}
import { defineApp } from "convex/server";
import creem from "@creem_io/convex/convex.config";

const app = defineApp();
app.use(creem);

export default app;
```

Set Creem secrets in Convex:

```bash theme={null}
npx convex env set CREEM_API_KEY <your_creem_api_key>
npx convex env set CREEM_WEBHOOK_SECRET <your_creem_webhook_signing_secret>
npx convex env set CREEM_SERVER test
```

`CREEM_SERVER=test` points the component at the Creem test API, matching a test-mode API key. Set it to `prod` (or omit it) when deploying with a production key.

If you use credit packs, also set a server-side product ID. Do not trust a browser-exposed product ID for webhook fulfillment:

```bash theme={null}
npx convex env set CREEM_ONETIME_CREDITS prod_...
```

***

## 3. Export the Convex billing API

Create `convex/billing.ts`. Replace the body of `billingIdentity` with your real auth and entity logic: the resolver gets a context with only `runQuery`, so it reads the caller through that internal query. `entityId` is the billing owner; use the user ID for user billing or the org/team ID for organization billing.

```ts theme={null}
import { Creem, defineBillingCatalog, type ApiResolver } from "@creem_io/convex";
import { components, internal } from "./_generated/api";
import { action, internalAction, internalQuery } from "./_generated/server";
import { ConvexError, v } from "convex/values";

const creditsProductId = process.env.CREEM_ONETIME_CREDITS;
const serverBillingCatalog = creditsProductId
  ? defineBillingCatalog({
      version: "server",
      plans: [
        {
          planId: "ai-credits-100",
          category: "paid",
          billingType: "onetime",
          creemProductIds: {
            custom: creditsProductId,
          },
          creditGrant: {
            amount: "100",
            accountName: "credits",
            unitLabel: "credits",
            refundBehavior: "revoke_on_full_refund",
          },
        },
      ],
    } as const)
  : undefined;

export const creem = new Creem(components.creem, {
  ...(serverBillingCatalog ? { billingCatalog: serverBillingCatalog } : {}),
  cancelMode: "scheduled",
});

// Return `null` for an unauthenticated caller. Public pricing pages depend on
// that. Anything thrown here counts as a real failure: it is logged and
// rethrown instead of silently rendering the logged-out state.
export const billingIdentity = internalQuery({
  args: {},
  returns: v.union(
    v.object({ userId: v.string(), email: v.string(), entityId: v.string() }),
    v.null(),
  ),
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    return {
      userId: identity.subject,
      email: identity.email!,
      entityId: identity.subject, // for org billing, return the verified org ID
    };
  },
});

const resolve: ApiResolver = (ctx) => ctx.runQuery(internal.billing.billingIdentity);

const {
  uiModel,
  snapshot,
  checkouts,
  subscriptions,
  products,
  customers,
  transactions,
  plans,
  orders,
  credits,
} = creem.api({ resolve });

export { uiModel, snapshot };
export const checkoutsCreate = checkouts.create;
export const subscriptionsUpdate = subscriptions.update;
export const subscriptionsCancel = subscriptions.cancel;
export const subscriptionsResume = subscriptions.resume;
export const subscriptionsCancelScheduledUpdate = subscriptions.cancelScheduledUpdate;
export const subscriptionsPause = subscriptions.pause;
export const subscriptionsList = subscriptions.list;
export const subscriptionsListAll = subscriptions.listAll;
export const productsList = products.list;
export const productsGet = products.get;
export const customersRetrieve = customers.retrieve;
export const customersPortalUrl = customers.portalUrl;
export const customersBillingEmail = customers.billingEmail;
export const customersUpdateBillingEmail = customers.updateBillingEmail;
export const transactionsSearch = transactions.search;
export const plansActivate = plans.activate;
export const ordersList = orders.list;
export const creditsGetBalance = credits.getBalance;
export const creditsListEntries = credits.listEntries;

export const generateImage = action({
  args: { requestId: v.string() },
  returns: v.object({ creditsConsumed: v.string() }),
  handler: async (ctx, args) => {
    const identity = await resolve(ctx);
    if (!identity) throw new ConvexError("Not authenticated");
    await creem.credits.debitForEntity(ctx, {
      entityId: identity.entityId,
      amount: "10",
      reference: "generate_image",
      // A stable key per logical operation. A timestamp would make every
      // retry a fresh debit, which is the opposite of idempotent.
      idempotencyKey: `generate_image_${args.requestId}`,
    });
    return { creditsConsumed: "10" };
  },
});

export const syncBillingProducts = internalAction({
  args: {},
  returns: v.object({ synced: v.boolean() }),
  handler: async (ctx) => {
    await creem.syncProducts(ctx);
    return { synced: true };
  },
});
```

Security boundary:

* `export const creem = new Creem(...)` exports a normal server-side object for other Convex modules such as `http.ts`; it does not register a client-callable Convex function.
* Functions returned by `creem.api({ resolve })` become public when exported from `convex/billing.ts`.
* `resolve` must authenticate the caller and authorize the selected user or organization. Generated functions then bind customers, subscriptions, transactions, and credit reads to that resolved `entityId`.
* Privileged credit operations are intentionally absent from the generated public API. Put grants and spending behind app-owned actions whose amount, reference, and idempotency policy are controlled on the server.

What to consider:

* Export only capabilities your UI needs. If you omit `subscriptions.cancel`, cancel buttons disappear.
* Use `cancelMode: "scheduled"` when canceling should keep access until the current period ends. Use `"immediate"` when cancellation should end access immediately.
* Put credit grants in the server catalog because webhooks run on the server.
* `syncBillingProducts` is intentionally an `internalAction`. Trigger it from the Convex CLI, dashboard, or another trusted internal function, not from browser UI.
* App-owned credit spending, such as `generateImage`, should call `creem.credits.debitForEntity` with server-controlled business inputs. The credits widget only displays and refreshes balance state.

***

## 4. Register the webhook route

Create or update `convex/http.ts`:

```ts theme={null}
import { httpRouter } from "convex/server";
import { creem } from "./billing";

const http = httpRouter();

creem.registerRoutes(http, {
  path: "/creem/events",
  events: {
    "checkout.completed": async (_ctx, event) => {
      console.log("Checkout completed", event);
    },
    "subscription.update": async (_ctx, event) => {
      console.log("Subscription updated", event);
    },
  },
});

export default http;
```

In Creem, set the webhook endpoint to:

```text theme={null}
https://<your-convex-site-url>/creem/events
```

The component stores customers, subscriptions, orders, refunds, disputes, and credit grants from supported Creem events.

### Create the products

Every plan in your catalog maps to a Creem product. Create them in the dashboard, or with the [CLI](/ai/for-agents/cli). Running it through `npx` avoids installing anything globally on the developer's machine:

```bash theme={null}
npx @creem_io/cli login --api-key creem_test_YOUR_KEY

npx @creem_io/cli products create \
  --name "Basic" \
  --description "For small teams" \
  --price 1900 \
  --currency USD \
  --billing-type recurring \
  --billing-period every-month
```

Use the same Creem API key you set as `CREEM_API_KEY` in step 2. `brew` and global `npm` installs are also available; see the [CLI guide](/ai/for-humans/cli).

Repeat for every plan and billing cycle you offer. A plan billed monthly and yearly needs two products. `creem products list --json` prints the IDs for scripting.

`--billing-period` accepts `every-month`, `every-three-months`, `every-six-months`, or `every-year`, and is required when `--billing-type` is `recurring`. Use `--billing-type onetime` for one-time products and credit packs.

### Sync them into Convex

Once the products exist, pull their metadata into Convex:

```bash theme={null}
npx convex run billing:syncBillingProducts
```

This works with the internal action above. If you expose your own admin-only public action instead, protect it server-side and keep it out of client-facing billing pages.

***

## 5. Add CSS

Import the package CSS in your app CSS entry point:

```css theme={null}
@import "tailwindcss";
@import "@creem_io/convex/styles";
```

***

## 6. Define the browser billing catalog

Create a shared catalog file in your frontend. Import from the framework entry you are using (`/svelte` or `/react`).

```ts theme={null}
import { defineBillingCatalog } from "@creem_io/convex/svelte";

export const billingCatalog = defineBillingCatalog({
  version: "1",
  defaultPlanId: "free",
  plans: [
    {
      planId: "free",
      category: "free",
      title: "Free",
      description: "For individuals getting started",
      limits: { projects: 1, aiMessages: 50 },
    },
    {
      planId: "basic",
      category: "paid",
      billingType: "recurring",
      title: "Basic",
      creemProductIds: {
        "every-month": import.meta.env.VITE_CREEM_SUB_BASIC_MONTHLY,
      },
      limits: { projects: 5, aiMessages: 250 },
    },
    {
      planId: "premium",
      category: "paid",
      billingType: "recurring",
      title: "Premium",
      recommended: true,
      creemProductIds: {
        "every-month": import.meta.env.VITE_CREEM_SUB_PREMIUM_MONTHLY,
        "every-year": import.meta.env.VITE_CREEM_SUB_PREMIUM_ANNUAL,
      },
      limits: { projects: 100, aiMessages: 2500 },
    },
    {
      planId: "enterprise",
      category: "enterprise",
      title: "Enterprise",
      contactUrl: "https://example.com/contact",
    },
  ],
} as const);
```

What to consider:

* `creemProductIds` maps billing cycles to Creem product IDs.
* Supported recurring cycles are `every-month`, `every-three-months`, `every-six-months`, and `every-year`.
* If a plan has multiple cycles, the interval selector appears automatically.
* Product IDs used only by frontend widgets may live in your framework's public client env namespace, such as Vite `VITE_*`, Next.js `NEXT_PUBLIC_*`, or SvelteKit `PUBLIC_*`. Trusted webhook fulfillment data must live in Convex env vars.

***

## 7. Connect Svelte

In Svelte, initialize Convex once with `setupConvex`, create a `ConnectedBillingApi`, and wrap widgets in `CreemConvexProvider`. The provider is the required integration boundary. `ConvexCreemProvider` is not an exported component name; the package exports `CreemConvexProvider`.

```svelte theme={null}
<script lang="ts">
  import { setupConvex } from "convex-svelte";
  import {
    CreemConvexProvider,
    Subscription,
    BillingPortal,
    connectCreemApi,
    plansOf,
  } from "@creem_io/convex/svelte";
  import { api } from "../convex/_generated/api.js";
  import { billingCatalog } from "./billingCatalog";

  const convexUrl = import.meta.env.VITE_CONVEX_URL as string | undefined;
  if (!convexUrl) throw new Error("VITE_CONVEX_URL is required");
  setupConvex(convexUrl);

  // Maps every generated `convex/billing.ts` export onto the widget API.
  // A missing or mis-wired export is a compile error, not a blank widget.
  const connectedApi = connectCreemApi(api.billing);
</script>

<CreemConvexProvider api={connectedApi} catalog={billingCatalog}>
  <Subscription.Root plans={plansOf(billingCatalog, ["free", "premium"])} />
  <BillingPortal />
</CreemConvexProvider>
```

Important: connected widgets must be rendered inside `CreemConvexProvider`. Do not pass `api={...}` directly to `Subscription.Root`, `Product.Root`, `BillingPortal`, or `BillingHistory`.

The provider-level `ConnectedBillingApi` decides which paths are available:

| API field | Used by | If omitted |
| - | - | - |
| `uiModel` | All connected widgets | Widgets cannot load billing state. |
| `checkouts.create` | `Subscription.Root`, `Product.Root` | Subscribe/buy buttons cannot create checkout sessions. |
| `subscriptions.update` | Plan switches, unit changes, period-end updates | Switch and unit update controls are unavailable. |
| `subscriptions.cancel` | Subscription cancel buttons | Cancel controls are unavailable. |
| `subscriptions.resume` | Scheduled-cancel resume controls | Resume/undo cancel controls are unavailable. |
| `subscriptions.cancelScheduledUpdate` | App-side period-end update undo | Pending period-end update undo is unavailable. |
| `plans.activate` | App-owned plans (free plans, no-card trials) | Trial and free plan cards cannot be activated. |
| `customers.portalUrl` | `BillingPortal`, `PaymentRecoveryButton` | Portal buttons cannot open the Creem customer portal. |
| `customers.billingEmail` | `BillingEmail` | The billing email form is hidden. |
| `customers.updateBillingEmail` | `BillingEmail` | The billing email form is hidden. |
| `transactions.search` | `BillingHistory` | Billing history cannot render. |
| `credits.getBalance` | `Credits.Root` | Credit balance UI cannot load. |

Use `createCreemSvelte` when you want one typed binding object:

```svelte theme={null}
<script lang="ts">
  import {
    CreemConvexProvider,
    Subscription,
    BillingPortal,
    createCreemSvelte,
  } from "@creem_io/convex/svelte";

  const billing = createCreemSvelte({
    catalog: billingCatalog,
    api: connectedApi,
    defaultCycle: "every-month",
  });
</script>

<CreemConvexProvider {...billing}>
  <Subscription.Root plans={billing.planIds} />
  <BillingPortal />
</CreemConvexProvider>
```

You can also read `uiModel` directly once for account-level UI such as payment recovery and usage gates:

```svelte theme={null}
<script lang="ts">
  import { useQuery } from "convex-svelte";
  import { CheckoutSuccessSummary } from "@creem_io/convex/svelte";
  import { api } from "../convex/_generated/api.js";

  const billingModelQuery = useQuery(api.billing.uiModel, {});
  const snapshot = $derived(billingModelQuery.data?.snapshot ?? null);
  const checkoutSearch =
    typeof window === "undefined" ? "" : window.location.search;
</script>

<CheckoutSuccessSummary search={checkoutSearch} />
```

***

## 8. Connect React

React uses the same `ConnectedBillingApi` shape. The difference is your normal Convex React client setup.

```tsx theme={null}
import {
  CreemConvexProvider,
  Subscription,
  BillingPortal,
  createCreemReact,
  connectCreemApi,
  plansOf,
} from "@creem_io/convex/react";
import { api } from "../convex/_generated/api";
import { billingCatalog } from "./billingCatalog";

const connectedApi = connectCreemApi(api.billing);

const billing = createCreemReact({
  catalog: billingCatalog,
  api: connectedApi,
  defaultCycle: "every-month",
});

export function PricingPage() {
  return (
    <CreemConvexProvider {...billing}>
      <Subscription.Root plans={plansOf(billing.catalog, ["free", "premium"])} />
      <BillingPortal />
    </CreemConvexProvider>
  );
}
```

***

## 9. Choose your billing path

Use the closest path as your starting point.

| Scenario | Main API to configure | Considerations |
| - | - | - |
| One paid plan | `Subscription.Root plans={["pro"]}` | Smallest catalog-driven subscription setup. |
| Simple upgrade choice | `plans={["basic", "premium"]}` | Good default for most SaaS pricing pages. |
| Monthly/yearly or more cycles | `creemProductIds` with several cycle keys | The interval selector appears only when multiple cycles exist. |
| Plans split by audience | `groups={[...]}` | Group selector controls visible plans; unit plans can show a picker. |
| Quantity from app state | `units={memberCount}` | Keep Creem quantity synced when the app count changes. |
| Groups with different intervals | `groups` plus multi-cycle products | The active group controls available billing cycles. |
| No-card trial before choosing free or paid | `category: "trial"` plus `plans.activate` | Component records once-per-entity history and can expire trials by `eligibilityScopeId`; your app owns quotas. |
| Checkout requires terms, auth, or policy consent | `onBeforeCheckout`, `onBeforePlanChange`, `onBeforePlanActivation` | Return `false` to stop the billing action. Enforce real permissions server-side too. |
| App-owned card markup | `unstyled`, `Subscription.Grid`, `Subscription.Item`, slots | The root still owns checkout, switch, cancel, units, and active state. |
| Typed plan IDs and one binding object | `createCreemSvelte` or `createCreemReact` | Recommended for production apps. |
| Downgrades apply at period end | `updateBehavior` resolver and `cancelScheduledUpdate` export | App-side scheduled updates are tracked in Convex until applied. |
| One-time product sold once | `Product.Root` with `Product.Item type="one-time"` | Shows "Owned" after purchase. |
| Mutually exclusive one-time products | `Product.Root transition={[...]}` | Use `via_product` for delta-priced upgrades. |
| Repeatable packs or consumables | `Product.Item type="recurring"` and optional `Credits.Root` | Repeating products do not show "Owned"; credit grants should be server-owned. |
| Past-due or failed-payment UI | `PaymentRecoveryBanner`, `PaymentRecoveryButton` | Button needs `customers.portalUrl`; banners can derive from snapshot or accept an explicit state. |
| Transaction history | `BillingHistory` and `transactions.search` | This is transaction history, not full invoice rendering. |
| Invoices go to a separate billing address | `BillingEmail` with `customers.billingEmail` and `customers.updateBillingEmail` | Changes the Creem customer email; the Creem portal cannot. |
| Features depend on plan or payment state | `BillingGate`, `evaluateUsageLimits` | Billing state gates access; your app still measures usage. |

The external paths are:

* `/creem/events` — Convex HTTP webhook endpoint for Creem.
* Creem checkout URL — opened by `checkouts.create`.
* Creem customer portal URL — opened by `customers.portalUrl`.
* Your checkout success URL — defaults to the current page path when `successUrl` is not passed.

Detailed feature guides: [Subscriptions](/code/sdks/convex/subscriptions), [One-Time Products & Credits](/code/sdks/convex/one-time-and-credits), [Entitlements & Account UI](/code/sdks/convex/entitlements), [Advanced](/code/sdks/convex/advanced).

***

## 10. Environment placement checklist

Use your app framework's public client env namespace only for values the browser needs to render widgets or start checkout, such as product IDs referenced by the frontend catalog:

```text theme={null}
Vite:       VITE_CREEM_SUB_BASIC_MONTHLY=prod_...
Next.js:    NEXT_PUBLIC_CREEM_SUB_BASIC_MONTHLY=prod_...
SvelteKit:  PUBLIC_CREEM_SUB_BASIC_MONTHLY=prod_...
```

Trusted server values are set with Convex, not in `.env` files:

```bash theme={null}
npx convex env set CREEM_API_KEY <your_creem_api_key>
npx convex env set CREEM_WEBHOOK_SECRET <your_creem_webhook_signing_secret>
npx convex env set CREEM_SERVER test
npx convex env set CREEM_ONETIME_CREDITS prod_...
```

In brownfield projects, also remove stale billing env vars after the migration is verified. Old provider values usually live in several places: local `.env*` files, hosting provider env settings, CI secrets, Convex env, and the payment provider dashboard. Search for the old provider name and old public prefixes so unused webhook secrets, price IDs, product IDs, publishable keys, and API keys do not linger.

***

## 11. Validation

Before shipping an integration:

* Type-check and lint your app with your project's usual commands.
* Run `timeout 30 npx convex dev --once` and confirm the deployment pushes without errors.
* Complete a test-mode checkout with a [test card](/getting-started/test-mode#testing-payments) and confirm the webhook writes billing state (check the Convex dashboard data browser and logs).
* Confirm the widgets reflect the new subscription without a page reload.

---

# Migration
Source: https://docs.creem.io/code/sdks/convex/migration

Upgrade the Creem Convex component from 0.3.x, and retire a previous billing provider safely.

Two one-time jobs. Neither is needed for a new integration.

## Upgrading from 0.3.x

v2 (0.4.0) is a breaking release. The tables below map every removed or changed API to its replacement.

#### `creem` is now a peer dependency

`creem` moved out of this package's `dependencies`, so it is no longer installed
for you. Add it to your app or the package will fail to resolve at runtime:

```bash theme={null}
pnpm install @creem_io/convex convex creem
```

Svelte apps also need **Svelte 5.25 or newer**. The widgets ship as uncompiled
`.svelte` source and reassign `$derived` state, which earlier 5.x releases
reject at compile time.

If you share a billing catalog between server and browser code, import the
helpers from `@creem_io/convex/core` rather than the root entry — the root is
the server client and pulls the Creem Node SDK into your browser bundle:

```ts theme={null}
import { defineBillingCatalog } from "@creem_io/convex/core";
```

#### Removed primitives

These exports were deleted. Importing them is a build failure.

| Removed | Replacement |
| - | - |
| `SegmentControl` | `SegmentGroup` — same segmented control, renamed |
| `BillingToggle` | `Subscription.IntervalSelector` inside a `Subscription.Root`, or `SegmentGroup` standalone |
| `OneTimeCheckoutButton` | `Product.Item` for a full card, or `CheckoutButton` for a bare button |
| `OneTimePaymentStatusBadge` | `CheckoutSuccessSummary`, or render your own from `parseCheckoutSuccessParams` |

`BillingToggle` was a thin wrapper that rendered cycle labels into a
`SegmentGroup`. Inside a `Subscription.Root`, `Subscription.IntervalSelector`
replaces it and is already wired to the root's cycles; outside one, compose
`SegmentGroup` directly.

#### Typed connected API and `connectCreemApi`

`ConnectedBillingApi` fields are now typed by function kind, args, **and**
return type, so wiring the wrong generated export fails to compile. Build the
object with `connectCreemApi(api.billing)` instead of by hand.

| Previous API | New API |
| - | - |
| Hand-written `{ uiModel, checkouts: { create }, … }` | `connectCreemApi(api.billing)` |
| `FunctionReference<"query">` (untyped) | `UiModelFunction` and friends |

#### Resolver returns `null` for anonymous callers

`ApiResolver` now returns `ResolvedBillingIdentity | null`. Returning `null` is
the anonymous signal; a thrown error is a real failure that is logged and
rethrown instead of silently degrading a signed-in user to the logged-out view.

| Previous API | New API |
| - | - |
| `throw new Error("Not authenticated")` | `return null` |
| Every resolver error swallowed by `uiModel` | Only `null` (or `CreemNotAuthenticatedError`) means "unauthenticated" |

#### `subscriptions.update` is a discriminated union

| Previous API | New API |
| - | - |
| `{ productId, updateBehavior? }` | `{ kind: "plan", productId, updateBehavior? }` |
| `{ units, updateBehavior? }` | `{ kind: "units", units, updateBehavior? }` |
| `{ freePlanId, updateBehavior? }` | `{ kind: "app-plan", appPlanId, updateBehavior? }` |

Those combinations no longer typecheck, and `parseSubscriptionUpdateArgs`
re-checks them for calls arriving over the wire. A plan switch no longer accepts
`units`: Creem applies a product upgrade and a quantity change as separate
operations, so send a second `kind: "units"` update instead. Unit counts are
validated server-side (integer, 1 – 1,000,000).

#### Widget namespaces are plain objects

`<Subscription>`, `<Product>`, and `<Credits>` are no longer callable
components. `Subscription` and `Product` used to alias their `Item`, while
`Credits` aliased its `Root`. Rendering the bare namespace silently produced
the wrong element.

| Previous API | New API |
| - | - |
| `<Subscription>` | `<Subscription.Item>` |
| `<Product>` | `<Product.Item>` |
| `<Credits>` | `<Credits.Root>` |

#### Binding and provider props

`createCreemReact` and `createCreemSvelte` no longer return `config`, which the
provider never accepted. The binding is spreadable:

| Previous API | New API |
| - | - |
| `<CreemConvexProvider api={b.api} catalog={b.catalog} …>` | `<CreemConvexProvider {...b}>` |
| `createCreemReact({ …, config: { onBeforeCheckout } })` | `onBeforeCheckout` as a provider prop |
| `BillingProviderConfig` | removed |

`PaymentRecoveryButton` now reads `customers.portalUrl` from the provider;
`portalUrl` is an optional override rather than a required prop.

#### Model and return shapes

| Previous | Now |
| - | - |
| `ConnectedBillingModel.user._id` | `user.id` (generic across integrations) |
| `uiModel` / `snapshot` returned `any` | Real Convex `returns` validators and inferred types |
| `credits.listEntries` returned an SDK page iterator | `{ entries[], hasMore }` |
| `transactions.search` returned raw SDK rows | Projected `ConnectedTransactionList` |
| `BillingContextValue` (flat, unimplemented) | Nested `{ model, isLoading, error, … }` contract |
| `subscriptions.getCurrent` threw when the product was missing | Returns `product: null` |

`subscriptions.getCurrent` no longer throws `Product not found` when a
subscription references a product this deployment has not synced yet - that
failure took down every query composed on top of it. `product` is now nullable,
so narrow it before use:

```ts theme={null}
const subscription = await creem.subscriptions.getCurrent(ctx, { entityId });
const planName = subscription?.product?.name ?? "Unknown plan";
```

#### Subscription lifecycle behaviour

These are bug fixes rather than API changes, but they change what your app sees
at runtime, so review any entitlement code you wrote against 0.3.x.

| Behaviour in 0.3.x | Behaviour in 0.4.0 |
| - | - |
| Only `canceled` subscriptions were closed out with `endedAt` | `expired` is closed out too, so it stops counting as the current subscription |
| An expired subscription was still returned by `getCurrent` indefinitely | It is no longer returned once closed out |
| A lapsed trial stayed "active" until some unrelated write re-ran the query | A scheduled mutation closes it at `trialEnd`, so clients update on time |
| A changed Creem customer ID left the entity mapped to the old customer | The mapping is re-pointed, so subscriptions and orders resolve again |
| Orders without a customer ID were stored unreachable | The webhook fails loudly and Creem retries |

> [!WARNING]
>
> If your app granted access by checking that a subscription merely **exists**,
> users on `expired` or `unpaid` subscriptions were silently keeping paid
> access. Gate on the status instead - `isActiveSubscriptionStatus` covers the
> active-like statuses, including the `past_due` dunning grace period:
>
> ```ts theme={null}
> import { isActiveSubscriptionStatus } from "@creem_io/convex";
>
> const subscription = await creem.subscriptions.getCurrent(ctx, { entityId });
> const hasAccess = isActiveSubscriptionStatus(subscription?.status);
> ```
>
> Tightening this may revoke access from users who should never have had it, so
> check your own data before deploying.

#### Provider-based widget API

Connected widgets no longer accept direct `api={billingApi}` props. Wrap the
area that renders billing UI with `CreemConvexProvider` and pass the API,
catalog, permissions, and consent hooks there.

| Previous API | New API |
| - | - |
| `<Subscription.Root api={billingApi} ... />` | `<CreemConvexProvider api={billingApi}><Subscription.Root ... />` |
| `<Product.Root api={billingApi} ... />` | `<CreemConvexProvider api={billingApi}><Product.Root ... />` |
| `<BillingPortal api={billingApi} />` | `<CreemConvexProvider api={billingApi}><BillingPortal />` |
| `<BillingHistory api={billingApi} />` | `<CreemConvexProvider api={billingApi}><BillingHistory />` |
| Widget-level `catalog`, `permissions`, gate hooks | Provider-level defaults, with widget props only for local overrides |

This is intentionally breaking so apps have one billing integration boundary
instead of repeating Convex function references throughout the UI.

#### Unit-based billing rename

The UI widget API now follows Creem's unit-based pricing language. There are no
backward-compatible aliases for the previous seat-specific names.

| Previous API | New API |
| - | - |
| `<Subscription.Item type="seat-based" />` | `<Subscription.Item type="unit-based" />` |
| `<Subscription.Root showSeatPicker />` | `<Subscription.Root showUnitPicker />` |
| `BillingPermissions.canUpdateSeats` | `BillingPermissions.canUpdateUnits` |
| `AvailableAction` value `"update_seats"` | `AvailableAction` value `"update_units"` |
| `subscribedSeats` | `subscribedUnits` |
| `disableSeats` | `disableUnits` |
| `onUpdateSeats` | `onUpdateUnits` |

The `units` prop remains the quantity passed to checkout and subscription
updates. A unit can still represent a seat, but the public API no longer assumes
that seats are the only unit-based pricing use case.

#### Pricing columns

`twoColumnLayout` was removed. Use `columns={2}` for a fixed two-column pricing
grid, or omit it for automatic layout.

#### Product namespace cleanup

`Product.Group` was removed. It was only a compatibility alias for
`Product.Root`, not a real grouping primitive. Render `Product.Root` directly.

| Previous API | New API |
| - | - |
| `<Product.Group>` | `<Product.Root>` |

#### `Subscription.Group` is no longer an alias for `Subscription.Root`

> [!WARNING]
>
> This one fails silently. In 0.3.x `Subscription.Group` was a compatibility
> alias for `Subscription.Root`. It is now a distinct component that renders its
> children only while its `value` matches the root's active group.
>
> Used as a root, it provides no root context and no plans, so it renders
> **nothing at all** — no error, no warning, just an empty pricing section.

| Previous usage | New usage |
| - | - |
| `<Subscription.Group>` as the root | `<Subscription.Root>` |
| — | `<Subscription.Group value="teams">` inside a root, to scope plans |

#### `PricingSection` props

`PricingSection` is a public primitive, and its props changed beyond the
seat→unit rename. (`PricingCard` already took `activePlanId` in 0.3.x and is
unaffected.)

| Previous API | New API |
| - | - |
| `snapshot={snapshot}` | `activePlanId={activePlanId}` |
| `twoColumnLayout` | `columns={2}` |

#### `AvailableAction` covers billing state only

`switch_interval`, `update_units`, and `contact_sales` were removed from
`AvailableAction` and from `snapshot.availableBillingActions`. They described
the *shape of a plan*, not the entity's billing state, and the v2 resolver never
emitted them — so a `BillingGate` requiring one already rendered only its
fallback. Removing them turns that silent no-op into a compile error.

Answer those questions from the catalog entry instead:

| Previous action | Ask instead |
| - | - |
| `switch_interval` | `plan.billingCycles.length > 1` |
| `update_units` | `plan.pricingModel === "unit"` |
| `contact_sales` | `plan.category === "enterprise"` |

`checkout`, `portal`, `cancel`, and `reactivate` are unchanged.

#### `cycleBadges` merges instead of replacing

`<Subscription.IntervalSelector cycleBadges={...} />` in React used to replace
the root's badge map wholesale, so setting one interval's badge silently dropped
the rest. It now merges per interval, falling back to the root's badge for any
interval the prop omits — matching Svelte, which already behaved this way.

To keep the old "replace everything" behaviour, pass a badge for every interval
you render.

#### `orders.list` returns unpaid orders

`orders.list` previously filtered to `status === "paid"`. It now returns every
one-time order, including `pending`, `refunded`, and `partially_refunded` ones,
so the caller decides what counts as owned. `snapshot.access` and
`ownedProductIds` still apply the paid filter for you.

If you treated everything `orders.list` returned as granting access, filter on
status explicitly:

```ts theme={null}
const owned = orders.filter((order) => order.status === "paid");
```

#### App-owned plans and i18n

`freePlans.activate` and `onBeforeFreePlanActivation` were removed:

| Previous API | New API |
| - | - |
| `freePlans.activate({ freePlanId })` | `plans.activate({ planId })` |
| `onBeforeFreePlanActivation({ freePlanId })` | `onBeforePlanActivation({ planId })` |
| `api.freePlans.activate` in provider config | `api.plans.activate` in provider config |

Use the new plan-based API for free, trial, or other app-owned catalog plans.
Convex-Creem writes `snapshot.appPlanAssignments` for the current app-owned
plan; host apps only need a custom `activePlanId` projection when they
intentionally want to override the component-managed assignment. Price interval
suffixes now come from `labels.priceInterval`, so override those labels instead
of formatting `/mo` or `/yr` in application code.

#### App-plan eligibility helpers

`isAppPlanEligible` and `shouldShowPlan` now take an eligibility context object
as their third argument. Pass `activePlanId`, `activeOrScheduledPlanIds`, and
`catalogPlans` explicitly so once-per-entity and scoped trial rules evaluate
against the same billing state as the widgets.

| Previous helper call | Current helper call |
| - | - |
| `shouldShowPlan(plan, activations, activePlanId)` | `shouldShowPlan(plan, activations, { activePlanId })` |
| `isAppPlanEligible(plan, activations, planId)` | `isAppPlanEligible(plan, activations, { activePlanId: planId })` |

For scoped trials, include `activeOrScheduledPlanIds` and `catalogPlans`:

```ts theme={null}
shouldShowPlan(trialPlan, activations, {
  activePlanId,
  activeOrScheduledPlanIds,
  catalogPlans,
});
```

#### Billing Snapshot Contract

`creem.getBillingSnapshot(...)` and the generated
`creem.api({ resolve }).snapshot` query return the canonical `BillingSnapshot`
shape with explicit arrays for subscriptions, one-time orders, and app-owned
plan assignments, plus a derived `access` projection.

| Previous flat field | Current source |
| - | - |
| `activePlanId` | Derive from `snapshot.access` or the relevant row in `snapshot.subscriptions` / `snapshot.appPlanAssignments` |
| `subscriptionProductId` | `snapshot.subscriptions[n].productId` |
| `subscriptionState` | `snapshot.subscriptions[n].status` |
| `recurringCycle` | `snapshot.subscriptions[n].recurringCycle` |
| `availableActions` | `snapshot.availableBillingActions` |
| `payment` | Use payment/order-specific queries or `snapshot.orders` for paid orders |
| `ownedProductIds` | Derive from paid rows in `snapshot.orders` |
| primary subscription fields | Derive from the relevant `snapshot.subscriptions` row |

The generated `uiModel` used by connected widgets exposes the same canonical
snapshot as `uiModel.snapshot`.

#### Product credit grants

`Product.Item` no longer accepts checkout metadata for credit grants. Put
purchase-to-credit mappings in the server-owned billing catalog with
`creditGrant` so webhook fulfillment derives the amount from trusted app code.

| Previous API | New API |
| - | - |
| `<Product.Item checkoutMetadata={{ convexCreemCreditsAmount: "100" }} />` | Catalog entry with `creditGrant: { amount: "100" }` |
| Client-supplied metadata deciding the credits granted after checkout | Server-side `billingCatalog` passed to `new Creem(...)` |
| App code manually deciding whether refunds should reverse granted credits | `creditGrant.refundBehavior` on the catalog entry |

By default, catalog-granted credits are reversed only on full refunds. Configure
`refundBehavior` per product when your app needs proportional (`"prorate"`),
eager (`"debit"`), or manual (`"none"`) refund handling.

***

## Retiring a previous billing provider

Moving from another billing integration (Stripe, LemonSqueezy, a custom setup)? The component's setup is additive, but removing the old system safely needs a manual inventory:

1. **Old webhook endpoints**, both in your app and in the old provider's dashboard (`/api/stripe/webhook`, `/webhooks/lemonsqueezy`, and so on). Keep them only while another live flow depends on them.
2. **Client env vars**: old product, price, plan, and publishable-key variables in the `VITE_*`, `NEXT_PUBLIC_*`, and `PUBLIC_*` namespaces.
3. **Server env vars**: old API keys, webhook secrets, portal config, and price IDs. These hide in several places at once, including local `.env*` files, hosting provider settings, CI secrets, and the old dashboard.
4. **Background jobs**: scheduled syncs or functions still reading old billing env vars or processing old webhook events.

Switch traffic only after the Creem webhook is verifiably receiving events, and don't delete old secrets before rollback and data-retention requirements are clear. The [Integration Guide](/code/sdks/convex/integration) includes this checklist in an agent-executable form.

---

# One-Time Products & Credits
Source: https://docs.creem.io/code/sdks/convex/one-time-and-credits

Sell owned products, consumables, and credit packs with the Creem Convex component, including refund-safe credit grants.

One-time products, consumables, and credit packs.

> [accordion] Where this code goes, and what it assumes
>
> Examples on this page are fragments. They render inside the provider you mounted
> in the [Quickstart](/code/sdks/convex/quickstart):
>
> ```svelte theme={null}
> <CreemConvexProvider api={connectedApi} catalog={billingCatalog}>
>   <!-- examples from this page go here -->
> </CreemConvexProvider>
> ```
>
> If something below does not work, one of these is usually missing. Each links
> straight to the step that sets it up.
>
> * [Component registered](/code/sdks/convex/quickstart#register-component) — `app.use(creem)` in `convex/convex.config.ts`
> * [Secrets set](/code/sdks/convex/quickstart#set-secrets) — `CREEM_API_KEY` and `CREEM_WEBHOOK_SECRET` in Convex env
> * [Billing API exported](/code/sdks/convex/quickstart#export-billing-api) — `convex/billing.ts` calling `creem.api({ resolve })`
> * [Webhook registered](/code/sdks/convex/quickstart#register-webhook) — `creem.registerRoutes(http)` in `convex/http.ts`
> * [Products created](/code/sdks/convex/quickstart#create-products) — one Creem product per plan and billing cycle
> * [Products synced](/code/sdks/convex/quickstart#sync-products) — `npx convex run billing:syncBillingProducts`
> * [Styles imported](/code/sdks/convex/quickstart#import-styles) — `@creem_io/convex/styles` after the Tailwind import
> * [Catalog defined](/code/sdks/convex/quickstart#define-plans) — `billingCatalog` mapping plan IDs to product IDs
> * [Provider mounted](/code/sdks/convex/quickstart#render-pricing-page) — `<CreemConvexProvider>` around your billing UI

## Single owned product

A product purchased once. The card shows "Owned" afterwards and suppresses repeat checkout:

```tsx title="Pricing page" theme={null}
<Product.Root layout="single" styleVariant="pricing">
  <Product.Item type="one-time" title="Lifetime Access" productId="prod_..." />
</Product.Root>
```

## Repeating products (consumables)

`type="recurring"` allows repeat purchases and never shows an "Owned" badge. Use it for credit packs and other consumables:

```tsx title="Pricing page" theme={null}
<Product.Root layout="single" styleVariant="pricing">
  <Product.Item type="recurring" title="100 AI Credits" productId="prod_..." />
</Product.Root>
```

## Credit grants

Credit fulfillment happens in the webhook, on the server. The purchase-to-credit mapping therefore has to live in a server-owned catalog, not in client code. Pass it to the `Creem` constructor in `convex/billing.ts`:

```ts title="convex/billing.ts" theme={null}
const serverBillingCatalog = defineBillingCatalog({
  version: "server",
  plans: [
    {
      planId: "ai-credits-100",
      category: "paid",
      billingType: "onetime",
      creemProductIds: { custom: process.env.CREEM_ONETIME_CREDITS! },
      creditGrant: {
        amount: "100",
        accountName: "credits",
        unitLabel: "credits",
        refundBehavior: "revoke_on_full_refund",
      },
    },
  ],
} as const);

export const creem = new Creem(components.creem, {
  billingCatalog: serverBillingCatalog,
});
```

Set the trusted product ID in Convex env (never read it from a browser-exposed variable for fulfillment):

```bash theme={null}
npx convex env set CREEM_ONETIME_CREDITS prod_...
```

When a `checkout.completed` webhook arrives for that product, the component grants the credits.

### Refund behavior

`creditGrant.refundBehavior` answers one question. What happens to granted credits when the product is refunded?

| Value | Full refund | Partial refund | Use when |
| - | - | - | - |
| `"revoke_on_full_refund"` (default) | Revokes all | Revokes nothing | A purchase is only undone when fully refunded |
| `"prorate"` | Revokes all | Revokes proportional share | The product is clearly divisible (credit packs) |
| `"debit"` | Revokes all | Revokes all | Any refund should invalidate the whole grant |
| `"none"` | Revokes none | Revokes none | Your app handles refund reversals manually |

## Displaying and spending credits

`Credits.Root` renders a default balance card, or you can compose the slots yourself. Spending credits belongs in your own Convex action. The widget only displays and refreshes the balance:

```ts title="convex/billing.ts" theme={null}
// App-owned spend action
export const generateImage = action({
  args: { requestId: v.string() },
  returns: v.object({ creditsConsumed: v.string() }),
  handler: async (ctx, args) => {
    const identity = await resolve(ctx);
    if (!identity) throw new ConvexError("Not authenticated");
    await creem.credits.debitForEntity(ctx, {
      entityId: identity.entityId,
      amount: "10",
      reference: "generate_image",
      // A stable key per logical operation.
      idempotencyKey: `generate_image_${args.requestId}`,
    });
    return { creditsConsumed: "10" };
  },
});
```

> [tab] React
>
> ```tsx title="src/CreditsPanel.tsx" theme={null}
> <Credits.Root unitLabel="credits">
>   {(credits) => (
>     <>
>       <Credits.Title />
>       <Credits.Amount />
>       <Credits.Error />
>       <button
>         onClick={async () => {
>           await convexClient.action(api.billing.generateImage, {
>             requestId: crypto.randomUUID(),
>           });
>           await credits.refresh();
>         }}
>       >
>         Generate image
>       </button>
>     </>
>   )}
> </Credits.Root>
> ```

> [tab] Svelte
>
> ```svelte title="src/routes/+page.svelte" theme={null}
> <Credits.Root unitLabel="credits">
>   {#snippet children(credits)}
>     <Credits.Title />
>     <Credits.Amount />
>     <Credits.Error />
>     <button
>       onclick={async () => {
>         await convexClient.action(api.billing.generateImage, {
>           requestId: crypto.randomUUID(),
>         });
>         await credits.refresh();
>       }}
>     >
>       Generate image
>     </button>
>   {/snippet}
> </Credits.Root>
> ```

![A Credit Balance card showing 490 credits with a refresh icon and a Generate image button costing 10 credits](https://mintcdn.com/creem/IA-lLh1OWoZ0Tbxw/images/convex/credits-balance-light.webp?fit=max\&auto=format\&n=IA-lLh1OWoZ0Tbxw\&q=85\&s=527760bb98e7c26d5a478c721e42a2f8)

The widget needs only `credits.getBalance` in your connected API:

```ts theme={null}
const connectedApi: ConnectedBillingApi = {
  // Other widget capabilities...
  credits: { getBalance: api.billing.creditsGetBalance },
};
```

> [!WARNING]
>
> Keep the spend amount, reference, and idempotency policy in the app-owned backend action. UI code
> can be manipulated; the action is the enforcement point.

## Mutually exclusive products & upgrade paths

When one-time products supersede each other (Basic license → Premium license), declare `transition` rules on the root. Once the user owns a lower tier, only valid upgrade paths render:

```tsx title="Pricing page" theme={null}
<Product.Root
  transition={[
    {
      from: "prod_basic_license",
      to: "prod_premium_license",
      kind: "via_product",
      viaProductId: "prod_basic_to_premium_upgrade",
    },
  ]}
>
  <Product.Item type="one-time" productId="prod_basic_license" />
  <Product.Item type="one-time" productId="prod_premium_license" />
</Product.Root>
```

![Two product cards side by side: Basic at \$400 marked Owned with no buy button, and Premium at \$700 offering an Upgrade button](https://mintcdn.com/creem/IA-lLh1OWoZ0Tbxw/images/convex/product-upgrade-path-light.webp?fit=max\&auto=format\&n=IA-lLh1OWoZ0Tbxw\&q=85\&s=6ae4f3c0bb5bdbd3b502efe51967a747)

Two transition kinds:

* **`via_product`** checks out a dedicated upgrade product, so the customer pays only the difference.
* **`direct`** checks out the target product at full price.

> [!NOTE]
>
> **Handled in your frontend today.** Transition rules are declared on `Product.Root` and applied by
> the widget. One effect worth knowing: a checkout started outside the widget sells the target
> product at full price, since the grouping lives in your app rather than in Creem. Prefer this
> handled by Creem directly? Vote for [grouping non-subscription
> products](https://creem.featurebase.app/p/group-non-subscription-products-and-expose-via-creem-api).

## What to keep in mind

* `type="one-time"` is ownable, `type="recurring"` is repeatable. Choose per product. Both can live in the same `Product.Root`.
* Subscription checkouts also create Creem orders, but the billing snapshot only exposes one-time orders as owned access. See [Concepts](/code/sdks/convex/concepts#the-billing-state-model).
* Full `Product.Root` / `Product.Item` prop tables live in the [Reference](/code/sdks/convex/reference#component-reference).

---

# Quickstart
Source: https://docs.creem.io/code/sdks/convex/quickstart

Set up Creem billing in your Convex app: backend sync, webhook, and a working subscription pricing page.

`@creem_io/convex` connects your Convex backend to Creem. Webhooks keep billing state synced into your Convex database. Pre-built React and Svelte widgets handle checkout, plan switching, and cancellation.

This page gets you to a working two-plan pricing page.

**Before you start**, you need an existing [Convex](https://docs.convex.dev/quickstarts) project with `npx convex dev` running, and [auth configured](https://docs.convex.dev/auth) so `ctx.auth.getUserIdentity()` returns your signed-in user. Without auth, the pricing page renders - but only in its public, logged-out state, and checkout stays unavailable.

> [!NOTE]
>
> **Integrating with an AI agent, or migrating from another billing provider?** Point it at the
> [Integration Guide](/code/sdks/convex/integration). That page holds the whole setup sequence in
> order, with validation steps. Agents can fetch it as raw markdown:
>
> ```text theme={null}
> https://docs.creem.io/code/sdks/convex/integration.md
> ```

## Backend

**1. Install**

```bash theme={null}
npm install @creem_io/convex convex creem
```

**2. Register the component**

```ts title="convex/convex.config.ts" theme={null}
import { defineApp } from "convex/server";
import creem from "@creem_io/convex/convex.config";

const app = defineApp();
app.use(creem);

export default app;
```

**3. Set secrets**

```bash theme={null}
npx convex env set CREEM_API_KEY <your_creem_api_key>
npx convex env set CREEM_WEBHOOK_SECRET <your_creem_webhook_signing_secret>
npx convex env set CREEM_SERVER test
```

Both keys live in the [Developers section](https://creem.io/dashboard/developers) of your dashboard. Toggle [Test Mode](/getting-started/test-mode#activating-test-mode) to get test keys. Set `CREEM_SERVER=prod` (or omit it) when you go live.

**4. Export the billing API**

The `resolve` callback maps your authenticated session to a billing entity. It gets a context with only `runQuery`, so it reads the caller through an internal query of yours. Replace that query's body with your real auth logic:

```ts title="convex/billing.ts" theme={null}
import { Creem, type ApiResolver } from "@creem_io/convex";
import { v } from "convex/values";
import { components, internal } from "./_generated/api";
import { internalAction, internalQuery } from "./_generated/server";

export const creem = new Creem(components.creem);

// Return `null` for an unauthenticated caller. That is what keeps public
// pricing pages working. Anything thrown here counts as a real failure.
export const billingIdentity = internalQuery({
  args: {},
  returns: v.union(
    v.object({ userId: v.string(), email: v.string(), entityId: v.string() }),
    v.null(),
  ),
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    return {
      userId: identity.subject,
      email: identity.email!,
      entityId: identity.subject, // for org billing, return the org ID
    };
  },
});

const resolve: ApiResolver = (ctx) => ctx.runQuery(internal.billing.billingIdentity);

const { uiModel, checkouts, subscriptions, customers } = creem.api({ resolve });

export { uiModel };
export const checkoutsCreate = checkouts.create;
export const subscriptionsUpdate = subscriptions.update;
export const subscriptionsCancel = subscriptions.cancel;
export const subscriptionsResume = subscriptions.resume;
export const customersPortalUrl = customers.portalUrl;

export const syncBillingProducts = internalAction({
  args: {},
  handler: async (ctx) => {
    await creem.syncProducts(ctx);
  },
});
```

> [!TIP]
>
> Keep these export names. `connectCreemApi` on the frontend maps them onto the widget API for you.

**5. Register the webhook**

```ts title="convex/http.ts" theme={null}
import { httpRouter } from "convex/server";
import { creem } from "./billing";

const http = httpRouter();
creem.registerRoutes(http);
export default http;
```

In your Creem dashboard, set the webhook endpoint to your **Convex site URL** plus `/creem/events`:

```text theme={null}
https://<your-deployment>.convex.site/creem/events
```

**6. Create two products**

This quickstart renders a Basic and a Premium plan, so create one Creem product
for each.

> [tab] CLI
>
> [Install the CLI](/ai/for-humans/cli), then sign in with the same test key you
> set in step 3:
>
> ```bash theme={null}
> creem login --api-key creem_test_YOUR_KEY
>
> creem products create \
>   --name "Basic" \
>   --description "For small teams" \
>   --price 1900 \
>   --currency USD \
>   --billing-type recurring \
>   --billing-period every-month
>
> creem products create \
>   --name "Premium" \
>   --description "For growing teams" \
>   --price 4900 \
>   --currency USD \
>   --billing-type recurring \
>   --billing-period every-month
> ```
>
> Each command prints the new `prod_...` ID. `creem products list` shows them again later.

> [tab] Dashboard
>
> Create two recurring products in the [Products section](https://creem.io/dashboard/products)
> of your dashboard, then copy each product ID from its detail page.

Put both IDs in your frontend env file. They are public values that the browser
needs in order to start checkout:

```bash title=".env.local" theme={null}
VITE_CREEM_SUB_BASIC_MONTHLY=prod_...
VITE_CREEM_SUB_PREMIUM_MONTHLY=prod_...
```

> [!NOTE]
>
> Use whichever public prefix your framework expects: `VITE_*` for Vite, `NEXT_PUBLIC_*` for
> Next.js, `PUBLIC_*` for SvelteKit. Your Creem API key is not a public value and stays in Convex
> env, as set above.

**7. Sync products**

Pull the product metadata (names, prices, descriptions) into Convex so the
widgets can render it:

```bash theme={null}
npx convex run billing:syncBillingProducts
```

Billing state now syncs into Convex automatically. The backend is done.

## Frontend

**1. Install UI dependencies**

The widgets are built on [Ark UI](https://ark-ui.com) headless primitives. Add the adapter for your framework to your existing app:

> [tab] React
>
> ```bash theme={null}
> npm install @ark-ui/react
> ```

> [tab] Svelte
>
> ```bash theme={null}
> npm install convex-svelte @ark-ui/svelte
> ```

**2. Set up Tailwind and import styles**

The widgets require **Tailwind CSS v4**. If your project doesn't have it yet, follow the [Tailwind framework guide](https://tailwindcss.com/docs/installation/framework-guides). The steps differ per framework.

Then add the component styles to your CSS entry point, after the Tailwind import:

```css theme={null}
@import "tailwindcss";
@import "@creem_io/convex/styles";
```

**3. Define your plans**

Map stable plan IDs to your Creem product IDs:

> [tab] React
>
> ```ts title="src/billingCatalog.ts" theme={null}
> import { defineBillingCatalog } from "@creem_io/convex/react";
>
> export const billingCatalog = defineBillingCatalog({
>   version: "1",
>   plans: [
>     {
>       planId: "basic",
>       category: "paid",
>       billingType: "recurring",
>       creemProductIds: {
>         "every-month": import.meta.env.VITE_CREEM_SUB_BASIC_MONTHLY,
>       },
>     },
>     {
>       planId: "premium",
>       category: "paid",
>       billingType: "recurring",
>       recommended: true,
>       creemProductIds: {
>         "every-month": import.meta.env.VITE_CREEM_SUB_PREMIUM_MONTHLY,
>       },
>     },
>   ],
> } as const);
> ```

> [tab] Svelte
>
> ```ts title="src/billingCatalog.ts" theme={null}
> import { defineBillingCatalog } from "@creem_io/convex/svelte";
>
> export const billingCatalog = defineBillingCatalog({
>   version: "1",
>   plans: [
>     {
>       planId: "basic",
>       category: "paid",
>       billingType: "recurring",
>       creemProductIds: {
>         "every-month": import.meta.env.VITE_CREEM_SUB_BASIC_MONTHLY,
>       },
>     },
>     {
>       planId: "premium",
>       category: "paid",
>       billingType: "recurring",
>       recommended: true,
>       creemProductIds: {
>         "every-month": import.meta.env.VITE_CREEM_SUB_PREMIUM_MONTHLY,
>       },
>     },
>   ],
> } as const);
> ```

`defineBillingCatalog` is the same framework-agnostic function in both entry points. It is re-exported from `/react` and `/svelte` so that browser code never has to import the server entry.

Titles, descriptions, and prices come from the synced Creem product data.

**4. Render the pricing page**

Wrap your billing UI once in `CreemConvexProvider`. The widgets read everything from it:

> [tab] React
>
> ```tsx title="src/PricingPage.tsx" theme={null}
> import {
>   CreemConvexProvider,
>   Subscription,
>   BillingPortal,
>   connectCreemApi,
>   plansOf,
> } from "@creem_io/convex/react";
> import { api } from "../convex/_generated/api";
> import { billingCatalog } from "./billingCatalog";
>
> // Maps the exports from convex/billing.ts onto the widget API.
> const connectedApi = connectCreemApi(api.billing);
>
> export function PricingPage() {
>   return (
>     <CreemConvexProvider api={connectedApi} catalog={billingCatalog}>
>       <Subscription.Root plans={plansOf(billingCatalog, ["basic", "premium"])} />
>       <BillingPortal />
>     </CreemConvexProvider>
>   );
> }
> ```

> [tab] Svelte
>
> ```svelte title="src/routes/+page.svelte" theme={null}
> <script lang="ts">
>   import { setupConvex } from "convex-svelte";
>   import {
>     CreemConvexProvider,
>     Subscription,
>     BillingPortal,
>     connectCreemApi,
>     plansOf,
>   } from "@creem_io/convex/svelte";
>   import { api } from "../convex/_generated/api.js";
>   import { billingCatalog } from "./billingCatalog";
>
>   setupConvex(import.meta.env.VITE_CONVEX_URL);
>
>   // Maps the exports from convex/billing.ts onto the widget API.
>   const connectedApi = connectCreemApi(api.billing);
> </script>
>
> <CreemConvexProvider api={connectedApi} catalog={billingCatalog}>
>   <Subscription.Root plans={plansOf(billingCatalog, ["basic", "premium"])} />
>   <BillingPortal />
> </CreemConvexProvider>
> ```

You now have a pricing page with live prices and working checkout. It shows a "Current plan" badge, and handles plan switching, cancel, and resume. Convex keeps all of it in sync. Try it with a [test card](/getting-started/test-mode#testing-payments).

![Two subscription plan cards, Basic at \$50 per month and a recommended Premium at \$100 per month, each with a Subscribe button](https://mintcdn.com/creem/IA-lLh1OWoZ0Tbxw/images/convex/pricing-two-plans-light.webp?fit=max\&auto=format\&n=IA-lLh1OWoZ0Tbxw\&q=85\&s=d55f3b9dd422473f9a55649469eb1a30)

## Next steps

> [card] [Subscriptions](/code/sdks/convex/subscriptions)
>
> Billing cycles, trials, unit-based pricing, and scheduled changes

> [card] [One-Time Products & Credits](/code/sdks/convex/one-time-and-credits)
>
> Owned products, consumables, credit packs, and upgrade paths

> [card] [Entitlements & Account UI](/code/sdks/convex/entitlements)
>
> Feature gating, usage limits, billing history, and payment recovery

> [card] [Advanced](/code/sdks/convex/advanced)
>
> Custom auth/RBAC, entity model, webhook middleware, and migration

---

# Component Reference
Source: https://docs.creem.io/code/sdks/convex/reference

Full reference for the Creem Convex component: backend namespaces, generated functions, the billing snapshot, and every widget prop.

This page is the exhaustive reference. For task-shaped guides start with the
[Quickstart](/code/sdks/convex/quickstart) and its siblings.

## Backend API

### Resource namespaces: `creem.<namespace>.*`

All methods take explicit arguments. Use them directly in your own Convex
functions, or let `creem.api({ resolve })` generate ready-to-export wrappers.

**`creem.subscriptions.*`**

| Method | Data source | Description |
| - | - | - |
| `.getCurrent(ctx, { entityId })` | Convex DB | Current active subscription with product join |
| `.list(ctx, { entityId })` | Convex DB | Active subscriptions (excludes ended + expired trials) |
| `.listAll(ctx, { entityId })` | Convex DB | All subscriptions including ended |
| `.update(ctx, { entityId, ...SubscriptionUpdateArgs })` | Creem API / Convex scheduler | Takes the `SubscriptionUpdateArgs` union, discriminated on `kind`: `"plan"` (paid switch), `"units"` (quantity change), or `"app-plan"` (paid → free/trial/custom). Pass `subscriptionId` when several subscriptions are active. `"immediate"` is only valid for `"app-plan"`. |
| `.cancelScheduledUpdate(ctx, { entityId, subscriptionId? })` | Convex DB / Creem API | Undo a pending app-side period-end update. If the pending update was a paid-to-free switch, the Creem scheduled cancellation is resumed. |
| `.cancel(ctx, { entityId, revokeImmediately? })` | Creem API | Cancel subscription |
| `.pause(ctx, { entityId })` | Creem API | Pause an active subscription |
| `.resume(ctx, { entityId })` | Creem API | Resume a paused or scheduled-cancel subscription |

Set `new Creem(components.creem, { cancelMode: "scheduled" })` to make normal
cancel actions end at the paid period boundary and surface
`subscription.scheduled_cancel`. Pass `revokeImmediately` on an individual
cancel call when you need to override that default.

**`creem.checkouts.*`**

| Method | Data source | Description |
| - | - | - |
| `.create(ctx, { entityId, userId, email, productId, successUrl?, fallbackSuccessUrl?, units?, metadata?, theme? })` | Creem API | Create checkout URL with 3-tier `successUrl` resolution and optional `theme` |

**`creem.products.*`**

| Method | Data source | Description |
| - | - | - |
| `.list(ctx, options?)` | Convex DB | All synced products (public — no `entityId` needed) |
| `.get(ctx, { productId })` | Convex DB | Single product by ID (public) |

**`creem.customers.*`**

| Method | Data source | Description |
| - | - | - |
| `.retrieve(ctx, { entityId })` | Convex DB | Customer record by entity |
| `.portalUrl(ctx, { entityId })` | Creem API | Customer billing portal URL. Throws a `ConvexError` with `code: "shared-customer"` while other billing entities share the customer |
| `.billingEmail(ctx, { entityId })` | Creem API | Email Creem sends invoices and receipts to: `{ status: "ok", email }` or `{ status: "no-customer" }` |
| `.updateBillingEmail(ctx, { entityId, email })` | Creem API | Change that email; same result shape, plus `{ status: "shared-customer" }` without calling Creem while other entities share the customer. Reads the customer back from Creem and stores that address on the Convex customer record unless a newer readback is already stored (by Creem's `updated_at`) |
| `.isShared(ctx, { entityId })` | Convex DB | Whether another billing entity is or was mapped to the entity's Creem customer, or owns one of its subscriptions or orders (Creem keeps one customer per store and email address) |

**`creem.orders.*`**

| Method | Data source | Description |
| - | - | - |
| `.list(ctx, { entityId })` | Convex DB | One-time orders |

**`creem.credits.*`**

Entity-scoped methods are the preferred backend API. They resolve the default
credit account from a trusted billing entity and keep provider account IDs out
of client arguments.

| Method | Intended use |
| - | - |
| `.getBalanceForEntity(ctx, { entityId })` | Entity-scoped balance read |
| `.listEntriesForEntity(ctx, { entityId, limit?, startingAfter? })` | Entity-scoped credit history |
| `.creditForEntity(ctx, { entityId, amount, reference, idempotencyKey })` | Trusted app-owned grant or adjustment |
| `.debitForEntity(ctx, { entityId, amount, reference, idempotencyKey })` | Trusted app-owned business operation |
| `.createAccount(...)`, `.credit(...)`, `.debit(...)`, `.listEntries(...)` | Raw server-only Customer Credits primitives |

Do not export the raw primitives directly as public Convex actions.

**Composite helpers (top-level methods)**

| Method | Description |
| - | - |
| `creem.getBillingModel(ctx, { entityId, user? })` | Aggregates the widget model into a single object for connected UI. Graceful when `entityId` is null (returns public catalog only). |
| `creem.getBillingSnapshot(ctx, { entityId })` | Billing state with `subscriptions[]`, `orders[]`, `appPlanAssignments[]`, derived `access[]`, `paymentRecoveryState`, and `availableBillingActions`. |

### `creem.api({ resolve })` convenience exports

Generates ready-to-export Convex function definitions. Each function calls your
`resolve` callback, then delegates to the corresponding namespace method.

| Export | Wraps | Type | Description |
| - | - | - | - |
| `uiModel` | `getBillingModel` | query | Calls `resolve()`, then `getBillingModel`. Returns the catalog-only model when `resolve` yields `null`. Args `{ entityId? }` |
| `snapshot` | `getBillingSnapshot` | query | Calls `resolve()`, then `getBillingSnapshot`. Returns `null` when `resolve` yields `null`. |
| `checkouts.create` | `checkouts.create` | action | Auto-resolves auth; args `checkoutCreateArgs` plus `entityId?` |
| `subscriptions.update` | `subscriptions.update` | mutation | Auto-resolves auth and verifies explicit subscription ownership |
| `subscriptions.cancel` | `subscriptions.cancel` | mutation | Auto-resolves auth and verifies explicit subscription ownership |
| `subscriptions.resume` | `subscriptions.resume` | mutation | Auto-resolves auth and verifies explicit subscription ownership |
| `subscriptions.pause` | `subscriptions.pause` | mutation | Auto-resolves auth and verifies explicit subscription ownership |
| `subscriptions.list` | `subscriptions.list` | query | Auto-resolves auth |
| `subscriptions.listAll` | `subscriptions.listAll` | query | Auto-resolves auth |
| `products.list` | `products.list` | query | Public, no auth needed |
| `products.get` | `products.get` | query | Public, no auth needed |
| `customers.retrieve` | `customers.retrieve` | query | Auto-resolves auth |
| `customers.portalUrl` | `customers.portalUrl` | action | Auto-resolves auth |
| `customers.billingEmail` | `customers.billingEmail` | action | Auto-resolves auth; args `{ expectedEntityId }`. Returns `{ status: "entity-changed" }` when the resolved entity differs |
| `customers.updateBillingEmail` | `customers.updateBillingEmail` | action | Auto-resolves auth; args `{ expectedEntityId, email }`. Same `"entity-changed"` guard; nothing is changed then |
| `transactions.search` | `transactions.search` | action | Derives the customer from the resolved entity and returns paginated history |
| `plans.activate` | `appPlans.activate` | mutation | Enforces catalog eligibility before activation |
| `orders.list` | `orders.list` | query | Auto-resolves auth |
| `credits.getBalance` | `credits.getBalanceForEntity` | action | Reads the resolved entity's default credit balance |
| `credits.listEntries` | `credits.listEntriesForEntity` | action | Lists the entity's default credit entries as `{ entries[], hasMore }` |

`creem.api()` does not generate public credit-account creation, credit, or debit
actions. Those operations must stay behind app-owned backend functions.

#### The resolver

```ts theme={null}
type ApiResolver = (
  ctx: RunQueryCtx,
  request?: ApiResolveRequest,
) => Promise<ResolvedBillingIdentity | null>;

type ApiResolveRequest = {
  entityId?: string;
};
```

Every generated function except the public `products.list` and `products.get`
calls `resolve(ctx, request)`. Only `uiModel` and `checkouts.create` accept an
`entityId` from the browser (sent by `<Subscription.Root entityId>`) and pass it
as `request.entityId`; every other call, and a widget that names no entity,
passes an empty `request`. The value comes from the browser, so authorize it
exactly like the default entity before you return it. A custom wrapper declared
with `checkoutCreateArgs` alone rejects a call that names an entity.

Resolvers written with one argument, `async (ctx) => ...`, keep working: they
serve every call that names no entity. A call that names an entity is served for
that entity or not at all. When the resolver returns a different `entityId`,
`uiModel` and `checkouts.create` throw a `ConvexError` ("The resolver did not
resolve the requested billing entity") instead of reading or billing the default
entity. A `null` result keeps its usual meaning: `uiModel` returns the
catalog-only model and `checkouts.create` throws `Not authenticated`. See
[Advanced → Billing a named entity](/code/sdks/convex/advanced#billing-a-named-entity).

#### `expectedEntityId`

`checkouts.create`, `subscriptions.update`, `.cancel`, `.resume`, `.pause`,
`.cancelScheduledUpdate`, `plans.activate` and `credits.getBalance` (which
creates the entity's default credits account when it has none) take an
optional `expectedEntityId`: the entity the widget showed when the person
acted. The connected widgets send it whenever they show an entity, from the
model they display, captured when the action starts. They don't when they show
none yet: on `Credits.Root`'s first load, and on a checkout started before the
billing model loaded (signed out). A checkout intent saved for sign-in carries
it, so it resumes for the entity shown when it was saved; one saved before any
entity was shown takes the first signed-in model's.

What it guarantees: when the entity the call bills (the resolver's answer, or
the named `entityId`) isn't `expectedEntityId`, the call is refused with a
`ConvexError` with `code: "entity-changed"` ("The billing entity changed, so
nothing was sent"), and nothing is billed, changed or created. So a call never
acts on another entity than the one on screen: not after the resolver's
default moved (an active organization switched in another tab) while a guard
waited, and not from a part, callback or nested widget that outlived the
screen it came from. A call without it bills the resolved entity as before.

The check lives in the namespace methods too (`creem.checkouts.create`,
`creem.subscriptions.*`, `creem.appPlans.activate`,
`creem.credits.getBalanceForEntity`), and the shared arg validators
(`checkoutCreateArgs`, `subscriptionUpdateArgs`, `subscriptionCancelArgs`,
`subscriptionResumeArgs`, `subscriptionPauseArgs`, `appPlanActivateArgs`,
`creditsGetBalanceArgs`) accept it. A custom wrapper built on them that spreads
its args into the namespace method gets the same check. One that declares its
own args has to accept `expectedEntityId` (spread `expectedEntityArgs`), or it
rejects the widgets' calls: update such wrappers in your backend together with
this version. A custom `credits.getBalance` also has to return the resolved
`entityId` with the balance, as the generated one does, because
`Credits.Root` sends it back on a refresh. Without it, refreshes go unchecked.

When `Credits.Root` gets `entity-changed`, it drops the balance it showed, so
the next refresh loads the current entity's.

Every generated function declares a real Convex `returns` validator, so Convex
clients infer the concrete result type instead of `any`. The matching
TypeScript types are derived from those validators with `Infer<>`, which is why
`ConnectedBillingApi` can pin each reference's return type and reject a
mis-wired export at compile time.

`snapshot` and `creem.getBillingSnapshot(...)` return the backend billing
snapshot:

```ts theme={null}
{
  entityId: "org_123",
  catalogVersion: "2026-05",
  subscriptions: [
    {
      planId: "private",
      productId: "prod_20GpOqRYWpSpU1pv1KCPet",
      subscriptionId: "sub_123",
      status: "active",
      recurringCycle: "every-year",
      kind: "base",
      units: 3,
      cancelAtPeriodEnd: false,
      currentPeriodEnd: "2026-06-18T00:00:00.000Z",
    },
  ],
  orders: [
    {
      planId: "lifetime-export",
      orderId: "ord_123",
      productId: "prod_7kP3mAqR9xT2vB6nLwY8Cs",
      status: "paid",
    },
  ],
  appPlanAssignments: [
    {
      entityId: "org_123",
      planId: "free",
      status: "scheduled",
      startsAt: "2026-06-18T00:00:00.000Z",
      source: "paid_to_app_plan",
      subscriptionId: "sub_123",
      createdAt: "2026-05-18T00:00:00.000Z",
      updatedAt: "2026-05-18T00:00:00.000Z",
    },
  ],
  access: [
    {
      source: "creem_subscription",
      kind: "subscription",
      planId: "private",
      productId: "prod_20GpOqRYWpSpU1pv1KCPet",
      subscriptionId: "sub_123",
      status: "active",
      recurringCycle: "every-year",
    },
    {
      source: "creem_order",
      kind: "one_time",
      planId: "lifetime-export",
      productId: "prod_7kP3mAqR9xT2vB6nLwY8Cs",
      orderId: "ord_123",
      status: "paid",
    },
  ],
  paymentRecoveryState: "none",
  availableBillingActions: ["portal", "cancel"],
  resolvedAt: "2026-05-18T00:00:00.000Z",
}
```

Mental model:

* `subscriptions` mirrors Creem recurring subscriptions and supports multiple
  simultaneous rows, such as a base subscription plus add-ons.
* `orders` mirrors Creem orders. Subscription checkouts also create orders, but
  the snapshot only exposes one-time orders as owned one-time access.
* `appPlanAssignments` stores Convex-Creem-owned current or scheduled app-owned
  plans such as free plans, no-card trials, and custom internal plans.
* `access` is a derived read model that combines active subscriptions, paid
  one-time orders, and active app-plan assignments. It is not a separate table
  and should not be treated as the source of truth.

### Infrastructure

| Method | Description |
| - | - |
| `creem.syncProducts(ctx)` | Pull products from Creem API into Convex DB |
| `creem.registerRoutes(http, { path?, events? })` | Register webhook HTTP routes |

### Direct API access with `creem.sdk.*`

The resource namespaces above cover all **billing features that stay in sync**
with Convex via webhooks. Some Creem API resources have no webhook support, so
the component cannot mirror them in Convex DB. For these, use `creem.sdk.*`
directly inside your own Convex actions. It is the same Creem SDK client,
already configured with your API key:

| Resource | Synced to Convex? | Access |
| - | - | - |
| Subscriptions | Yes (webhook) | `creem.subscriptions.*` |
| Checkouts | Yes (webhook) | `creem.checkouts.*` |
| Products | Yes (webhook + sync) | `creem.products.*` |
| Customers | Yes (webhook) | `creem.customers.*` |
| Orders | Yes (webhook) | `creem.orders.*` |
| **Licenses** | No webhook | `creem.sdk.licenses.*` |
| **Discounts** | No webhook | `creem.sdk.discounts.*` |
| **Transactions** | No webhook | `creem.sdk.transactions.*` |

```ts theme={null}
import { action } from "./_generated/server";
import { v } from "convex/values";

// Example: create a discount (not synced, since Creem has no webhook for discounts)
export const createDiscount = action({
  args: { code: v.string(), percentage: v.number() },
  handler: async (ctx, args) => {
    return await creem.sdk.discounts.create({
      name: args.code,
      code: args.code,
      type: "percentage",
      percentage: args.percentage,
      duration: "forever",
      appliesTo: [],
    });
  },
});
```

***

## Component Reference

All components share **identical props** across Svelte and React.

* **Import:** `@creem_io/convex/svelte` or `@creem_io/convex/react`
* **CSS class prop:** `class` in Svelte, `className` in React
* **Children:** Svelte `Snippet` / React `ReactNode`
* **Svelte** components use Svelte 5 runes and snippet rendering
  (`{@render ...}`)

See the [Svelte example](https://github.com/armitage-labs/creem/tree/main/packages/integrations/convex/example-svelte) and [React example](https://github.com/armitage-labs/creem/tree/main/packages/integrations/convex/example-react) for
complete integrations.

The components below read the provider and talk to Convex directly. Everything
under [Billing state components](#billing-state-components), plus `<CheckoutButton>`
and `<PlanChoice>` below, takes plain props instead.

### `<CreemConvexProvider>`

Required context boundary for connected widgets. Render it around any
`Subscription`, `Product`, `BillingPortal`, `BillingHistory`, or `Credits`
widgets.

| Prop | Type | Default | Description |
| - | - | - | - |
| `api` | `ConnectedBillingApi` | — | **Required.** Connected Convex function references. Build it with `connectCreemApi(api.billing)`. |
| `catalog` | `PlanCatalog` | — | App-owned billing catalog used by subscription widgets and plan helpers |
| `defaultCycle` | `RecurringCycle` | — | Default billing cycle for subscription widgets |
| `permissions` | `BillingPermissions` | enabled | Provider-level UI permission flags. Enforce real authorization server-side |
| `onBeforeCheckout` | `(intent: CheckoutIntent) => Promise<boolean> \| boolean` | — | Provider-level checkout guard. Return `false` to abort |
| `onBeforePlanChange` | `(intent: PlanChangeIntent) => Promise<boolean> \| boolean` | — | Provider-level paid plan switch/unit update guard. Return `false` to abort |
| `onBeforePlanActivation` | `(intent: { planId: string }) => Promise<boolean> \| boolean` | — | Provider-level app-owned plan activation guard. Return `false` to abort |
| `i18n` | `BillingI18n` | default | Locale, label, date, and currency formatter overrides |
| `children` | `Snippet` / `ReactNode` | — | Connected billing UI |

Connected widgets no longer accept direct `api={...}` props. Pass the API to
`CreemConvexProvider` once. `createCreemReact` / `createCreemSvelte` return a
spreadable binding: `<CreemConvexProvider {...billing}>`.

### `<Subscription>`

The subscription namespace. `Subscription.Root` owns billing state and actions;
everything else registers a plan or renders a slot inside it. It is a plain
namespace object, so render `<Subscription.Root>` or `<Subscription.Item>`,
never a bare `<Subscription>`.

#### `<Subscription.Root>`

Container for subscription plan cards. Handles billing cycle toggle, checkout,
plan switching, cancellation, and unit management.

| Prop | Type | Default | Description |
| - | - | - | - |
| `catalog` | `PlanCatalog` | provider catalog | Local catalog override |
| `plans` | `readonly string[]` | — | Catalog plan IDs rendered by the default pricing layout |
| `groups` | `SubscriptionGroupRegistration[]` | — | Grouped plan definitions for audience selectors, e.g. Individual vs Teams |
| `defaultGroup` | `string` | first group | Initial uncontrolled group value |
| `group` | `string` | — | Controlled group value |
| `onGroupChange` | `(group: string) => void` | — | Called when the active group changes |
| `groupSelector` | `"auto" \| "hidden" \| "external"` | `"auto"` | Group selector placement |
| `defaultCycle` | `RecurringCycle` | provider default → `"every-month"` | Initial uncontrolled billing cycle |
| `cycle` | `RecurringCycle` | — | Controlled billing cycle |
| `onCycleChange` | `(cycle: RecurringCycle) => void` | — | Called when the active billing cycle changes |
| `intervalSelector` | `"auto" \| "hidden" \| "external"` | `"auto"` | Interval selector placement. `"auto"` renders it for you in both default and composed layouts; use `"external"` to place `Subscription.IntervalSelector` yourself |
| `cycleBadges` | `Partial<Record<SupportedRecurringCycle, string>>` | — | Optional badges next to billing interval labels, e.g. `{ "every-year": "-20%" }` |
| `permissions` | `BillingPermissions` | provider permissions | Local UI permission overrides |
| `class`/`className` | `string` | `""` | Wrapper CSS class |
| `entityId` | `string` | caller's default entity | Bill this entity instead of the one your resolver returns by default, for example an organization the user administers without having switched to it. `uiModel` and `checkouts.create` pass it to your resolver, which must authorize it. The root is then purchase-only: it offers only new checkouts, no plan switch, cancellation, resume, unit update or scheduled-change banner, and billing widgets nested in it (`Product.Root`, `BillingEmail`, `Credits.Root`, `BillingPortal`, `BillingHistory`, `PaymentRecoveryButton`, `ScheduledChangeBanner`, a `Subscription.Root` without `entityId`) render nothing. See [Billing a named entity](/code/sdks/convex/advanced#billing-a-named-entity) |
| `successUrl` | `string` | product's `defaultSuccessUrl` → current page | Override redirect after checkout. When omitted, uses the product's `defaultSuccessUrl` from Creem; if that is also unset, falls back to the current page. |
| `units` | `number` | — | Auto-derived unit count for unit-based plans. Their checkouts send it in both layouts; with `showUnitPicker`, the card's picker starts at it |
| `showUnitPicker` | `boolean` | `false` | Show quantity picker on unit-based cards |
| `columns` | `"auto" \| 1 \| 2 \| 3 \| 4` | `"auto"` | Preferred pricing card columns. `"auto"` derives the layout from visible plan count and plan type. |
| `updateBehavior` | `UpdateBehavior \| ((intent: UpdateBehaviorIntent) => UpdateBehavior)` | `"proration-charge-immediately"` | Paid subscription update behavior for paid-to-paid plan switches and unit changes. |
| `appPlanUpdateBehavior` | `AppPlanUpdateBehavior \| ((intent: AppPlanUpdateBehaviorIntent) => AppPlanUpdateBehavior)` | `"period-end"` | Cancellation behavior for paid-to-app-owned plan switches. |
| `unstyled` | `boolean` | `false` | Remove built-in visual classes from compound subscription pieces so custom children own their styling. |
| `layout` | `"cards" \| "choice"` | `"cards"` | Default layout when the root has no children. `"cards"` renders a card and a button per plan; `"choice"` renders the plans as one radio list with one checkout button ([`<PlanChoice>`](#%3Cplanchoice%3E)) and offers no plan switch or cancellation. Unrelated to `Product.Root`'s `layout` (`"default" \| "single"`). See [Single-choice layout](/code/sdks/convex/subscriptions#single-choice-layout) |
| `onBeforeCheckout` | `(intent: CheckoutIntent) => Promise<boolean> \| boolean` | provider guard | Local checkout guard. Return `false` to abort |
| `onBeforePlanChange` | `(intent: PlanChangeIntent) => Promise<boolean> \| boolean` | provider guard | Local plan switch/unit update guard. Return `false` to abort |
| `onBeforePlanActivation` | `(intent: { planId: string }) => Promise<boolean> \| boolean` | provider guard | Local app-owned plan activation guard. Return `false` to abort |
| `labels` | `BillingLabelOverrides` | provider labels | Override subscription labels locally for this root |
| `i18n` | `BillingI18n` | provider i18n | Override locale, labels, or formatters locally for this root |
| `children` | `Snippet` / `ReactNode` | default layout | Compound subscription markup. When omitted, the `layout` renders |

Use `unstyled` when composing your own pricing cards with `Subscription.Grid`,
`Subscription.ItemTitle`, `Subscription.ItemPrice`,
`Subscription.ItemDescription`, `Subscription.ItemBadge`,
`Subscription.ItemCTA`, `Subscription.ItemPriceCaption`,
`Subscription.UnitPicker`, `Subscription.Cancel`, `Subscription.GroupSelector`,
or `Subscription.IntervalSelector`. The default generated pricing cards remain
the fast styled path.

Styled compound defaults use the package's `creem-base:` Tailwind variant, which
places library defaults in the base cascade layer. Consumer `class`/`className`
utilities like `font-bold`, `text-xl`, or `bg-emerald-600` therefore override
the built-in defaults without `tailwind-merge`.

**`UpdateBehavior`** controls paid subscription updates:

* `"proration-charge-immediately"` prorates and charges the difference now.
  This is the default.
* `"proration-charge"` prorates and charges on the next invoice.
* `"proration-none"` skips proration; the change takes effect on the next
  billing cycle.
* `"period-end"` keeps the current subscription active until
  `currentPeriodEnd`, then applies the target plan or unit count from a
  scheduled Convex job. The job sends the change to Creem with
  `proration-none` one hour before `currentPeriodEnd`, so the renewal bills
  the new plan or count; set `periodEndUpdateLeadMs` on `new Creem(...)` to
  change that lead time. The pending change's `effectiveAt` stays the period
  end.

The first three values map directly to Creem's paid subscription update
behavior. `updateBehavior` intentionally does not include `"immediate"` because
Creem paid-to-paid switches cannot be immediate cancellation.

**`AppPlanUpdateBehavior`** controls paid-to-app-owned target switches:

* `"period-end"` schedules Creem cancellation for the billing period boundary,
  then activates the app-owned target plan at that time. This is the default.
* `"immediate"` calls Creem cancellation with `mode: "immediate"` and assigns
  the app-owned plan straight away.

Paid-to-app-owned is a cancellation flow because the target entitlement is
fulfilled by your app rather than Creem. Use `appPlanUpdateBehavior`, not
`updateBehavior`, when you want to choose between period-end and immediate
cancellation.

Until Creem supports native scheduled subscription updates, the Creem customer
portal will still show the current subscription as active and will not know
about pending app-side paid-to-free assignment.

Use a resolver function when upgrades and downgrades should behave differently:

```tsx theme={null}
<Subscription.Root
  updateBehavior={(intent) => {
    if (intent.fromPrice != null && intent.toPrice != null && intent.toPrice < intent.fromPrice) {
      return "period-end";
    }
    return "proration-charge";
  }}
  appPlanUpdateBehavior="period-end"
/>
```

#### `<Subscription.Item>`

Registers a plan inside `<Subscription.Root>`.

Without children it registers only, and the root renders the default pricing
card. With children it becomes the card wrapper and provides the item context
that every `Subscription.Item*` slot reads. Slots placed outside an item throw.

| Prop | Type | Default | Description |
| - | - | - | - |
| `type` | `"free" \| "single" \| "unit-based" \| "enterprise"` | inferred from catalog | Plan type. Optional — the catalog entry supplies category and billing type when omitted. |
| `planId` | `string` | first product ID or `type` | Unique plan identifier |
| `groupId` | `string` | — | Optional pricing audience/group such as `"individual"` or `"teams"` |
| `groupTitle` | `string` | formatted `groupId` | Optional label for the root group selector |
| `title` | `string` | from Creem product data | Plan display title |
| `description` | `string` | from Creem product data | Plan subtitle (Markdown; raw HTML shows as text) |
| `contactUrl` | `string` | — | "Contact sales" link. **Required when `type="enterprise"`**. |
| `recommended` | `boolean` | `false` | Highlight as recommended plan |
| `productIds` | `Partial<Record<RecurringCycle, string>>` | — | Creem product IDs keyed by billing cycle. Migration escape hatch when no catalog is provided. |
| `class`/`className` | `string` | `""` | Card CSS class. Applied to the card wrapper in composition mode. |
| `children` | `Snippet` / `ReactNode` | — | Composed card markup. Required for slot components — every slot reads this item's context. |

**Supported billing cycles:** `every-month`, `every-three-months`,
`every-six-months`, `every-year`.

#### `<Subscription.Grid>`

Layout wrapper for custom composed subscription cards.

| Prop | Type | Default | Description |
| - | - | - | - |
| `class`/`className` | `string` | `""` | Grid CSS class |
| `children` | `Snippet` / `ReactNode` | — | Subscription items |

#### `<Subscription.Group>`

Conditional group wrapper for custom composed subscription sections.

| Prop | Type | Default | Description |
| - | - | - | - |
| `value` | `string` | — | Group ID this block renders for |
| `label` | `string` | — | Group label, retained for symmetry |
| `children` | `Snippet` / `ReactNode` | — | Rendered when this group is active |

#### `<Subscription.GroupSelector>`

Group selector for `groupSelector="external"` composition.

| Prop | Type | Default | Description |
| - | - | - | - |
| `items` | `{ value: string; label: string }[]` | root groups | Selector items |
| `value` | `string \| null` | root active group | Controlled selected group |
| `onValueChange` | `(value: string) => void` | root group setter | Group change handler |
| `class`/`className` | `string` | `""` | Wrapper CSS class |

#### `<Subscription.IntervalSelector>`

Billing-cycle selector for `intervalSelector="external"` composition.

| Prop | Type | Default | Description |
| - | - | - | - |
| `cycles` | `RecurringCycle[]` | root active cycles | Available billing cycles |
| `value` | `RecurringCycle` | root selected cycle | Controlled selected cycle |
| `onValueChange` | `(cycle: RecurringCycle) => void` | root cycle setter | Cycle change handler |
| `cycleBadges` | `Partial<Record<SupportedRecurringCycle, string>>` | root badges | Optional badges next to interval labels |
| `class`/`className` | `string` | `""` | Wrapper CSS class |

#### `<Subscription.ItemPriceCaption>`

Secondary price text for inherited unit quantities, such as `$30/mo × 3 units`.
Pair it with `<Subscription.ItemPrice>` when a custom card should show the total
bill as the primary price and the unit calculation as supporting text.

#### `<Subscription.ItemTitle>`, `<Subscription.ItemPrice>`, and `<Subscription.ItemDescription>`

Text slots for custom subscription cards. Each resolves its value from the
current `Subscription.Item` context.

| Prop | Type | Default | Description |
| - | - | - | - |
| `class`/`className` | `string` | `""` | Text CSS class |

`Subscription.ItemPriceCaption` accepts the same `class`/`className` prop.

#### `<Subscription.UnitPicker>`

Composable quantity control for unit-based plans. Use it inside a custom
`<Subscription.Item>` when your card owns the markup. For inactive unit plans it
updates the checkout quantity; for the active unit plan it renders the
change/update flow when subscription unit updates are available. Pass `detailed`
to also show the current subscribed quantity above the change button. It returns
`null` on switch-plan cards so the current subscribed quantity is not mistaken
for a target quantity.

In `unstyled` mode, pass `class`/`className` plus slot classes such as
`rowClass`, `labelClass`, `actionsClass`, `secondaryClass`, `primaryClass`, and
`numberInputClass` in Svelte. React uses the same names with `Name` suffixes,
for example `rowClassName` and `primaryClassName`.

| Prop | Type | Default | Description |
| - | - | - | - |
| `class`/`className` | `string` | `""` | Wrapper CSS class |
| `rowClass`/`rowClassName` | `string` | `""` | Label/input row class |
| `labelClass`/`labelClassName` | `string` | `""` | Unit label class |
| `actionsClass`/`actionsClassName` | `string` | `""` | Edit action row class |
| `secondaryClass`/`secondaryClassName` | `string` | `""` | Secondary button class |
| `primaryClass`/`primaryClassName` | `string` | `""` | Primary update button class |
| `numberInputClass`/`numberInputClassName` | `string` | `""` | Number input class |
| `label` | `string` | i18n | Unit label override |
| `changeLabel` | `string` | i18n | Change button label override |
| `updateLabel` | `string` | i18n | Update button label override |
| `cancelLabel` | `string` | i18n | Cancel button label override |
| `detailed` | `boolean` | `false` | Show current subscribed quantity before editing |

#### `<Subscription.ItemCTA>`

Composable subscription action button.

| Prop | Type | Default | Description |
| - | - | - | - |
| `class`/`className` | `string` | `""` | Button CSS class |
| `activeLabel` | `string` | i18n | Current-plan label override |
| `checkoutLabel` | `string` | i18n | Checkout label override |
| `switchLabel` | `string` | i18n | Switch-plan label override |

#### `<Subscription.ItemBadge>`

Composable badge for current/recommended/custom plan labels.

| Prop | Type | Default | Description |
| - | - | - | - |
| `label` | `string` | current/recommended | Badge label override |
| `class`/`className` | `string` | `""` | Badge CSS class |
| `children` | `Snippet` / `ReactNode` | — | Custom badge content |

#### `<Subscription.Cancel>`

Composable cancel button for the active subscription card. It opens the same
root-owned confirmation dialog as the default pricing card, and renders nothing
when the card is not active or cancellation is unavailable.

| Prop | Type | Default | Description |
| - | - | - | - |
| `class`/`className` | `string` | `""` | Button CSS class |
| `label` | `string` | i18n | Cancel button label override |

### `<Product>`

The one-time and repeating product namespace. `Product.Root` owns ownership
tracking, upgrade transitions, and checkout; `Product.Item` registers a product
inside it.

#### `<Product.Root>`

Container for one-time or repeating product cards. Handles ownership tracking,
upgrade transitions, and checkout.

| Prop | Type | Default | Description |
| - | - | - | - |
| `permissions` | `BillingPermissions` | provider permissions | Local UI permission overrides |
| `transition` | `Transition[]` | `[]` | Upgrade path rules between products |
| `class`/`className` | `string` | `""` | Wrapper CSS class |
| `layout` | `"default" \| "single"` | `"default"` | Card layout mode |
| `styleVariant` | `"legacy" \| "pricing"` | `"legacy"` | Visual style variant |
| `showImages` | `boolean` | `false` | Show product images on cards |
| `pricingCtaVariant` | `"filled" \| "faded"` | `"faded"` | Call-to-action button style |
| `successUrl` | `string` | product's `defaultSuccessUrl` → current page | Override redirect after checkout. When omitted, uses the product's `defaultSuccessUrl` from Creem; if that is also unset, falls back to the current page. |
| `onBeforeCheckout` | `(intent: CheckoutIntent) => Promise<boolean> \| boolean` | — | Gate checkout (auth, terms, etc.). Return `false` to abort. |
| `children` | `Snippet` / `ReactNode` | — | `<Product.Item>` children |

**Transition types:**

```ts theme={null}
type Transition =
  | { from: string; to: string; kind: "direct" }
  | { from: string; to: string; kind: "via_product"; viaProductId: string };
```

#### `<Product.Item>`

Registers a product inside `<Product.Root>`.

| Prop | Type | Default | Description |
| - | - | - | - |
| `productId` | `string` | — | **Required.** Creem product ID |
| `type` | `"one-time" \| "recurring"` | — | **Required.** One-time shows "Owned" badge after purchase |
| `title` | `string` | from Creem product data | Card display title |
| `description` | `string` | from Creem product data | Card subtitle (Markdown; raw HTML shows as text) |

### `<BillingPortal>`

Button that opens the Creem customer billing portal. Auto-hides when the billing
entity has no Creem customer record, or when `canAccessPortal` is `false`.

| Prop | Type | Default | Description |
| - | - | - | - |
| `permissions` | `BillingPermissions` | provider permissions | Control portal access (e.g. `{ canAccessPortal: false }`) |
| `class`/`className` | `string` | `""` | Button CSS class |
| `children` | `Snippet` / `ReactNode` | `"Manage billing"` | Custom button label |

### `<BillingEmail>`

Form that shows and changes the email address Creem sends invoices and receipts
to. Auto-hides when the billing entity has no Creem customer record, when
`canManageBillingEmail` is `false`, or when `customers.billingEmail` and
`customers.updateBillingEmail` are not both in the connected API. Save stays
disabled until the input holds a valid address that differs from the current
one. A failed load shows a "Try again" button. Labels live under `billingEmail`
in the i18n labels.

The widget sends the entity it displays (`uiModel.snapshot.entityId`) as
`expectedEntityId`. When the resolver has moved to another entity in the
meantime, the actions answer `"entity-changed"` without touching Creem, and the
widget reloads instead of saving one organization's address into another.

When other billing entities share the entity's Creem customer, a save is refused
with `"shared-customer"` and the form shows the `sharedCustomer` label instead
of changing an address the other entities use.

`<BillingEmail />` is the same component as `<BillingEmail.Root />`. Without
children it renders the default layout; with children it renders a `<form>`
around your layout and provides the state to the parts below.

| Prop | Type | Default | Description |
| - | - | - | - |
| `permissions` | `BillingPermissions` | provider permissions | Hide the form (e.g. `{ canManageBillingEmail: false }`) |
| `unstyled` | `boolean` | `false` | Drop the default classes of the root and every part |
| `class`/`className` | `string` | `""` | Added to the form's default classes |
| `children` | parts / `ReactNode` / `Snippet<[context]>` | default layout | Custom layout; React also accepts `(context) => ReactNode` |

Other props are forwarded to the `<form>`.

**Parts.** Each part must be rendered inside `BillingEmail.Root` and throws
otherwise. `class`/`className` is added to the part's default classes (which
sit in a lower CSS layer, so your utilities win); other props are forwarded to
the element, except the ones the root wires.

| Part | Element | Wiring |
| - | - | - |
| `BillingEmail.Title` | `<h3>` | Names the form through `aria-labelledby` |
| `BillingEmail.Description` | `<p>` | Referenced by the input's `aria-describedby` |
| `BillingEmail.Label` | `<label>` | Points at the input; without it the input gets `aria-label` from the `inputLabel` text |
| `BillingEmail.Input` | `<input type=email>` | Bound to the draft; sets `aria-invalid` and `aria-describedby`; disabled while loading or saving |
| `BillingEmail.Save` | `<button type=submit>` | Disabled until the draft is a valid, changed address |
| `BillingEmail.Status` | `<p role=status>` | Loading and saved messages |
| `BillingEmail.Error` | `<p role=alert>` | Load or save error, or "Enter a valid email address." after the input loses focus or a save is attempted; referenced by the input while shown |
| `BillingEmail.Retry` | `<button>` | Shown only after a failed load; reloads |

Text parts accept children to replace their label. To read the state in your
own component, use `useBillingEmail()` (React) or `getBillingEmailContext()`
(Svelte) inside the root.

### `<BillingHistory>`

Paginated transaction history backed by Creem's transaction search endpoint.
This renders transaction rows only. Invoice and receipt documents are not
included in this component.

| Prop | Type | Default | Description |
| - | - | - | - |
| `pageSize` | `number` | `10` | Transactions per page |
| `productId` | `string` | — | Optional product filter |
| `orderId` | `string` | — | Optional order filter |
| `class`/`className` | `string` | `""` | Wrapper CSS class |

Add the generated transaction action to your connected API:

```ts theme={null}
const billingApi: ConnectedBillingApi = {
  uiModel: api.billing.uiModel,
  checkouts: { create: api.billing.checkoutsCreate },
  transactions: { search: api.billing.transactionsSearch },
};
```

### `<Credits>`

The customer-credits namespace. `Credits.Root` loads the balance and provides
context; the remaining pieces are display slots you compose inside it.

#### `<Credits.Root>`

Credit balance widget backed by the provider's `credits.getBalance` action.

| Prop | Type | Default | Description |
| - | - | - | - |
| `unitLabel` | `string` | `"credits"` | Unit label shown next to the balance |
| `class`/`className` | `string` | `""` | Wrapper CSS class |
| `children` | `(credits: CreditsContextValue) => ...` | default UI | Custom balance UI snippet/render prop |

#### `<Credits.Title>`

| Prop | Type | Default | Description |
| - | - | - | - |
| `class`/`className` | `string` | title classes | Title CSS class |
| `children` | `Snippet` / `ReactNode` | `"Credit Balance"` | Custom title content |

#### `<Credits.Amount>`

| Prop | Type | Default | Description |
| - | - | - | - |
| `class`/`className` | `string` | layout | Amount wrapper class |
| `amountClass`/`amountClassName` | `string` | amount | Numeric amount class |
| `unitClass`/`unitClassName` | `string` | unit | Unit label class |

#### `<Credits.Refresh>`

| Prop | Type | Default | Description |
| - | - | - | - |
| `class`/`className` | `string` | icon button | Button CSS class |
| `label` | `string` | i18n | Accessible refresh label |

#### `<Credits.Error>` and `<Credits.Status>`

Display credit API errors or loading/status text. Both accept
`class`/`className`.

| Component | Extra props |
| - | - |
| `Credits.Error` | none |
| `Credits.Status` | `loadingLabel?: string`, `idleLabel?: string` |

### Billing state components

Fed from the billing snapshot rather than the provider. Use them to surface
lifecycle states anywhere in your app, including outside `CreemConvexProvider`.

#### `<BillingGate>`

Conditionally renders children based on available billing actions.

| Prop | Type | Description |
| - | - | - |
| `snapshot` | `BillingSnapshot \| null` | Current billing state |
| `requiredActions` | `AvailableAction \| AvailableAction[]` | Actions that must be available |
| `children` | `Snippet` / `ReactNode` | Rendered when all actions are available |
| `fallback` | `Snippet` / `ReactNode` | Rendered otherwise |

#### `<CheckoutSuccessSummary>`

Displays a success banner after checkout. Parses Creem query params
automatically.

| Prop | Type | Description |
| - | - | - |
| `params` | `CheckoutSuccessParams` | Manual params (overrides URL parsing) |
| `search` | `string` | Query string to parse (defaults to `window.location.search`) |
| `className` | `string` | CSS class |

React also exports a `useCheckoutSuccessParams()` hook that returns the parsed
params directly.

#### `<ScheduledChangeBanner>`

Shows a scheduled cancellation or app-side period-end update notice. In
Svelte, inside a connected provider, pass `subscriptionId` and the widget
derives the current period, scheduled update, target label, undo/resume
handlers, and i18n from the billing model; without `onResume` or
`onUndoUpdate` it calls the generated `subscriptions.resume` and
`subscriptions.cancelScheduledUpdate` itself. Outside a `Subscription.Root`,
it derives them only with a `subscriptionId`: a banner shown from explicit
props alone doesn't know which entity's billing it shows, so it offers undo
and resume only through `onResume` and `onUndoUpdate`. Inside a
`Subscription.Root`, those derived handlers follow the root: none while it
doesn't allow resume, and they send through its billing gate. A banner there
without a `subscriptionId` derives them only once the root shows its entity
(its billing model has loaded). Inside a root that names an entity,
the banner renders nothing, in both frameworks. The React
component reads no provider: it takes its state and handlers as props.

| Prop | Type | Description |
| - | - | - |
| `subscriptionId` | `string` | Subscription to derive banner state for |
| `cancelAtPeriodEnd` | `boolean` | Override whether cancellation is scheduled |
| `currentPeriodEnd` | `string \| null` | Override current billing period end |
| `scheduledUpdate` | `{ effectiveAt?: unknown } \| null` | Override app-side period-end update intent |
| `isLoading` | `boolean` | Override loading state for resume/undo buttons |
| `onResume` | `() => void` | Override resume handler |
| `onUndoUpdate` | `() => void` | Override undo handler for app-side updates |
| `scheduledUpdateLabel` | `string \| null` | Override target plan, price, or unit label |
| `className` | `string` | CSS class |

#### `<PaymentWarningBanner>`

Shows a warning for pending, refunded, or partially refunded payments.

| Prop | Type | Description |
| - | - | - |
| `payment` | `PaymentSnapshot \| null` | Payment data |
| `className` | `string` | CSS class |

#### `<TrialLimitBanner>`

Page-level notice that the entity is on a trial. `Subscription.Root` already
shows a countdown badge on the active plan card, so use this banner where no
pricing card renders, such as an app shell or dashboard header. Renders nothing
when no subscription is trialing.

| Prop | Type | Default | Description |
| - | - | - | - |
| `snapshot` | `BillingSnapshot \| null` | required | Current billing state |
| `trialEndsAt` | `string \| null` | from snapshot | Override the resolved trial end date |
| `labels` | `BillingLabels` | defaults | Text overrides via `labels.trialBanner` |
| `formatDate` | `(input: BillingDateFormatInput) => string` | `toLocaleDateString()` | Date formatter, matching the provider's `i18n` |
| `class`/`className` | `string` | `""` | Wrapper CSS class |

### `<CheckoutButton>`

Standalone checkout button for places that have no pricing card: a nav bar, a
marketing page, an in-app upsell. It reads no provider context, so it works
anywhere; you supply the product and handle the checkout call.

| Prop | Type | Default | Description |
| - | - | - | - |
| `productId` | `string` | — | Creem product to check out, passed back to `onCheckout` |
| `onCheckout` | `(payload) => void` | — | Callback mode: receives `{ productId }` |
| `href` | `string` | — | Link mode: navigate straight to a pre-made checkout URL |
| `disabled` | `boolean` | `false` | Disable the button, for example while one is in flight |
| `labels` | `BillingLabels` | defaults | Label overrides for the default button text |
| `class`/`className` | `string` | `""` | Button CSS class |
| `children` | `Snippet` / `ReactNode` | `"Checkout"` | Custom button label |

```tsx title="Marketing page" theme={null}
const createCheckout = useAction(api.billing.checkoutsCreate);

<CheckoutButton
  productId="prod_..."
  onCheckout={async ({ productId }) => {
    const { url } = await createCheckout({ productId });
    window.location.href = url;
  }}
>
  Buy lifetime access
</CheckoutButton>;
```

Inside a `Subscription.Root` or `Product.Root`, use `Subscription.ItemCTA` or
let the default cards render instead. Those are wired to the root's checkout
flow, including the guards and permission flags.

### `<PlanChoice>`

The plans as one single choice: a radio list, each option with its title,
description (rendered as Markdown, with raw HTML shown as text) and price, and one checkout button for the
plan chosen. It is what `<Subscription.Root layout="choice">` renders in place
of the card grid; render it yourself for a layout of your own. Like
`<CheckoutButton>`, it reads no provider context and calls nothing: you pass the
plans and handle the checkout in `onCheckout`.

It offers the plans with a Creem product for exactly `selectedCycle`, and
leaves out free, trial and enterprise plans. Unlike the cards, it never offers
a plan with another cycle's product. Without `selectedCycle` it offers one-time
products (the catalog's `custom` key). A plan any of
`subscribedProductIds` belongs to, at any of its cycles, shows the current-plan
badge and can't be chosen, so the choice never sells a subscribed tier again. The plan chosen first is
`defaultPlanId`, else the recommended plan, else the first one, always among
the plans offered and never the current one; when the chosen plan is no longer
offered (another cycle, a new subscription), the choice falls back the same
way.

A purchase here always starts a new checkout, never a plan switch. For a
unit-based plan the price shown is per unit, and the checkout sends `units`.
The button is disabled while `disableCheckout` is set, while nothing can be
chosen, without `onCheckout`, and while the promise `onCheckout` returns is
pending. When `onCheckout` throws or rejects, the button unlocks and the error
is logged with a `[creem]` prefix; show errors to the person from inside
`onCheckout`, as `Subscription.Root` does.

| Prop | Type | Default | Description |
| - | - | - | - |
| `plans` | `UIPlanEntry[]` | `[]` | Plans to offer |
| `selectedCycle` | `RecurringCycle` | one-time products | Billing cycle whose product each option checks out |
| `products` | `ConnectedProduct[]` | `[]` | Synced products, for the prices |
| `subscribedProductIds` | `readonly string[]` | `[]` | Products of the entity's active subscriptions: their plans show as current, at every cycle, and are never chosen |
| `defaultPlanId` | `string` | recommended plan, then first | Plan chosen first |
| `units` | `number` | — | Quantity a checkout of a unit-based plan buys, passed to `onCheckout` |
| `disableCheckout` | `boolean` | `false` | Disable the options and the button |
| `onCheckout` | `(payload: { plan: UIPlanEntry; productId: string; units?: number }) => Promise<void> \| void` | — | Called with the chosen plan, its product at `selectedCycle` and, for a unit-based plan, `units` |
| `unstyled` | `boolean` | `false` | Remove the built-in classes; only the classes you pass apply |
| `class`/`className` | `string` | `""` | Wrapper CSS class |
| `itemClass`/`itemClassName` | `string` | `""` | Class of each option |
| `actionClass`/`actionClassName` | `string` | `""` | Class of the checkout button |
| `labels` | `BillingLabels` | defaults | Label overrides |
| `formatCurrency` | `(input: BillingCurrencyFormatInput) => string` | `Intl.NumberFormat` | Price formatter, matching the provider's `i18n` |

React also exports its props type, `PlanChoiceProps`.

**Labels:** `subscription.continueToCheckout` ("Continue to checkout", the
button), `subscription.choosePlan` ("Choose a plan", the radio group's
accessible name), `subscription.currentPlan` (the current-plan badge) and
`checkout.loading` (the button while `onCheckout` is pending). The first two are
optional in `BillingLabels`, so a complete label object written without them
still type-checks and gets the English defaults.

**Styling hooks:** the options are Ark UI's radio group, so its parts carry
`data-scope="radio-group"` and `data-part="root"`, `"item"`, `"item-control"`
or `"item-text"`; each item, control and text carries `data-state="checked"`
or `"unchecked"`, and an option that can't be chosen carries `data-disabled`.
The price carries `data-part="price"` and the button `data-part="checkout"`.

***

## Troubleshooting

| Symptom | Check |
| - | - |
| Webhooks not receiving events | Dashboard webhook URL matches `<CONVEX_SITE_URL>/creem/events`; `CREEM_WEBHOOK_SECRET` matches; Convex logs for errors |
| Products not syncing | Run `npx convex run billing:syncBillingProducts`; `CREEM_API_KEY` set with product read access |
| Widgets rendering unstyled | Tailwind v4 installed and `@import "@creem_io/convex/styles"` placed **after** the Tailwind import |
| Checkout URL missing | Product ID exists and is active in the dashboard; Convex logs for the full error |
| Org billing not scoping | Resolver returns the org ID as `entityId`; webhook logs show `convexBillingEntityId` in checkout metadata |
| Signed-in user sees logged-out UI | Your resolver threw instead of returning `null`. Check the Convex logs for a `[creem] billing resolver failed` entry |
| "The resolver did not resolve the requested billing entity" | A root names an `entityId` your resolver doesn't return: read `request.entityId` in the resolver. Svelte shows the error in place of the widget, React throws it from `useQuery` |
| "Customer not found" on portal | Customer records are created on first checkout, so no checkout yet means no portal |

---

# Subscriptions
Source: https://docs.creem.io/code/sdks/convex/subscriptions

Subscription plans, billing cycles, trials, unit-based pricing, and scheduled changes with the Creem Convex component.

Plans, billing cycles, trials, unit-based pricing, and scheduled changes.

> [accordion] Where this code goes, and what it assumes
>
> Examples on this page are fragments. They render inside the provider you mounted
> in the [Quickstart](/code/sdks/convex/quickstart):
>
> ```svelte theme={null}
> <CreemConvexProvider api={connectedApi} catalog={billingCatalog}>
>   <!-- examples from this page go here -->
> </CreemConvexProvider>
> ```
>
> If something below does not work, one of these is usually missing. Each links
> straight to the step that sets it up.
>
> * [Component registered](/code/sdks/convex/quickstart#register-component) — `app.use(creem)` in `convex/convex.config.ts`
> * [Secrets set](/code/sdks/convex/quickstart#set-secrets) — `CREEM_API_KEY` and `CREEM_WEBHOOK_SECRET` in Convex env
> * [Billing API exported](/code/sdks/convex/quickstart#export-billing-api) — `convex/billing.ts` calling `creem.api({ resolve })`
> * [Webhook registered](/code/sdks/convex/quickstart#register-webhook) — `creem.registerRoutes(http)` in `convex/http.ts`
> * [Products created](/code/sdks/convex/quickstart#create-products) — one Creem product per plan and billing cycle
> * [Products synced](/code/sdks/convex/quickstart#sync-products) — `npx convex run billing:syncBillingProducts`
> * [Styles imported](/code/sdks/convex/quickstart#import-styles) — `@creem_io/convex/styles` after the Tailwind import
> * [Catalog defined](/code/sdks/convex/quickstart#define-plans) — `billingCatalog` mapping plan IDs to product IDs
> * [Provider mounted](/code/sdks/convex/quickstart#render-pricing-page) — `<CreemConvexProvider>` around your billing UI

## Standard plans

Render catalog plans by ID. Titles, descriptions (Markdown), and prices resolve from synced Creem product data. Raw HTML in a description shows as text, and only http, https, mailto and tel links (or relative ones) render as links:

```tsx title="Pricing page" theme={null}
<Subscription.Root plans={plansOf(billingCatalog, ["free", "basic", "premium"])} />
```

That renders:

* Pricing cards, with a billing-cycle toggle that stays hidden when all plans share one cycle
* A "Current plan" badge on the active plan
* Plan switching, behind a confirmation dialog
* A trial countdown badge
* Cancel and resume, also behind confirmation
* A scheduled-cancellation banner with an undo button

![Four plan cards under a Monthly/Quarterly/Semi-annual/Yearly toggle: a Free plan, a Basic plan showing a trial countdown badge and Cancel subscription, a recommended Premium plan, and an Enterprise plan with Contact sales](https://mintcdn.com/creem/IA-lLh1OWoZ0Tbxw/images/convex/subscription-default-render-light.webp?fit=max\&auto=format\&n=IA-lLh1OWoZ0Tbxw\&q=85\&s=72be1bc3bfa5719993e189b90889a690)

You can also register plans inline, without a catalog. This helps when migrating incrementally:

```tsx title="Pricing page" theme={null}
<Subscription.Root>
  <Subscription.Item type="free" title="Free" description="Up to 3 users" />
  <Subscription.Item
    planId="premium"
    type="single"
    recommended
    productIds={{
      "every-month": "prod_premium_monthly",
      "every-year": "prod_premium_yearly",
    }}
  />
  <Subscription.Item type="enterprise" title="Enterprise" contactUrl="https://example.com/sales" />
</Subscription.Root>
```

## Billing cycles

`creemProductIds` maps cycles to Creem products. Supported cycles: `every-month`, `every-three-months`, `every-six-months`, `every-year`. The interval selector appears automatically when plans expose more than one cycle:

![A segmented control with Monthly selected, followed by Quarterly, Semi-annual, and Yearly](https://mintcdn.com/creem/IA-lLh1OWoZ0Tbxw/images/convex/interval-selector-light.webp?fit=max\&auto=format\&n=IA-lLh1OWoZ0Tbxw\&q=85\&s=f0f659be8575da6b768470b63e106d8a)

Add badges to promote longer cycles:

```tsx title="Pricing page" theme={null}
<Subscription.Root
  plans={plansOf(billingCatalog, ["basic", "premium"])}
  cycleBadges={{ "every-year": "-20%" }}
/>
```

## Trials

The component supports two trial paths:

* **Creem-managed trials** are configured on paid Creem products. In the catalog they stay `category: "paid"` recurring plans; Creem owns checkout, card collection, and the `subscription.trialing` state.

  Declare the length with `trialDays`. The card then reads "Start free trial" instead of "Subscribe", with the length as microcopy beneath it:

  ```ts title="src/billingCatalog.ts" theme={null}
  {
    planId: "premium",
    category: "paid",
    billingType: "recurring",
    trialDays: 14,
    creemProductIds: { "every-month": "prod_..." },
  }
  ```

  `trialDays` is display only. Creem still runs the trial, and once the subscription exists the card switches to a live countdown from `trialEnd` and stops reading the field.

  > [!NOTE]
  >
  > Creem's product API doesn't carry trial length yet, so the catalog is where the card learns it.
  > One effect worth knowing: the length lives in two places, so update the catalog whenever you
  > change the trial on the product. Prefer it to come from Creem instead? Two requests would get it
  > there: [trial information and duration in
  > `/v1/products`](https://creem.featurebase.app/p/expose-trial-information-and-duration-in-v1products),
  > so the component syncs it alongside price and title, or [Creem as
  > Code](https://creem.featurebase.app/p/creem-as-code-cli-based-product-and-billing-configuration),
  > so the product and its trial are defined together in your repo.

* **App-owned no-card trials** use `category: "trial"` with `billingType: "custom"`. No Creem subscription is created. The component records activation history and the current app-plan assignment, which is what lets the billing UI show, activate, and hide the offer.

An app-owned trial that can only be used once per billing entity, and disappears once the entity picks a real plan in the same product line:

```ts title="src/billingCatalog.ts" theme={null}
export const billingCatalog = defineBillingCatalog({
  plans: [
    {
      planId: "trial",
      category: "trial",
      billingType: "custom",
      eligibilityScopeId: "base",
      eligibility: {
        oncePerEntity: true,
        hideWhenIneligible: true,
        expiresWhenScopeHasNonTrialPlan: true,
      },
      limits: { aiMessages: 5 },
    },
    {
      planId: "free",
      category: "free",
      billingType: "custom",
      eligibilityScopeId: "base",
    },
    {
      planId: "premium",
      category: "paid",
      billingType: "recurring",
      eligibilityScopeId: "base",
      creemProductIds: { "every-month": "prod_..." },
    },
  ],
} as const);
```

To let users activate the trial (or any app-owned plan), expose `plans.activate` in your connected API with an app mutation that calls:

```ts title="convex/billing.ts" theme={null}
await creem.appPlans.activate(ctx, {
  entityId,
  planId: "trial",
  activatedByUserId,
});
```

The component enforces the once-per-entity rule and hides ineligible trial cards. Your app still owns quota enforcement and lock states.

> [!TIP]
>
> `eligibilityScopeId` and `groupId` are different axes: use `groupId` for pricing layout/audience
> tabs, and `eligibilityScopeId` for mutually exclusive entitlement alternatives. Scoped expiry only
> looks at active or scheduled non-trial plans in the *same* scope, so an add-on trial in an
> `"analytics-addon"` scope stays available after the customer picks a base plan.

Use `onBeforePlanActivation` (provider- or widget-level) for sign-in or consent gates before activation.

## Unit-based pricing

Two workflows for quantity-based plans (seats are one kind of unit):

**User-selectable units.** The customer picks a quantity before checkout:

```tsx title="Pricing page" theme={null}
<Subscription.Root plans={plansOf(billingCatalog, ["team", "business"])} showUnitPicker />
```

**Auto-derived units.** Pass a fixed count from app state, such as an org member count:

```tsx title="Pricing page" theme={null}
<Subscription.Root plans={plansOf(billingCatalog, ["team"])} units={orgMemberCount} />
```

When `subscriptions.update` is in the connected API, active unit-based plans show a "Change units" control.

> [!TIP]
>
> For auto-derived units, keep the subscription in sync: when your member count changes, call
> `subscriptions.update` with the new `units` so billing reflects the current quantity.

## Plan groups

Split plans by audience (e.g. Individual vs Teams). The root renders a group selector and derives billing cycles from the active group only:

```tsx title="Pricing page" theme={null}
<Subscription.Root
  showUnitPicker
  groups={[
    {
      value: "individual",
      label: "Individual",
      plans: plansOf(billingCatalog, ["basic-individual", "premium-individual"]),
    },
    {
      value: "teams",
      label: "Teams",
      plans: plansOf(billingCatalog, ["basic-team", "premium-team"]),
    },
  ]}
/>
```

![An Individual/Teams group selector above a billing-cycle selector, with the Individual plans rendered beneath it](https://mintcdn.com/creem/IA-lLh1OWoZ0Tbxw/images/convex/plan-groups-light.webp?fit=max\&auto=format\&n=IA-lLh1OWoZ0Tbxw\&q=85\&s=2ce34b2858b2a30ab0e116207c89efc2)

Control placement with `groupSelector="auto" | "hidden" | "external"` (use `<Subscription.GroupSelector>` for external composition), and `group`/`onGroupChange` for controlled state.

## Scheduled changes: upgrades, downgrades, and paid-to-app-owned

`updateBehavior` controls paid-to-paid switches and unit changes:

* `"proration-charge-immediately"` prorates and charges now. This is the default.
* `"proration-charge"` prorates and puts the difference on the next invoice.
* `"proration-none"` skips proration; the change applies next billing cycle.
* `"period-end"` keeps the current subscription until `currentPeriodEnd`, then applies the change from a scheduled Convex job.

A `"period-end"` plan or unit change is sent to Creem one hour before `currentPeriodEnd`, with `proration-none`, so the renewal at the period end already bills the new plan or unit count. Creem charges the renewal at the period end itself, and a change sent at that moment can miss it. The change charges and refunds nothing, the subscription shows the new plan or count from then on, and the pending change keeps the period end as its effective date. Set the lead time in milliseconds with `new Creem(components.creem, { periodEndUpdateLeadMs })`.

Pass a resolver to treat upgrades and downgrades differently:

```tsx title="Pricing page" theme={null}
<Subscription.Root
  plans={plansOf(billingCatalog, ["free", "basic", "premium"])}
  updateBehavior={(intent) => {
    if (intent.fromPrice != null && intent.toPrice != null && intent.toPrice < intent.fromPrice) {
      return "period-end"; // downgrades apply at period end
    }
    return "proration-charge"; // upgrades prorate
  }}
  appPlanUpdateBehavior="period-end"
/>
```

Switches are confirmed in a dialog that spells out the effect of the behaviour you chose:

![A Switch plan? dialog showing Basic at \$50 per month changing to Free, a note that the trial continues until August 5 2026, and Confirm switch and Cancel buttons](https://mintcdn.com/creem/IA-lLh1OWoZ0Tbxw/images/convex/switch-plan-dialog-light.webp?fit=max\&auto=format\&n=IA-lLh1OWoZ0Tbxw\&q=85\&s=d0d29f3f0ac5bdd09d05f74b5fa41eca)

Paid-to-app-owned is a cancellation flow rather than a Creem proration. This
includes free plans, no-card trials, and custom entitlements fulfilled by your
app. It has its own setting, `appPlanUpdateBehavior`:

* `"period-end"` schedules Creem cancellation for the period boundary, then activates the app-owned target plan at that time. This is the default.
* `"immediate"` cancels straight away and assigns the app-owned target plan now.

Export `subscriptions.cancelScheduledUpdate` in your connected API to give users an "Undo" for pending period-end changes; if the pending change was paid-to-app-owned, undoing also resumes the Creem scheduled cancellation.

> [!NOTE]
>
> **Handled in Convex today.** Free plans and period-end changes are tracked by this component, so
> both work without extra wiring. One effect worth knowing: the Creem portal only knows the current
> subscription, so surface pending changes yourself with `ScheduledChangeBanner`. Prefer this
> handled by Creem directly? Vote for [free subscription
> tiers](https://creem.featurebase.app/p/free-subscription-tiers) and [scheduled subscription
> updates](https://creem.featurebase.app/p/scheduled-subscription-updates).

## Single-choice layout

`<Subscription.Root layout="choice" />` shows the plans as one single choice
instead of a grid of cards: a radio list, each option with its title,
description and price, the recommended plan chosen at first when it's offered,
and one "Continue to checkout" button for the plan chosen. Use it where a
person only buys, for example a dialog that upgrades an organization.

It offers only plans with a product for the selected cycle, leaves out free,
trial and enterprise plans, and shows every plan the entity has an active
subscription to, at any cycle, as current without choosing it. Its interval
selector lists only the cycles it can sell, for plans not yet subscribed
(one-time products included), and it opens on one of them. A subscribed plan
shows as current only on a cycle it maps to, so on those cycles it is in the
list with its badge, and on the others it isn't. When every plan is
subscribed, the selector lists all mapped cycles instead, so each plan still
shows as current. A purchase always starts a new
checkout: the list offers no plan switch or cancellation. A root for the
default entity still shows the scheduled-change banner above the list, with its
resume or undo action. For a unit-based plan the price shown is per unit, and
the checkout sends the root's `units`.

The options are Ark UI's radio group, so they carry `data-scope="radio-group"`,
`data-part` and `data-state="checked"`. With `unstyled`, only your classes
apply; `PlanChoice` is also exported for a layout of your own, with
`className`, `itemClassName` and `actionClassName` in React and `class`,
`itemClass` and `actionClass` in Svelte. The labels are
`subscription.continueToCheckout` and `subscription.choosePlan` (the radio
group's accessible name), both optional with English defaults.
See [`<PlanChoice>`](/code/sdks/convex/reference#%3Cplanchoice%3E) and
[`<Subscription.Root>`](/code/sdks/convex/reference#%3Csubscription-root%3E) in the
reference for every prop.

## Custom card composition

When your design needs its own markup, keep the root and compose the pieces with `unstyled`. The root still owns checkout, switching, cancel, units, and active state:

> [tab] React
>
> ```tsx title="src/PricingPage.tsx" theme={null}
> <Subscription.Root unstyled plans={plansOf(billingCatalog, ["basic", "premium"])}>
>   <Subscription.Grid className="grid grid-cols-2 gap-6">
>     <Subscription.Item planId="basic" className="rounded-lg border p-6">
>       <Subscription.ItemBadge />
>       <Subscription.ItemTitle className="text-xl font-semibold" />
>       <Subscription.ItemPrice />
>       <Subscription.ItemPriceCaption />
>       <Subscription.ItemDescription />
>       <Subscription.UnitPicker />
>       <Subscription.ItemCTA />
>       <Subscription.Cancel />
>     </Subscription.Item>
>
>     <Subscription.Item planId="premium" className="rounded-lg border-2 p-6">
>       <Subscription.ItemBadge />
>       <Subscription.ItemTitle className="text-xl font-semibold" />
>       <Subscription.ItemPrice />
>       <Subscription.ItemCTA />
>     </Subscription.Item>
>   </Subscription.Grid>
> </Subscription.Root>
> ```

> [tab] Svelte
>
> ```svelte title="src/routes/+page.svelte" theme={null}
> <Subscription.Root unstyled plans={plansOf(billingCatalog, ["basic", "premium"])}>
>   <Subscription.Grid class="grid grid-cols-2 gap-6">
>     <Subscription.Item planId="basic" class="rounded-lg border p-6">
>       <Subscription.ItemBadge />
>       <Subscription.ItemTitle class="text-xl font-semibold" />
>       <Subscription.ItemPrice />
>       <Subscription.ItemPriceCaption />
>       <Subscription.ItemDescription />
>       <Subscription.UnitPicker />
>       <Subscription.ItemCTA />
>       <Subscription.Cancel />
>     </Subscription.Item>
>
>     <Subscription.Item planId="premium" class="rounded-lg border-2 p-6">
>       <Subscription.ItemBadge />
>       <Subscription.ItemTitle class="text-xl font-semibold" />
>       <Subscription.ItemPrice />
>       <Subscription.ItemCTA />
>     </Subscription.Item>
>   </Subscription.Grid>
> </Subscription.Root>
> ```

> [!WARNING]
>
> Every slot resolves its content from the surrounding `<Subscription.Item>` context. Slots placed
> directly inside `<Subscription.Grid>` have no item to read from, so they throw at render time.
> Wrap each card in a `<Subscription.Item planId="…">`.

In styled mode, the library's defaults live in the base cascade layer, so your `class`/`className` utilities override them without `tailwind-merge`. `<Subscription.Grid>` reads the root's `columns` prop, so a composed layout and the default cards resolve their column count the same way.

## Typed bindings

For production apps, `createCreemReact` and `createCreemSvelte` bundle catalog, API, and defaults into one typed object. Plan IDs then autocomplete and stay checked:

```ts title="src/billingCatalog.ts" theme={null}
const billing = createCreemReact({
  catalog: billingCatalog,
  api: connectedApi,
  defaultCycle: "every-month",
});
// billing.planIds, billing.catalog, billing.api, billing.defaultCycle
```

## What to keep in mind

* `subscriptions.update`, `cancel`, `resume`, and `cancelScheduledUpdate` in the connected API each unlock their controls; omit what you don't want users doing.
* UI permissions are cosmetic. Server functions must still check real access. See [Advanced → Custom auth and RBAC](/code/sdks/convex/advanced#custom-auth-and-rbac).
* The full prop reference for `Subscription.Root`, `Subscription.Item`, and every slot component lives in the [Reference](/code/sdks/convex/reference#component-reference).

---

