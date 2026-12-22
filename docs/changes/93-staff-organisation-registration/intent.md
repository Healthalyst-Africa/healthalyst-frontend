# Okrena Health staff register organisations

Status: Accepted (product owner, in chat, 2026-12-19) · Issue: #93 · Author: i19n · Date: 2026-12-18

## Problem

In the originator's words: "the fact that this is a b2b application, we have
come to a conclusion that the register workflow should not be on the org
application, it should be in the super admin application and not as an
external register route. because this is a b2b okrena health should be the one
registering organisation intrested in us, to give them that premium feel. then
they can log in using the login route and finish their onboarding process."

Today any visitor can register an organisation themselves on the public home
page of the organisation hub. Product apps link to that page, and partner
invitation emails lead to a version of it. The person registering fills in the
organisation's details, chooses the administrator's password and accepts the
policies. Okrena Health only meets the organisation when its application
arrives for review.

"Remember registration is diff from onboarding, onboarding happens after
login." Registration creates the organisation and its first administrator.
Onboarding is what that administrator does after signing in: account
verification, supporting documents, then review and submission.

## Outcome

- Okrena Health staff register each organisation they are working with from
  inside the Super Admin dashboard, not on a public page. They record the
  organisation's details, the products it wants and who its first
  administrator is.
- The organisation's first administrator is invited by email. They set their
  own password and accept the policies themselves. Staff never choose or see
  that password.
- The administrator signs in through the normal sign-in page and completes
  onboarding as today. Okrena Health then reviews and approves or rejects the
  organisation as today.
- Nobody can register an organisation publicly. The organisation hub opens on
  sign-in.
- Someone who follows a partner invitation link learns that Okrena Health will
  set them up, and is pointed to the Okrena Health contact page. Once staff
  register them, the partnership request still connects when they are
  approved.

## Affected users and systems

- Users: Okrena Health staff (Super Admin), first administrators of new
  organisations, organisations invited by a partner, visitors arriving from
  product apps.
- Applications: Super Admin (gains registration), organisation hub (loses
  public registration, keeps sign-in, onboarding and invitation acceptance),
  HealthSchedule (its links to registration).
- Backend: Platform API. It has no way for staff to register an organisation
  today; its only registration is public, needs a robot check and takes the
  administrator's password. This must change before the work can ship, and the
  backend is owned by another team.

## Constraints

- Personal data is involved: the administrator's name, work email and mobile
  number, and the organisation's contact details and Corporate Affairs
  Commission number. Staff now enter these on the organisation's behalf, so
  the specification must consider a data protection impact assessment under
  the Nigeria Data Protection Act 2023 and how the administrator's agreement
  to the policies is recorded.
- No patient records or medical information are collected, as today.
- Onboarding (account verification, supporting documents, review and
  submission) and Okrena Health's review do not change.
- Only Okrena Health staff with the right role should be able to register an
  organisation, and the record should show who registered it.
- Depends on the Platform API change above.

## Open questions

- Which staff roles may register an organisation? (Product owner)
- What if the administrator's invitation expires or goes to the wrong
  address: can staff resend it or correct the email? (Product owner)
- Should staff registration still check the organisation's details the way the
  public form does, for example duplicate organisations or a Corporate Affairs
  Commission number? (Product owner, backend team)
- Is there a deadline, and when can the backend team take its part?
  (Product owner, backend team)
- Should the public pages, such as the marketing website's waitlist and
  contact forms, change their wording now that Okrena Health registers
  organisations? (Product owner)
