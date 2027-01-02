# Request to the Platform API team: organisation setup needs somewhere to put its answers

The organisation setup wizard in the hub asks a new organisation nine steps of
questions. Eight of those steps currently save nothing to the server. This page
says, step by step, what the wizard collects and what the Platform API can
store today, so the gap can be costed and filled.

The frontend is ready to send all of it. Nothing here asks for a change to how
the wizard looks or behaves.

## How the wizard saves today

The only write the wizard makes is `PUT /v1/organization/setup/{STEP}` with a
status of `DONE` or `SKIPPED`. That marks a step finished. **It carries none of
the answers.** Someone can finish all nine steps and the organisation still has
no branches, no departments and no staff, which is exactly what
`GET /v1/organization/setup` then reports back in `counts`.

## Step by step

### 1. Create organisation — can be wired now

`PATCH /v1/organization` (`OrganizationPatchBody`) accepts `tradingName`,
`email`, `phone`, `addressLine`, `city`, `stateCode`, `lga` and
`directoryListed`. The step collects all of those.

`legalName`, `cacNumber` and `facilityLicenceNumber` are set at registration and
the step shows them read-only, so they need nothing. `facilityType` is collected
and has nowhere to go — please confirm whether it should be settable here, or
whether registration owns it for good.

**No change needed to proceed**, beyond an answer on `facilityType`.

### 2. Branches — the largest gap

`BranchBody` is `{ name: Text(120), slug?: Slug }`.

The step collects, per branch: **name, facility type, main-branch flag, address,
facility licence number, state, town or city, email, phone, and opening hours
for all seven days.**

Only `name` can be stored. Ten fields would be discarded in transit. We have not
wired this step, because someone would type a branch's address, licence number
and opening hours, press "Save & continue", and lose all of it with no error.

**Asking for:** `BranchBody` and `BranchPatchBody` widened to carry address line,
city, state code, licence number, email, phone, a main-branch flag, and opening
hours per weekday. Opening hours are the part we are least sure how you would
rather model; the wizard holds an open and close time per day plus a closed flag.

### 3. Departments and capabilities — partly there

`DepartmentBody` is `{ name, code, kind, specialty? }`.

The step collects name, description, whether it is one of the standard set, how
the service is delivered, and which branches provide it. `code` is not collected
at all; we would have to invent one from the name.

**Asking for:** either `code` made optional and derived server-side, or a clear
rule for generating it. Plus somewhere for the description and the delivery
method, unless `kind` and the branch capability endpoint are meant to cover the
latter — please say which.

### 4. Wards — no backend at all

No `Ward` model exists in `database-platform` or `database-healthschedule`, and
no endpoint serves one. The step collects, per ward: **name, ward type, bed
count and layout** (open ward or side rooms).

**Asking for:** a ward model owned by a branch, and create/list endpoints. Bed
management elsewhere in the product will want this too.

### 5. Services and price list — no backend at all

No service or price-list model exists. The closest is `BranchServiceCapability`,
which is a capability flag, not a priced service. The step collects, per service:
**name, the department that provides it, and a price.**

**Asking for:** a priced service owned by a department, and create/list
endpoints. The step also has an "Import from sheet" control with nothing behind
it yet; a bulk create would be welcome when you get to it.

### 6. Roles and permissions — done

Wired and live against `GET /v1/roles`, `GET /v1/permissions` and
`PATCH /v1/roles/{id}`. Nothing needed.

### 7. Staff accounts — can be wired, with one dependency

`POST /v1/staff/invitations/bulk` takes `firstName`, `lastName`, `email`,
`roleIds`, `allBranches`, `branchIds`, `departmentIds` and more. The step
collects title, first name, last name, email, department and role.

Role is already a real server id, because the step reads `GET /v1/roles`.
**Department is not** — it is a local draft identifier, so departments have to be
created first and their returned ids mapped before staff can be invited. That
makes step 7 depend on step 3 landing for real.

The step collects a **title** (Mr, Mrs, Dr and so on) with nowhere to put it.
`jobTitle` looks like a different thing. Please confirm whether a personal title
belongs on the invitation.

### 8. Registration number format — no backend at all

Nothing in the Platform API stores a patient-number format, though
`PATIENT_NUMBERS` exists in the setup progress enum. The step collects
**organisation prefix, branch prefix, number length, separator and next number.**

**Asking for:** somewhere to store this per organisation, and ideally the
allocator that uses it, since patient registration will need the same rule.

### 9. HMOs and partners — the contract does not fit

`PartnershipRequest` is `{ providerOrganizationId, serviceCategory, isPreferred,
priority }`. It links this organisation to **another organisation already
registered on Okrena Health**, found through `GET /v1/partners/directory`.

The wizard's step does something different: it records HMOs and partner
organisations **by hand**, as free text — provider name, payment arrangement,
partner type, partnership arrangement, services provided, address, applicable
branches and contact details — for bodies that are not on the platform and in
most cases never will be. An HMO is not going to register as an Okrena Health
organisation in order to be listed.

These two models do not meet. `POST /v1/partner-invitations` is closer in spirit
but still assumes the partner joins the platform.

**Asking for:** a way to record an external payer or partner that has no
platform account — somewhere to keep the name, type, arrangement, services,
address, contact details and which branches it covers. If a partner later joins
the platform, being able to promote the record would be ideal, but is not needed
for setup.

## Summary

| Step                          | Endpoint exists | Can be wired as it stands      |
| ----------------------------- | --------------- | ------------------------------ |
| 1. Create organisation        | Yes             | Yes                            |
| 2. Branches                   | Name only       | No — ten fields would be lost  |
| 3. Departments                | Partly          | Not without a `code` rule      |
| 4. Wards                      | No              | No                             |
| 5. Services and price list    | No              | No                             |
| 6. Roles and permissions      | Yes             | Already done                   |
| 7. Staff accounts             | Yes             | Yes, once departments are real |
| 8. Registration number format | No              | No                             |
| 9. HMOs and partners          | Mismatched      | No                             |

Two of the nine can be wired today. One already is. The other six need the work
above before the wizard can honestly say it has saved anything.
