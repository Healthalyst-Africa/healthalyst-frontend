# Okrena Health staff register organisations specification

Status: Draft · Intent: [intent.md](./intent.md) · Date: 2026-12-19

The Platform API shipped its side on 2026-12-18 and differs from this
specification in places, most importantly that organisations are active at
once. [plan.md](./plan.md) records the differences and follows the backend.

## Summary

Okrena Health staff register organisations from a new page in the Super Admin
dashboard. The organisation's first administrator receives an emailed
invitation, chooses their password and accepts the policies, then signs in to
the organisation hub and completes the existing onboarding. The organisation
hub's public registration is removed. Partner invitation links explain that
Okrena Health sets organisations up.

Registration and onboarding stay separate. Registration, done by staff, creates
the organisation and invites its first administrator. Onboarding, done by the
administrator after sign-in, is unchanged: organisation details, account
verification, supporting documents, then review and submission.

## Behaviour

1. **Staff register an organisation.**
   1. A staff member with permission opens **Organisations** in Super Admin and
      chooses **Register organisation**.
   2. They enter the organisation's details, its products and its first
      administrator's name, work email and optional mobile number, then choose
      **Register and send invitation**.
   3. Super Admin asks for an authenticator code (step-up), as it does for other
      sensitive staff actions, then sends the registration.
   4. If the registered name or Corporate Affairs Commission number matches an
      organisation that already exists, Super Admin shows the possible matches
      (name, town and status only) and asks the staff member to confirm. They
      can go back and change the details, or choose **Register anyway**, since
      branches and sister facilities can share a name.
   5. The Platform API creates the organisation and an owner invitation for the
      administrator, records which staff member registered it, and emails the
      invitation. Its status is **Invited** until the administrator accepts.
   6. Super Admin confirms the invitation was sent to the email entered and
      offers **View organisation** and **Register another organisation**.
2. **Staff follow up on an invitation.** The organisation's page in Super Admin
   shows that the administrator has not yet accepted, when the invitation was
   sent and when it expires. Staff can **Resend invitation**, which replaces the
   earlier link, or **Change email**, which corrects the administrator's address,
   stops the old link working and sends a new invitation to the new address.
3. **The administrator accepts.**
   1. The email links to the organisation hub's existing invitation page,
      `/invitations/accept?token=…`.
   2. The page shows the organisation's name, who at Okrena Health invited them
      and their name. They choose a password, confirm it, and tick their
      agreement to the terms of service, the privacy notice and the data
      processing agreement, each linked to its current version.
   3. On success the hub tells them to sign in. At first sign-in they set up an
      authenticator app, as invited people do today.
   4. An expired, already used or unknown invitation shows a page-level notice
      telling them to ask their Okrena Health contact to resend it.
4. **The administrator onboards.** After sign-in the hub opens `/onboarding`.
   The organisation details staff entered are already filled in and the
   administrator can correct them. Account verification, supporting documents,
   review and submission are unchanged, and Okrena Health reviews the
   application as today.
5. **Visitors to the organisation hub.** `/` opens sign-in. A visitor who needs
   an account finds a line under the sign-in form, "New to Okrena Health? Talk
   to our team", linking to the marketing website's contact page. Links that
   product apps send with `?product=` keep that value for sign-in, as the
   sign-in page already does.
6. **Partner invitation links.** `/register?partnerInvitation=…` shows who
   invited the organisation, explains that Okrena Health will set the
   organisation up, and links to the contact page. When Okrena Health later
   approves an organisation whose administrator's or organisation's email
   matches an open partner invitation, the partnership request is waiting for
   it, as it is today for organisations that registered through the link. The
   invitation's details
   are shown so the visitor can quote them; the page does not register anyone.

## Screens and states

### Super Admin: Register organisation (new page, `/organizations/register`)

- **Purpose:** staff record a new organisation and invite its administrator.
- **Content:** one page in the dashboard layout, with **Organisations** marked
  as the current section and a link back to the organisation list. Three
  sections in the order of the current public form: organisation (registered
  name, trading name, facility type, Corporate Affairs Commission number),
  contact and address (email, phone, street address, town or city, state,
  local government area), products, and first administrator (first name, last
  name, work email, mobile number). A short note says the administrator will
  set their own password and accept the policies.
- **Actions:** **Register and send invitation** (primary), **Cancel** (back to
  the list; asks before discarding entered details).
- **Loading:** while facility types, states and policies load, the form shows
  its fields disabled with a loading message; local government areas load
  after a state is chosen.
- **Empty:** not applicable; the form always shows.
- **Error:**
  - Reference data failed to load: a panel-level notice with **Try again**.
  - Validation: errors beside each field and in a summary at the top, with
    focus on the first invalid field.
  - The administrator's email already belongs to a person: an inline notice on
    that field.
  - Possible duplicate organisation: a confirmation listing each match's name,
    town and status, with **Change details** and **Register anyway**. Nothing
    else about the other organisation is shown.
  - Network, timeout or server failure: an inline notice; the entered details
    stay, and nothing is retried automatically.
