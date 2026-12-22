# Nine-step organisation setup screens plan

Status: Accepted (product owner, in chat, 2026-12-19) · Issue: none yet ·
Design: [Figma, "Healthshedule" page, Onboarding section](https://www.figma.com/design/kHA7dAre3U7zB3AwlywmHI/Okrenahealth?node-id=31-3450)

## Why

Onboarding is being restructured from today's four steps into the nine steps
in Figma. The product owner asked for the screens now, without the API, so the
design can be worked on while sign-in is fixed. They are shown signed out at a
development-only address and hidden again later.

## What gets built

Screens only. Nothing is sent to the server; what a person enters lives in the
page's memory and is lost on reload. Every step has its empty and filled-in
states from Figma, its required-field validation on "Save & continue", and
"Previous". Later steps use what earlier steps hold: branches feed "applicable
branches", departments feed the services and staff department lists, and roles
feed the staff role list.

| Step | Screen                       | Content                                                                                                                                                       |
| ---- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Create organisation          | Organisation details, registration and licensing, contact and location (state and local government area), organisation owner, operating days and hours        |
| 2    | Branches                     | A card per branch (name, type, licence number, main branch, address, state, town, email, phone, days and hours); "Add branch"; remove a branch                |
| 3    | Departments and capabilities | Ten standard departments to tick, each delivered in-house, external or hybrid; "Add department" pop-up (name, description, service type, applicable branches) |
| 4    | Wards                        | A card per ward: name, ward type, number of beds, open or room-based layout; "Add ward"                                                                       |
| 5    | Services and price list      | Rows of service, department and price in naira; "Add service"; remove a row                                                                                   |
| 6    | Roles and permissions        | The permission grid: seven roles across, six groups of permissions down, each allowed, limited or no access; "Add custom role" pop-up                         |
| 7    | Staff accounts               | A card per person: title, first and last name, department, role, branch, work email; "Add staff"                                                              |
| 8    | Registration number format   | Organisation prefix, optional branch prefix, number length, separator, next number, with a live example of the number                                         |
| 9    | HMO and partners             | Two tabs: HMOs (name, payment arrangement, branches, contact) and partners (name, type, arrangement, services, address, branches, contact); "Save & complete" |

The left-hand progress list shows "Step N of 9" and the nine steps; finished
steps are marked and can be revisited.

## Files

Organisation app, new feature `organization-setup`:

1. `config/organization-setup-steps.ts`: the nine steps, their titles and
   descriptions, and the step address parameter.
2. `config/organization-setup-options.ts`: the standard departments, service
   delivery types, ward types and layouts, the seven roles and the permission
   groups with Figma's defaults, staff titles, HMO payment arrangements,
   partner types and arrangements.
3. `schemas/organization-setup-schemas.ts`: one Zod schema per step.
4. `hooks/use-organization-setup-draft.ts`: the draft for all nine steps in
   memory, shared through a context provider.
5. `components/`: one component per step, the setup page, and the two
   pop-ups, built from the shared `TextField`, `SelectField`,
   `TextAreaField`, `CheckboxField`, `CheckboxMatrix`, `ChoiceCardGroup`,
   `WeeklyHoursEditor`, `FormDialog`, `RecordTabs`, `OnboardingProgress`,
   `StepNavigation` and `ActionButton`. Any missing shared piece is added to
   `packages/ui`, never built in the app.
6. `tests/organization-setup-schemas.test.ts`: required fields, the price and
   bed-number rules, and the registration number example.
7. `app/onboarding/setup/page.tsx`: the screens at `/onboarding/setup`,
   which answer "not found" outside development, like `/onboarding/preview`.

The current four-step onboarding and `/onboarding/preview` stay as they are.

### Changes made while building

- **New shared pieces in `packages/ui`**, because nothing existing fitted:
  `WeekdayPicker` (the Monday to Sunday toggles; `WeeklyHoursEditor` keeps
  separate hours per day, the design has one opening and closing time),
  `AccessLevelMatrix` (three levels per cell; `CheckboxMatrix` has two),
  `CheckboxGroupField` (the "applicable branches" ticks) and the
  `AccessLevel` type. `@okrenahealth/icons` gains `AllowedAccessIcon`,
  `LimitedAccessIcon` and `NoAccessIcon`.
- **Not used:** `CheckboxMatrix`, `WeeklyHoursEditor` and `StepNavigation`;
  "Previous" and "Save & continue" sit in the step's own form.
- **Extra files:** `utilities/organization-setup-draft.ts` (empty and
  sample drafts, error paths, the registration number example),
  `hooks/use-setup-step.ts` (step in the address) and
  `hooks/use-step-validation.ts` (errors beside fields, focus on the first).
- **Sample data:** `/onboarding/setup?sample=filled` opens the screens
  filled with the design's made-up "St. Samples" organisation.
- **Marketing design system in all three apps** (product owner, in chat,
  2026-12-19): Roboto replaces Young Serif and Inter, with bold headings;
  the palette, field, card and checkbox corners and shadows follow the
  marketing website's `DESIGN.md`. The shared tokens in
  `packages/ui/src/styles.css`, the Tailwind preset, the base controls, each
  app's layout and web app colours, and the design rules in `AGENTS.md`
  change together.
- **Finishing step 9** shows a notice that every step is complete and that
  nothing has been saved, since the screens are not connected.

## Proof

- Organisation app type check, lint and tests; then `pnpm test-all`.
- Each of the nine steps opened in the browser, empty and filled in, at
  desktop and phone widths, with no console errors; required-field errors
  shown and the first invalid field focused; both pop-ups opened and closed
  by keyboard.

## Concerns for the product owner

1. **Documents, verification and submit for review** are steps today but not
   among the nine. Do they move elsewhere, or go away now that Okrena Health
   staff register organisations?
2. **"Import from sheet"** (services and staff) needs a defined spreadsheet
   format. Until then the button is left out.
3. **The header's search box** has nothing to search during setup and is left
   out; "Contact support" links to the contact page.
4. **"Save & continue" greyed out until the form is valid** (Figma) hides why
   a person cannot continue. The screens keep it enabled and show what is
   missing instead, as the rest of the app does.
5. **Wording in Figma** that is corrected: "Add Address" on the partners tab
   becomes "Add partner"; the "Add custom role" pop-up's description, copied
   from the department pop-up, becomes "Name the role and choose what it can
   see and do"; and "Services & Price List", which repeats step 1's
   description in the progress list, gets "Services you offer and their
   prices".
