# Code organisation

This guide describes the implemented structure of the frontend. The monorepo
contains independently deployable apps; folders inside each app are organised by
the workflow they own. NestJS's useful principle carries over: keep a domain's
contracts, rules and operations together. Next.js route files still follow its
required naming and server/client conventions.

## App and package ownership

```mermaid
flowchart TD
  HealthSchedule[HealthSchedule product spoke] -->|Account navigation| Organization[Organisation hub]
  Organization --> Interface[Shared interface package]
  SuperAdmin[Internal Super Admin app] --> Interface
  HealthSchedule --> Interface
  Organization --> Config[Shared public configuration]
  HealthSchedule --> Config
  Organization --> Platform[Shared Platform transport]
  SuperAdmin --> Platform
  HealthSchedule --> Platform
  Organization --> Pwa[Shared install and offline package]
  SuperAdmin --> Pwa
  HealthSchedule --> Pwa
  Platform --> Config
  Platform --> Browser[Browser requests and auth contracts]
  Browser --> Nest[NestJS Platform API]
  Browser --> Product[Product bearer API transport]
```

An app never imports another app's source, and each keeps its own runtime and
query cache. The deployed apps share one sign-in session because every app
refreshes through the hub's `/v1` (`docs/authentication.md`), not because they
share code.
The NestJS backend remains the authority for permissions and business rules.

| Workspace               | Responsibility                                                                                        |
| ----------------------- | ----------------------------------------------------------------------------------------------------- |
| `apps/organization`     | Account sign-in, registration, application status, organisation settings, team, partners and products |
| `apps/health-schedule`  | HealthSchedule: product access, branch selection and schedule setup                                   |
| `apps/super-admin`      | Platform staff sign-in, organisation review and lifecycle, staff management and the audit log         |
| `packages/config`       | Shared public environment names, parsing and validation                                               |
| `packages/platform-api` | Stable Platform auth contract, browser transport and refresh lifecycle                                |
| `packages/ui`           | Neutral shadcn primitives and reusable visual compositions                                            |
| `packages/icons`        | Semantic icon exports and the icon vendor dependency                                                  |
| `packages/pwa`          | Service worker, caching rules, web app manifest and install hooks                                     |
| Tooling packages        | Focused ESLint, TypeScript and test presets                                                           |

## Inside an app

```text
src/
  app/                       Thin Next.js route entries, layouts and handlers
  config/                    App routes and app-wide presentation settings
  components/ui/             Thin branded adapters over shared compositions
  features/
    <workflow>/
      components/            Render the workflow and bind its actions
      hooks/                 Coordinate workflow state and query lifecycle
      services/              Make requests, validate responses, translate errors
      schemas/               Zod validation for external and form data
      types/                 Domain/request types; infer schema-backed types
      config/                Endpoints, options, limits and presentation maps
      utilities/             Pure transformations owned by this workflow
  infrastructure/            App-wide auth/query providers and server adapters
  shared/<domain>/           App-local contracts genuinely used by multiple features
```

Create only folders that have a responsibility and actual code. A small feature
does not need all seven directories. Query keys live with the request services
they identify. Avoid adding an extra forwarding service between those requests
and the shared Platform package.

