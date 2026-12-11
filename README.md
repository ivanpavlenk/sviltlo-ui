# Світло

Mobile app for electricity outage schedules in Odesa.

You sign in with Google, pick your queue, and see whether the power is on, how the rest of today looks, and what is coming over the next week. The app can warn you before the next cut.

<img src="assets/mark.png" width="96" alt="Світло">

## Why every screen asks for an account

`GET /schedules` does not require a token. The app still opens only after Google sign-in. The chosen queue, notification settings, and push device belong to an account, so there is no anonymous mode.

## Screens

- **Home.** Current status and today's timeline.
- **Schedule.** One day for the selected queue.
- **Notifications.** The next outages for that queue.
- **Settings.** Account, queue, and how early to send a warning.

## Stack

Expo SDK 58, React Native, Expo Router, TanStack Query, Zustand, Orval, Zod, and Vitest.

## Contract

The backend writes one OpenAPI document from the NestJS code. Orval turns that document into a typed axios client and Zod schemas. Every response is parsed before the screen sees it. A field the app does not use yet is accepted and dropped. A missing required field fails the request.

```mermaid
flowchart LR
  api[NestJS] --> spec[openapi.json]
  spec --> orval[Orval]
  orval --> client[client.ts]
  orval --> schemas[schemas.ts]
  client --> mutator[apiMutator]
  mutator --> http[axios]
  http --> check[readResponse]
```

Routes without a bearer requirement in the spec go through the public client: health, schedules, Google sign-in, refresh, and logout. Everything else sends the access token and refreshes it once if the server answers `401`.

After the API changes:

```bash
# in svitlo-odesa-api
npm run openapi:generate

# in this repo, with the API checkout next to it
npm run api:generate
```

Commit the regenerated files in `src/shared/api/contract/generated`. CI runs the same command and fails if those files no longer match the spec.

## Run

Use Node `24.14.0`.

```bash
npm ci
cp .env.example .env
npm start
```

`EXPO_PUBLIC_API_URL` defaults to `http://localhost:3000/api/v1`. The Android emulator and a phone on the same network need the hosts listed in `.env.example`.

`.npmrc` sets `legacy-peer-deps=true`. Expo's optional peer dependencies are installed the same way locally and in CI.

`npm ci` also runs `prepare`, which installs Husky. After that, Git runs two hooks on this repo.

**pre-commit** formats `src`, applies lint fixes, stages those updates, then runs the typecheck and the unit tests. If any step fails, the commit stops.

**commit-msg** checks the message with commitlint against [Conventional Commits](https://www.conventionalcommits.org/). A message needs a type, then a short description:

```text
feat: show the next outage on the home screen
fix: keep the session when refresh fails with a network error
```

`feat` and `fix` are the usual types. `ci`, `chore`, `docs`, `refactor`, and `test` are valid too.

## Checks

On every push and pull request, GitHub Actions:

1. installs from `package-lock.json`
2. regenerates the client from the API spec and checks the diff
3. checks formatting, lint, and types
4. runs the unit tests

A pull request in the API repo does two more things: it compares the new spec with the released one, and it regenerates this app from `main` against the spec in that pull request.
