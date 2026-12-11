# Access rules (flow-sdk 0.4.2 builds)

The Flow and API builds that go with flow-sdk 0.4.2 change who sees an app.
Until now an app was **visible to everyone unless a rule hid it**. From these
builds on, an app is **hidden from everyone, super users included, until an
access rule turns it on**. Rules also no longer name a scope or a host: which
users inside a domain can use a page is now your app's `requiredScopes`.

This is a server change, not an SDK change. It applies to every app on a server
running these builds or later, whatever flow-sdk version the app is built on.

| Component                   | First build with the new access rules |
| --------------------------- | ------------------------------------- |
| NS API v2                   | `46.0.0-alpha.1002`                   |
| Flow (`netsapiens-horizon`) | `46.0.0-staging.870`                  |

The other 0.4.2 features need Flow `46.0.0-staging.870` or later; the package
README has them under Migration → 0.4.2.

---

## In one minute

- **Operators:** once a server is on these builds, an app with no rules
  disappears. Turn each app on in **Platform › UI SDK Management › Registered
  Apps**, on the app's **Access rules** tab, as soon as the server is updated.
- **App developers:** if your app relied on a rule that named a scope (for
  example "hide from Basic User"), that rule now does nothing. Declare
  `requiredScopes` on every route, extension, column, widget and stream instead.
- **Anyone scripting rules through the API:** a rule whose `role` is anything
  other than `*` is refused with a 422.

---

## What happens to what you have today

The update doesn't rewrite any rules. The API reads the rules you already have
under the new model, as follows.

| Before these builds                                          | From these builds                                                                                                                                            |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| An app with **no rules**                                     | **Hidden from everyone**, super users included, until a rule turns it on.                                                                                    |
| A super user's rule for everything (`* · * · *`), **On**     | On everywhere, and **locked**: a reseller can't turn it off below that.                                                                                      |
| A super user's rule for every reseller with a domain or user | No longer turns the app on. Rewrite it on that domain's reseller.                                                                                            |
| A reseller's rule (names the reseller), **On** or **Off**    | Still applies: it is that reseller's own decision for its domains and users.                                                                                 |
| Any **Off** rule                                             | Still hides the app. An Off from a super user or a parent reseller can't be undone below it.                                                                 |
| A rule that names a **scope** (`role`)                       | **No effect**, whether On or Off. The Access rules tab marks it "Has no effect". Move the restriction into the app's `requiredScopes`, then remove the rule. |
| A rule that names a **host**                                 | An Off still hides the app on that host. An On has no effect.                                                                                                |
| An app registered **before** the update                      | Available to every reseller ("Every reseller"). A reseller still needs a rule to turn it on.                                                                 |
| A platform-wide app registered **after** the update          | Available only to chosen resellers ("Chosen resellers") unless it is registered as open. That is the add-on model below.                                     |

⚠️ **Scope rules no longer narrow anything.** If you hid an app from a scope with
an Off rule, users in that scope will see the app as soon as it is turned on for
their domain. Ship `requiredScopes` in the app before you turn it on.

---

## For operators: turn your apps on

Who can write rules: super users, and reseller admins for their own resellers.
A parent reseller has a super user's powers over its own sub-resellers. Office
Managers can't write rules yet.

1. Open **Platform › UI SDK Management › Registered Apps** and open each app's
   **Access rules** tab. "No access rules. Nobody sees this app until a rule
   turns it on." means the app is now hidden.
2. Decide what the app is:
   - **Included for everyone:** a super user adds one rule for every reseller,
     every domain and every user, set to **On**. It is on everywhere and
     resellers can't turn it off.
   - **A paid add-on:** set **Available to** to **Chosen resellers** and add the
     resellers that bought it. Each reseller then turns it on for its own
     domains or users. A super user can also turn it on for a reseller's domain
     on that reseller's behalf; the reseller can still edit that rule.
   - **For one reseller's customers only:** that reseller (or a super user on its
     behalf) adds a rule for its domains or for named users.
3. Remove every rule marked **Has no effect** (scope and host rules) once the
   app declares its scopes.
4. Check the result as a real user, for example by masquerading. The most
   specific rule wins, and a super user's or parent's lock or Off overrides
   anything below it.

A user rule names a login and a specific domain. Use it to give one person an app
the rest of their domain doesn't get, or to hide it from them.

---

## For app developers: move scope limits into the app

An access rule now decides only **whether** a user gets your app at all. Which
users inside a domain can open a page, see a column or read a stream is the app's
own declaration, and it can only narrow what the user's scope already allows:

```tsx
sdk.registerRoute({
  id: 'my-app.reports',
  parentPath: '/manage/:domain',
  path: 'reports',
  label: 'Reports',
  requiredScopes: 'DOMAIN_MANAGERS', // replaces a "hide from Basic User" rule
  component: ReportsPage,
});
```

- Declare `requiredScopes` on **every** route, extension, column, widget and
  stream. Without it, every signed-in user who has the app turned on can reach
  that surface. The demo's [README](./README.md) and the
  [create-flow-app skill](./.claude/skills/create-flow-app/SKILL.md) ("Declaring
  who a surface is for") show the tier names and where each declaration goes.
- Testing on your own sandbox: once it is on these builds, your app won't load
  for you either until a rule turns it on, even as a super user. If a deployed
  version is **approved** but registers nothing, check the Access rules tab
  before you debug your code.
- Rebuild and deploy a new version after adding `requiredScopes`, and only then
  ask the operator to turn the app on.

---

## For integrations that write rules through the API

`/v2/ui-extensions/{id}/access` keeps its endpoints, with these changes:

- `role` must be `*`. Anything else is a 422.
- `hostname` is no longer a rule dimension. New rules store `*`.
- A rule can name a `user` (the login, without `@domain`), and then must name a
  specific `domain`.
- The API records whose decision a rule is (`authority`: platform, parent or
  reseller). A super user writing on a reseller's behalf can pass `authority`.

The API repository's `docs/UI_EXTENSIONS_ACCESS_API.md` has the full rule shape,
the evaluation order and worked examples.

---

## Checklist

- [ ] The app declares `requiredScopes` on every surface, in a deployed version.
- [ ] Every app has the rules it needs on the Access rules tab: on for everyone,
      on for chosen resellers, or on for named domains or users.
- [ ] No rule on any app is marked "Has no effect".
- [ ] A user in each scope you care about sees what they should, and nothing more.