- **Unauthorised:** staff without permission do not see **Register
  organisation**; opening the address directly shows the dashboard's existing
  "You do not have access" state. A signed-out visitor goes to sign-in.
- **Success:** a page-level confirmation that the invitation was sent to the
  administrator's email, with **View organisation** and **Register another
  organisation**.
- **Reuses:** `DynamicFormFields`, `LabelledControlGroup`, `FormMessage`,
  `ContentPanel`, `ActionButton`, `StepUpDialog`, `StateNotice` and the
  `form-definition` contract. The form definition and schema follow the
  organisation hub's registration ones, without the password, policy and robot
  check fields.
- **New shared component:** none expected; the plan confirms.

### Super Admin: Organisations list and organisation page (changed)

- The list gains a **Register organisation** action for permitted staff.
- **Invited** appears as a status with its own tag (icon and words) wherever
  statuses show, including the list filter and the overview figures.
- The organisation page shows an **Administrator invitation** panel while the
  invitation is open: sent to, sent by, sent and expiry times, **Resend
  invitation** and **Change email**. Change email opens a small form for the
  new address. Both actions ask for step-up and have pending, success
  ("Invitation sent again", "Invitation sent to the new address") and failure
  states. Once accepted, the panel is replaced by the existing members list.

### Organisation hub: Accept invitation (changed)

- For an owner invitation, the existing page adds the three policy agreements
  under the password fields. All three are required; each links to its
  document.
- Existing loading, error, expired and success states stay. The expired and
  already-used states name "your Okrena Health contact" as who can resend.

### Organisation hub: sign-in at `/` (changed)

- `/` renders the existing sign-in. `/sign-in` keeps working.
- The registration footer link is replaced by the contact line.
- The registration form, its confirmation and its robot check are removed.

### Organisation hub: Partner invitation landing (changed)

- Shows the inviting organisation's name, explains that Okrena Health sets
  organisations up and how to reach them, and links to the contact page.
- **Loading:** while the invitation is read. **Error:** an invalid or expired
  invitation shows a page-level notice with the contact link. **Success:** the
  explanation above.

### HealthSchedule (changed)

- Links that sent people to registration send them to the hub's sign-in with
  `?product=healthschedule`. The installed app's manifest identifier is not
  changed, because changing it would make installed copies a different app.

## Data and API

Existing endpoints reused as they are:

- `GET /v1/reference/organization-types`, `GET /v1/reference/states`,
  `GET /v1/reference/states/:code/lgas`, `GET /v1/reference/policies`: the
  form's options and the current policy versions. Public.
- `GET /v1/admin/organizations`, `GET /v1/admin/organizations/:id`: the list
  and organisation page, which must understand the new status.
- `GET /v1/invitations/:token`: the invitation preview.

**Backend dependency 1: staff register an organisation.**

- `POST /v1/admin/organizations`, Platform realm, roles `SUPER_ADMIN` and
  `PLATFORM_ADMIN` (`PLATFORM_ADMINS`), step-up required,
  throttled like other staff mutations.
- Request: `organization` exactly as in today's `RegistrationBody`
  (`legalName`, `tradingName?`, `type`, `email`, `phone`, `addressLine`,
  `city`, `stateCode`, `lga?`, `cacNumber?`, `products` 1 to 3), and `admin`
  with `firstName`, `lastName`, `email`, `phone?`, and
  `confirmPossibleDuplicate?: boolean`. No password, policies, robot check or
  partner invitation token.
