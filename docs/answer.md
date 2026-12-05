# Data-tier test diagnosis and proposed changes

## Why the data-tier tests failed

The failures came from the Mongoose model definitions, not from the API or
React tiers. The `User`, `Team`, `Activity`, and `Workout` schemas declared
their fields with bare types such as `String`, `Number`, and `Date`. Mongoose
therefore treated those fields as optional, so validating an empty document did
not produce the required validation errors.

The four failing contract checks were:

- `User`: missing `name`, `email`, and `fitnessGoal`.
- `Team`: missing `name` and `mascot`.
- `Activity`: missing `type`, `user`, `team`, `minutes`, `points`, and
  `occurredAt`.
- `Workout`: missing `focus`, `minutes`, and `difficulty`.

The seed/idempotency test was already passing. The seed script uses upserts,
preserves unrelated records, and removes a moved demo user's membership from
the previous team, so it was not the cause of the data-tier failures.

The current data-tier suite passes: **5 tests passed** with
`npm run test:data --prefix octofit-tracker/backend`.

## Changes limited to models and seed data

### Mongoose models

Keep the existing field names and references, but define contract fields with
explicit validation:

- Mark required identity, relationship, descriptive, numeric, and date fields
  as `required`.
- Keep `Team.members` as an ObjectId reference array with a default empty
  array.
- Trim required strings so whitespace-only values do not become meaningful
  data.
- Require positive `minutes` values and non-negative `points`.
- Preserve the existing `User.team`, `Activity.user`, `Activity.team`, and
  `Team.members` references.

These changes make invalid model instances fail during Mongoose validation
without changing any API route, service, response envelope, or React behavior.

### Seed data

No functional seed rewrite is required for the current failures. Preserve the
existing data-tier behavior:

- Use `findOneAndUpdate` or `updateOne` with `upsert` for stable demo records.
- Never clear collections, so unrelated application data remains intact.
- When a seeded user changes teams, remove that user from the previous team's
  `members` array before adding the user to the new team.
- Keep seeded activities and workouts valid under the strengthened schemas.
- Run the seed twice and verify that document counts remain stable.

## Scope boundary

This diagnosis and proposal intentionally exclude Express routes/services,
frontend components, API contracts, and React tests. The appropriate
verification command is:

```bash
npm run test:data --prefix octofit-tracker/backend
```