The organisation hub's features include `authentication`, `account-security`,
`organization-registration`, `organization-application`,
`organization-management`, `organization-settings`, `organization-workspace`
(the signed-in shell and navigation), `team-management` (staff, invitations and
roles), `partner-network`, `product-launcher` and `invitation-acceptance` (the
public page an invitation link opens). Super Admin separates `staff-auth`,
`staff-workspace`, `organization-oversight`, `staff-management` and `audit-log`. HealthSchedule has `sign-in` (its own sign-in
page for phones, tablets and the installed app; desktop browsers sign in at the hub), `organization-access` (links into the hub), `product-access` (the
sign-in, application and product checks that choose the first screen, and
the overview of today's work with its setup checklist), `branch-selection` (the branch the person is working at) and
`schedule-setup` (calendars with weekly hours, time off and holidays, and
appointment types) and `patient-flow` (front desk check-in, triage and
vitals, and the queue boards staff call patients from) and `patients` (registration
with a duplicate check, the patient record with its tabs, allergies, insurance
cover and card photos, family and contacts, consents, documents, and merging
duplicate records) and `clinical-record` (clinical notes with templates,
addenda and earlier versions, the problem list with ICD-11 search, and the
timeline) and `sensitive-records` (the access gate on restricted records,
emergency access and its review, and sensitivity labels) and `appointments`
(booking with five-minute holds on free times, moving, cancelling and "did
not come", the day of bookings by calendar, the patient's appointments and
the waitlist) and `billing` (the cashier's bills and payments, the
patient's bills, the price list with insurer prices, and when patients pay)
and `consultation`
(the doctor's queue beside the patient being seen) and `orders` (ordering
tests and scans with a check for recent results, results to review with
marking as seen, the patient's tests and results, and the tests-and-scans
catalogue setup) and `guided-tours` (page
help and short page tours: a small question-mark icon in the header opens an
"About this page" dialog for every page, which offers a tour where the page
has one, and the overview offers a tour once; steps point at `data-tour`
attributes, the shared `PageGuideDialog` shows the guide, and the shared
`useGuidedTour` hook in `packages/ui` wraps driver.js). Workspace pages share the
signed-in session, permissions and branch through `shared/workspace`; staff
names for authors and reviewers come from `shared/staff`. The journeys each
screen serves are in [HealthSchedule user journeys](health-schedule-user-journeys.md).
Its HealthSchedule API client is in `infrastructure/api`, beside the storage
client that sends document files to signed upload links.

### Dependency direction

```text
route → feature composition → workflow/query hook → request service
                    ↓                  ↓                  ↓
                 config          types / schemas      shared transport
```

Contracts and configuration do not import rendering, workflow hooks or request
services. ESLint enforces these direct imports and rejects cross-app source
imports. The Platform browser modules also reject imports of server modules and
Node.js built-ins. These rules supplement review; they do not resolve
every possible transitive dependency.

Keep a component's private properties next to the component. Move types when
they define a domain contract or have multiple consumers. Keep API schema keys
unchanged; use descriptive names for project-authored identifiers.

## What belongs in configuration

| Value                                                               | Owner                                                         |
| ------------------------------------------------------------------- | ------------------------------------------------------------- |
| Route destinations                                                  | App `config/routes.ts` or `config/application-routes.ts`      |
| Endpoint paths, allowed options, field limits, upload limits        | Owning feature `config/`                                      |
| Shared timeout, refresh margin, public requests and session signals | `platform-api/src/config/browser-config.ts`                   |
| Public app origins, Platform API origin and validation              | `packages/config`                                             |
| Platform API fixed proxy target and rewrite                         | `packages/platform-api/next-config.mjs`                       |
| Product API address parsing and proxy rewrite                       | `packages/config` and `packages/platform-api/next-config.mjs` |
| App route paths                                                     | Owning app `src/config/`                                      |
| Shared colours and interaction tokens                               | `packages/ui/src/styles.css` and its Tailwind preset          |
| Neutral reusable visual behaviour                                   | UI package `config/`                                          |
| One-off labels and local rendering choices                          | Owning view, unless several views share a presentation map    |

`packages/config` is the shared source for public environment names and their
validation. Apps still own route paths, and each independently deployed app
keeps its own environment values. `packages/platform-api` owns the API rewrite
and reads its server-only proxy target. This centralises shared rules without
turning the package into a bucket for feature settings. Do not expose secrets
through public configuration or put auth credentials in browser storage.

## Shared packages

`platform-api/src/authentication` separates request services, response schemas,
types and endpoint configuration. The existing public `authentication-service`
import exposes that module without exposing its internal file layout.

`platform-api/src/browser` owns the Axios client, error translation, private
memory credential store, single-flight refresh, and bearer interceptors. The
Platform backend owns the HttpOnly refresh cookie. The package's
`next-config` export provides a fixed `/v1` transport rewrite for local/Render
use. It creates no frontend session and does not store credentials on the server.
Product API clients share their app's Platform credential lifecycle and send
bearer tokens without cookies. See [authentication](authentication.md).

`ui/src/primitives` holds the shadcn registry primitives, exported as
`@okrenahealth/ui/primitives/*`. `ui/src/components` holds the dedicated
compositions built from them, exported as `@okrenahealth/ui/components/*`.
Private form rendering
helpers live in `components/forms`, reusable form metadata in `types`, and form
operations in `forms`. Motion behaviour lives in a hook, with rotation defaults
in `config`. Components receive content and theme values from their apps.
The `ActionButton` remains the only consumer of the underlying button primitive.

Application code must consume dedicated shared compositions, never the shadcn
primitives directly. A composition owns its complete visual structure,
accessibility, and interaction states; an application supplies content, data,
business rules, and callbacks. Renamed primitive exports and pass-through wrappers
do not satisfy this boundary. `DataTable` owns table presentation and states,
while Super Admin supplies organisation column definitions and status labels.
`MetricSummary` owns the repeated metric presentation.

The shared stylesheet owns the palette for every app. Standard shadcn roles
reference the same surface, text, green, border and error values. The only extra
brand colours are `gold` and `gold-subtle`; use them directly rather than adding
alternate names or unused shade families.

The icon and tooling packages remain compact: they already have one focused
responsibility. Adding empty folder layers would make them harder to navigate.

## Adding a workflow or spoke

1. Choose the app that owns the user journey. Add a feature there, then a thin
   route that imports its page composition.
2. Put request/response contracts and configurable rules beside that feature.
   Use existing shared transport and UI exports.
3. Keep workflow state in a hook; keep response parsing in the request layer.
   Preserve loading, validation, permission, failure and recovery transitions.
4. Share code when consumers have the same stable responsibility. Use app-local
   `shared/<domain>` for multiple workflows in one app, a package for multiple apps.
5. A new spoke gets its own manifest, environment, routes, build and runtime.
   Account navigation points to the organisation hub, and the spoke shares the
   session by setting its Platform API address to the hub
   (`docs/authentication.md`). A source import is not session sharing.

Run the required repository checks, review public exports and imports, and
exercise affected browser journeys when behaviour changes. Compilation alone
does not establish that a live API integration works.