- Behaviour: creates the organisation in a new status, **Invited** (or the
  backend's equivalent), creates an owner invitation for the administrator,
  records the registering staff member and the time in the organisation's
  history and the audit log, and sends the invitation email linking to the
  hub's `/invitations/accept?token=`.
- Response `201`: `{ organizationId, status: "INVITED", invitation: { email,
expiresAt } }`.
- Possible duplicates: unless `confirmPossibleDuplicate` is true, a registered
  name or Corporate Affairs Commission number matching an existing
  organisation returns `409` with code `POSSIBLE_DUPLICATE_ORGANIZATION` and
  `matches: [{ organizationId, legalName, city, status }]`. Resending with
  `confirmPossibleDuplicate: true` registers it and records the confirmation.
- Failures the client shows: `400` validation (field errors keyed by path),
  `403` not permitted, `409` the administrator's email cannot be used, `409`
  possible duplicate as above, the existing step-up response when step-up is
  needed, `429` too many requests.

**Backend dependency 2: resend the administrator invitation.**

- `POST /v1/admin/organizations/:id/invitation/resend`, same roles and
  protections. Revokes the earlier link and sends a new one. Response:
  `{ invitation: { email, expiresAt } }`. Failures: `404`, `409` already
  accepted, `429`.

**Backend dependency 3: policy agreement when accepting an owner
invitation.**

- `GET /v1/invitations/:token` adds `requiresPolicyAgreement: boolean`, true
  for an organisation's first owner.
- `POST /v1/invitations/:token/accept` accepts `{ password, policies: { terms,
privacyNotice, dpa } }` with the current versions when agreement is required,
  records the agreement against the administrator and organisation with time
  and versions, as public registration does today, and marks the email as
  verified. On acceptance the organisation moves from **Invited** to the status
  public registration reaches after email verification, so onboarding opens.

**Backend dependency 4: organisation responses.**

- `AdminOrganizationQuery` and organisation responses accept and return the
  new status, and the organisation page response includes the open
  invitation's `email`, `invitedBy`, `sentAt` and `expiresAt`.

**Backend dependency 5: switch off public registration.**
`POST /v1/onboarding/registrations` is removed or disabled in the same backend
release as staff registration, so nobody can register by calling it directly.
The public reference endpoints stay, because Super Admin uses them.

**Backend dependency 6: change the administrator's email.**

- `PUT /v1/admin/organizations/:id/invitation/email` with `{ email }`, same
  roles and protections. Only while the invitation is open. Revokes the old
  link, sends a new invitation to the new address and records the change in the
  organisation's history and the audit log. Response:
  `{ invitation: { email, expiresAt } }`. Failures: `400`, `404`, `409`
  already accepted or the email cannot be used, `429`.

**Backend dependency 7: partner invitations matched on approval.** When an
organisation registered by staff is approved, any open partner invitation sent
to its administrator's or organisation's email is linked, so the partnership
request is waiting, as for organisations that registered through the link
today. No frontend request is needed.

## Validation

- The field limits and rules are the backend's `RegistrationBody` ones: names
  up to 200 characters, street address up to 300, town or city up to 100, email
  up to 254 and well formed, phone in international format, 1 to 3 products,
  local government area belongs to the chosen state, Corporate Affairs
  Commission number in its existing format.
- The administrator's first and last names are required, up to 100 characters;
  work email required; mobile number optional, international format.
- The administrator's email may match the organisation's email.
- On acceptance, the password follows the existing password rules and all
  three policy boxes must be ticked.

## Accessibility

- One `h1` per page ("Register an organisation"), section headings at `h2`.
- Required fields carry an asterisk and are marked required; no label says
  "(optional)".
- On a failed submit, focus moves to the error summary, which links to each
  field. Success moves focus to the confirmation heading.
- Pending submission is announced and the button shows its busy state.
- Checkboxes on the acceptance page have their policy links outside the label
  text's click area, so ticking and opening are separate targets of at least
  24 by 24 pixels.
- Works with a keyboard alone and at 320 pixels wide, to WCAG 2.2 AA.

## Privacy, security and offline

- **Personal data:** staff now enter the administrator's name, work email and
  mobile number, and the organisation's contact details and Corporate Affairs
  Commission number. Only staff with permission may see or enter them. A data
  protection impact assessment is needed, covering staff entering an
  administrator's details on their behalf, the lawful basis and the notice the
  administrator receives in the invitation email. See Concerns.
- **Consent:** the policies, including the data processing agreement, are
  accepted only by the administrator, never by staff on their behalf.
- **Credentials:** staff never see or set the administrator's password. The
  invitation token appears only in the emailed link and is not logged, stored
  in the browser or sent to analytics.
- **Caching:** these requests go to `/v1/`, which the service worker never
  caches. Form drafts are not saved in the browser.
- **Audit:** the backend records registration and resend with the staff
  member's identity.
- **Offline:** Super Admin and the organisation hub are online-only; no offline
  phase applies. Offline, the register page shows the existing offline notice
  and keeps entered details until the person leaves.

## Out of scope

- Any change to onboarding steps, the review, approval or rejection.
- Changing the marketing website's waitlist or contact wording.
- Bulk registration or importing organisations from a file.
- Staff completing onboarding or uploading documents for an organisation.
- Migrating organisations that registered publicly before this change.

## Decisions

Settled by the product owner in chat on 2026-12-19:

- **Who registers:** Super Admin and Platform Admin may register, resend and
  change the email. Compliance Reviewer, Support Agent and Read-only Auditor
  may not.
- **Mistyped email:** staff change it on the organisation page, which revokes
  the old link and sends a new invitation (backend dependency 6).
- **Duplicates:** warn with the possible matches and let staff register anyway
  (backend dependency 1).
- **Public registration:** switched off on the backend in the same release
  (backend dependency 5).
- **Partner invitations:** matched by email when the organisation is approved
  (backend dependency 7).
- **Old links:** land on sign-in with the "Talk to our team" line; no extra
  notice.
- **Data protection impact assessment and authentication sign-off:** the
  product owner completes the assessment and accepts the authentication and
  permissions change.

## Concerns

- **Data protection impact assessment.** Staff entering an administrator's
  personal data on their behalf changes how it is collected under the Nigeria
  Data Protection Act 2023. The product owner completes the assessment before
  release; this specification makes no compliance claim. — product owner.
- **Release order.** Nothing here works end to end until backend dependencies
  1 to 7 ship. The frontend can be built against this contract behind them but
  must not reach production first, or organisations could not be registered
  at all. — lead developer with the backend team.
- **Contract drift.** The backend team may choose different paths or names.
  The frontend follows what they ship and this specification is updated to
  match. — lead developer.
