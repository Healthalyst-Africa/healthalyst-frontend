# Organisation setup: where each step's answers can go

The organisation setup wizard in the hub asks a new organisation nine steps of
questions. Seven of those steps currently save nothing. This page says, step by
step, what the wizard collects and what the APIs can store, so the remaining
work can be costed.

Everything here was checked against the OpenAPI document the APIs generate from
the same Zod schemas they validate with
(`packages/contracts/src/openapi.ts`, 493 documented paths), not against
guesswork.

## Two things to know first

**The answers are not being sent anywhere.** The only write the wizard makes is
`PUT /v1/organization/setup/{STEP}` with a status of `DONE` or `SKIPPED`. That
marks a step finished and carries none of the answers. Someone can finish all
nine steps and the organisation still has no branches, no departments and no
staff, which is what `GET /v1/organization/setup` then reports in `counts`.
Because that call always succeeds, the wizard has always _looked_ like it
worked.

**Four of the steps belong to a second API.** Wards, beds, price items and
payer plans are served by **healthschedule-api**, not platform-api. The
organisation hub currently talks only to platform-api. Wiring those steps means
giving the hub a second backend boundary — its own Axios instance, its own base
address and its own error handling, per the repository's API rules. That is an
architectural decision as much as a wiring job, and it is the main open
question on this page.

## Step by step

### 1. Create organisation — wired

`PATCH /v1/organization` (`OrganizationPatchBody`) takes `tradingName`, `email`,
`phone`, `addressLine`, `city`, `stateCode`, `lga` and `directoryListed`. The
step collects all of those and now saves them.

`legalName`, `cacNumber` and `facilityLicenceNumber` are set at registration and
shown read-only. `facilityType` is collected and has nowhere to go — please
confirm whether it should be settable here, or whether registration owns it.

Note for whoever touches this next: the API **locks** some of these fields once
it has set them and rejects the whole request if an untouched locked field is
sent back, so the step sends only what the person edited.

### 2. Branches — genuinely blocked

`BranchBody` is `{ name: Text(120), slug?: Slug }`, and the `Branch` table
itself holds only `name`, `slug` and `isActive`. There is no column for the
rest, so this is a schema change and a migration, not a widened DTO.

The step collects, per branch: **name, facility type, main-branch flag,
address, facility licence number, state, town or city, email, phone, and
opening hours for all seven days.** Only `name` can be stored.

This step is not wired, because someone would type a branch's address, licence
number and opening hours, press "Save & continue", and lose all of it with no
error.

**Asking for:** `Branch` widened to carry address line, city, state code,
licence number, email, phone and a main-branch flag, with `BranchBody` and
`BranchPatchBody` to match. Opening hours are the part we are least sure how you
would rather model; the wizard holds an open and close time per day plus a
closed flag.

### 3. Departments — nearly there

`DepartmentBody` is `{ name, code, kind, specialty? }` with
`kind` one of `CLINIC`, `WARD`, `UNIT`, `SERVICE`, `ADMIN`.

The step collects name, description, whether it is one of the standard set, how
the service is delivered, and which branches provide it. **`code` is not
collected at all** — we would have to invent one from the name, and it must
match `^[A-Z0-9-]{1,12}$` and be unique within the branch.

**Asking for:** `code` made optional and derived server-side, or a stated rule
for generating it. The description and the delivery method also have nowhere to
go; please say whether `kind` plus the branch capability endpoint are meant to
cover the latter.

### 4. Wards — available today, through departments

**A ward is not a separate thing in the platform.** The admissions contract says
it plainly: wards are departments of kind `WARD` or `UNIT`, and HealthSchedule
keeps their beds. So a ward is created with the step-3 endpoint,
`POST /v1/organization/branches/{id}/departments`, with `kind: "WARD"`.

Beds are healthschedule-api's: `/v1/wards`, `/v1/wards/{wardId}/beds` (which
takes several at once, for setting a ward up), `/v1/beds/{id}` and
`/v1/bed-board`.

The step collects **name, ward type, bed count and layout**. Name and ward type
map onto the department; bed count maps onto the bulk bed create. **Layout**
(open ward or side rooms) has no home anywhere.

**Asking for:** nothing new for the ward itself. A decision on whether the hub
should call healthschedule-api to create the beds, or whether creating a
`WARD` department should seed them. And somewhere for layout, if it matters.

