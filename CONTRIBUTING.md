# Contributing to Okrena Health Frontend

This repository contains Okrena Health's frontend applications and neutral shared
UI foundations. Their primary backend is the NestJS Platform API in the separate
`healthalyst-backend` repository.

Read [AGENTS.md](./AGENTS.md) before changing code. It defines naming, shared
component ownership, security, accessibility, and validation rules.

## How we work

Work follows Okrena Health's AI-native delivery lifecycle
([engineering handbook](https://github.com/Healthalyst-Africa/.github/tree/main/engineering),
[ADR 001](docs/adrs/001-adopt-ai-native-delivery-lifecycle.md)):

1. **Plan.** Open an issue with the **Change request** form, then write
   `docs/changes/<issue-number>-<short-name>/intent.md`. The product owner
   accepts it.
2. **Design.** Write `spec.md` beside it. The lead developer accepts it.
3. **Build.** In plan mode, write `plan.md`, then build to it. Nothing is
   built without an accepted plan. Small fixes start here.
4. **Test.** Prove the change with the checks in [CLAUDE.md](CLAUDE.md) and,
   for screens, screenshots at desktop and mobile widths.
5. **Deploy.** Open a pull request into `dev` using the template. Claude
   reviews it against [REVIEW.md](REVIEW.md); a code owner approves. If `dev`
   moves on first, update the branch with the pull request's **Update
   branch** button, or by merging `origin/dev`, so its checks run again on the
   latest `dev`. `dev` reaches `main`, and production, through its own
   reviewed pull request.
6. **Maintain.** Production incidents get an `incident` issue and a review in
   [docs/incidents/](docs/incidents/), ending with what will catch the problem
   next time.

### Claude Code setup

The repository's `.claude/settings.json` registers the Okrena Health plugin,
which provides the lifecycle skills (`/ai-native-sdlc:write-intent`,
`write-spec`, `write-plan`, `verify-change`, `write-adr`, `open-pull-request`,
`prepare-release` and `review-incident`), a fresh-context `verifier`, a
`security-reviewer`, and hooks that keep secrets unread and stop pushes or
merges that skip review. Install it once per machine:

```sh
claude plugin marketplace add Healthalyst-Africa/claude-plugins
claude plugin install ai-native-sdlc@ai-native-plugins --scope project
```

Never put patient records, personal details or credentials in a prompt,
issue, change record or test fixture.

## Product scope

The first product spoke is `apps/health-schedule`, package
`@okrenahealth/health-schedule`. Shared registration, administrator sign-in and
application status live in `apps/organization`; HealthSchedule patient
workflows are outside this onboarding slice. Do not collect patient records or
clinical data in organisation registration.

The public Okrena Health marketing site is maintained in the separate
`marketing-module` repository. Do not add product onboarding routes to that site.

## Local setup

Requirements: Node.js 22.13 or newer and pnpm 10.27.0. From the repository root:

```sh
pnpm install --frozen-lockfile
cp -n apps/organization/.env.example apps/organization/.env.local
cp -n apps/health-schedule/.env.example apps/health-schedule/.env.local
cp -n apps/super-admin/.env.example apps/super-admin/.env.local
pnpm --filter @okrenahealth/organization --filter @okrenahealth/health-schedule --filter @okrenahealth/super-admin dev
```

The organisation hub runs on port 3005, HealthSchedule on 3006, and Super Admin
on 3007. Each app uses its own environment file. Local `/v1` calls can use a
Next.js transport rewrite to Render. Deployed, the hub
(`account.okrenahealth.com`) proxies `/v1`, and HealthSchedule and Super
Admin set their Platform API address to the hub, so all three share one session.
The backend owns the refresh cookie, and the shared browser transport keeps access
tokens in memory. Follow [authentication](docs/authentication.md) for setup.
Keep all credentials out of public environment variables and browser persistence.

## Repository structure

- `apps/organization`: shared registration, authentication and organisation hub:
  settings, team, partners and products.
- `apps/health-schedule`: product access, branch selection and schedule setup.
- `apps/super-admin`: Okrena Health staff sign-in, organisation review and lifecycle,
  staff management, the audit log and owner recovery.
- `packages/config`: shared public environment names and validation.
- `packages/platform-api`: shared NestJS Platform API client and auth/session services.
- `packages/ui`: shared shadcn primitives, compositions, neutral styles, and utilities.
- `packages/icons`: semantic icon exports.
- `packages/pwa`: service worker, caching rules, web app manifest and install hooks.
- `packages/eslint-config`: shared lint rules.
- `packages/typescript-config`: strict TypeScript presets.

Applications import reusable UI through `@okrenahealth/ui` exports. Do not import
source from another application or duplicate shared shadcn primitives.
Use [code organisation](docs/code-organization.md) for feature ownership,
configuration, contracts and dependency direction before adding folders.

## Product and interaction standards

- Treat pending, changes requested, approved, and rejected as distinct states.
- Show loading, success, validation, network failure, and recovery behavior.
- A frontend success state must follow a successful API response; do not simulate
  registration, authentication, approval, or staff invitations.
- Keep pending organisations restricted. The backend decides access and checks
  organisation membership and roles for every protected request.
- Keep application status details limited to the signed-in organisation
  administrator and authorised platform reviewers.
- Use persistent labels, accessible errors, keyboard operation, visible focus,
  and responsive layouts.
- Use only approved organisation and administrator fields. Do not invent KYB
  verification rules, regulatory claims, or review outcomes.

## Shared UI changes

Inspect the existing primitive and official shadcn documentation first. Keep all
shadcn primitives in `packages/ui` and compose them in
`packages/ui/src/components`. Keep the HealthSchedule app's `components.json` aligned with `packages/ui/components.json`, including the
Tailwind configuration and stylesheet paths.

## Commands

```sh
pnpm check-format
pnpm lint
pnpm check-types
pnpm test
pnpm test-scripts
pnpm build
pnpm test-all
```

Run the checks relevant to a change and report exactly what ran. `pnpm test-all`
includes the app tests and `pnpm test-scripts`, which tests the CI health,
delivery metrics and eval scripts, and checks the branch rules in
`.github/settings/` and the pre-push hook. `pnpm lint` also enforces the shared
component and icon import rules from `AGENTS.md`. Do not claim browser, API, or live service verification from a
successful build alone.

Do not commit, push, deploy, or publish without authorization. Keep local
environment files untracked and do not copy the backend into this repository.
