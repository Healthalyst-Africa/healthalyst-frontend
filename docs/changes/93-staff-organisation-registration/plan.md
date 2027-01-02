# Okrena Health staff register organisations plan

Status: Accepted (product owner asked to build, in chat, 2026-12-19) · Spec:
[spec.md](./spec.md) · Issue: #93

## What the backend shipped

The Platform API built its side on 2026-12-18 (commits `aa38bf0`, `fd71f8a`,
documented in its `docs/design/organizations-created-by-okrena-health.md` and
`docs/frontend-guide.md`). It differs from the specification in places, and
this plan follows the backend:

- `POST /v1/admin/organizations` (Super Admin and Platform Admin, step-up)
  takes `organization` (with an optional facility licence number),
  `products`, `owner`, the approval `checklist` (CAC, facility licence,
  address, duplicates), an optional `note` and optional `branches`. The
  organisation is **active at once**: there is no review after onboarding.
  `409 ORGANIZATION_EXISTS` refuses a CAC or facility licence number already
  in use, instead of a warning.
- `POST /v1/admin/organizations/{id}/owner-invitation/resend` and
  `POST /v1/admin/organizations/{id}/owner-invitation` (a different owner, with
  a reason) replace "Resend" and "Change email".
- The organisation detail gains `ownerInvitation` and `setup`.
- The owner accepts on the existing invitation page; the preview says
  `ownerSetup: true` and accepting needs `policies`.
- Public registration answers `403 REGISTRATION_CLOSED`.

## This change

Super Admin, new feature `organization-registration`:

1. `config/organization-registration.ts`: endpoints, field limits, field
   order, the four checklist items, the permitted roles and copy.
2. `schemas/organization-registration-schemas.ts`: the form schema, the
   request shaping and the response and reference data schemas.
3. `services/organization-registration-service.ts`: organisation types,
   states and local government areas, and creating the organisation.
4. `hooks/use-organization-registration.ts`: reference data queries and the
   create mutation, which refreshes the organisation list.
5. `components/register-organization-sheet.tsx`: the form in the shared
   `DetailSheet`, with step-up through `useStepUpProtection`, field errors from
   the schema and the API, and a confirmation once the invitation is sent.
6. `tests/organization-registration-schemas.test.ts`.

Super Admin, `organization-oversight`:

7. The organisations list gains **Register organisation** for Super Admin and
   Platform Admin, opening the sheet.
8. The detail schema reads `ownerInvitation` and `setup`.
9. A new **Owner invitation** section in the organisation sheet shows the
   invitation's status, expiry and sends, with **Resend invitation** and
   **Invite a different owner**, both behind step-up.

Organisation hub, `invitation-acceptance`:

10. Read `ownerSetup` from the preview. When it is true, load the policy
    versions, show one required "I accept" checkbox with links to the terms,
    privacy notice and data processing agreement, and send `policies` with the
    password, or alone for someone who already has an account.
11. Hide the empty panel the invitation page showed when there was no link
    or it could no longer be used.

Organisation hub, removing public registration (added at the product owner's
request, 2026-12-19):

12. `/` shows sign-in, keeping `?product=`. The registration feature, its
    robot check and its split layout are deleted, with the robot check's
    setting in `packages/config`, `turbo.json`, `.env.example` and the docs.
13. The public reference data onboarding still needs (organisation types and
    states) moves to `shared/organization`.
14. Sign-in's "Register your organisation" becomes "New to Okrena Health? Talk
    to our team", linking to https://okrenahealth.com/contact.
15. Partner invitation links show the invitation and, instead of the
    registration form, explain that Okrena Health sets organisations up, with
    the contact link. An expired link shows the same contact link.

HealthSchedule:

16. Its sign-in footer and "no organisation" notice point to the contact page
    instead of registration.

Not in this change: branches at creation (the setup wizard covers them),
correcting locked fields, and the "Not submitted" wording for organisations
staff registered.

## Checks

Type checks, lint and tests for Super Admin and the organisation hub, then
`pnpm test-all`. In the browser, open the register sheet at desktop and mobile
widths and check its validation and states. A real registration needs a
platform admin's step-up code and sends a real email, so it is left to the
product owner.