### 5. Services and price list — available today, in healthschedule-api

`/v1/price-items` exists, with `/v1/price-items/{id}` and
`/v1/price-items/{id}/payer-prices`. `PriceItemBody` is `{ code, name,
category, serviceId?, drugCode?, priceKobo, isActive }`.

The step collects **name, the department that provides it, and a price**. Name
and price map straight over. **`code` and `category` are required and the step
collects neither**, and a price item is not owned by a department, so the
department link has nowhere to go.

**Asking for:** whether `code` can be derived and which `category` a
setup-time service should default to — or confirmation that the step should
collect both. Plus the same boundary decision as wards. A bulk create would be
welcome for the step's "Import from sheet" control, which has nothing behind it
yet.

### 6. Roles and permissions — wired

Live against `GET /v1/roles`, `GET /v1/permissions` and `PATCH /v1/roles/{id}`,
using the 18 preset roles and 62 real permissions. Nothing needed.

### 7. Staff accounts — ready, once departments are real

`POST /v1/staff/invitations/bulk` takes `firstName`, `lastName`, `email`,
`roleIds`, `allBranches`, `branchIds`, `departmentIds` and more. The step
collects title, first name, last name, email, department and role.

Role is already a real server id. **Department is not** — it is a local draft
identifier, so departments have to be created first and their ids mapped. This
step depends on step 3 landing for real.

The step collects a **title** (Mr, Mrs, Dr) with nowhere to put it; `jobTitle`
looks like a different thing. Please confirm whether a personal title belongs on
the invitation.

### 8. Registration number format — nothing exists

There is no path for this among the 493 documented, and nothing stores a
patient-number format, though `PATIENT_NUMBERS` exists in the setup progress
enum. The step collects **organisation prefix, branch prefix, number length,
separator and next number.**

**Asking for:** somewhere to store this per organisation, and ideally the
allocator that uses it, since patient registration will need the same rule.

### 9. HMOs and partners — two tabs, two different homes

The step has two tabs and they do not belong to the same endpoint.

**The HMOs tab** lines up with `/v1/payer-plans` in healthschedule-api.
`PayerPlanBody` takes a free-text `payerName`, an optional `planName`, cover
rules and an annual limit — it does not require the insurer to exist on the
platform, which is what this step needs. The step collects provider name,
payment arrangement, applicable branches and contact details: the name maps
over, the rest does not yet.

**The partners tab** does not line up. `PartnershipRequest` is
`{ providerOrganizationId, serviceCategory, isPreferred, priority }` and links
to **another organisation already registered on Okrena Health**, found through
`GET /v1/partners/directory`. The step records partner organisations by hand,
as free text, for bodies that in most cases will never have a platform account.
`POST /v1/partner-invitations` is closer in spirit but still assumes the partner
joins.

**Asking for:** confirmation that the HMOs tab should write payer plans, and
somewhere to keep a payment arrangement and contact details alongside one. For
the partners tab, a way to record an external partner with no platform account —
name, type, arrangement, services, address, contacts and which branches it
covers.

## Summary

| Step                          | Where it goes                                           | State                                  |
| ----------------------------- | ------------------------------------------------------- | -------------------------------------- |
| 1. Create organisation        | `PATCH /v1/organization`                                | **Wired**                              |
| 2. Branches                   | name only; no columns for the rest                      | Blocked on a schema change             |
| 3. Departments                | `POST .../branches/{id}/departments`                    | Needs a `code` rule                    |
| 4. Wards                      | a department of kind `WARD`, beds in healthschedule-api | Available; needs a boundary decision   |
| 5. Services and price list    | `/v1/price-items`, healthschedule-api                   | Available; needs `code` and `category` |
| 6. Roles and permissions      | `/v1/roles`, `/v1/permissions`                          | **Wired**                              |
| 7. Staff accounts             | `POST /v1/staff/invitations/bulk`                       | Ready once departments are real        |
| 8. Registration number format | nothing exists                                          | Blocked                                |
| 9. HMOs and partners          | HMOs → `/v1/payer-plans`; partners → no fit             | Partly available                       |

Two steps are wired. Four more could be, given a decision on the second API
boundary and a few small contract answers. Two need building, and one needs a
schema change.
