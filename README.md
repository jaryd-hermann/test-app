# Test App — Expo iOS boilerplate

Production-oriented Expo SDK 54 stack with **expo-router**, **NativeWind v4** (Tailwind **3.4.x**), **Supabase** email + password auth, **PostHog** analytics, **Zustand** (+ persisted onboarding), and **EAS** remote build numbers + **auto-increment** for production.

| Item | Value |
|------|--------|
| App name | Test App |
| Slug | `test-app` |
| iOS bundle ID | `com.testapp.mobile` |
| URL scheme | `testapp` |
| Package manager | **npm** (lockfile: `package-lock.json`) |
| Node | `>=20.19.4 <23` (`engines` in `package.json`) |

## Stack

- **Expo** ~54, **expo-router** ~6, **React** 19.1.x, **React Native** 0.81.x, **TypeScript** ~5.9 (strict), path alias `@/*` → repo root.
- **NativeWind** 4.2.x + **Tailwind** 3.4.x — `metro.config.js` uses `withNativeWind(getDefaultConfig(__dirname), { input: "./global.css" })`; `global.css` is imported once from `app/_layout.tsx`.
- **Babel**: `babel-preset-expo` with `{ jsxImportSource: "nativewind" }`, `nativewind/babel`, **`react-native-reanimated/plugin` last**.
- **Root**: `GestureHandlerRootView`, splash via `expo-splash-screen` (`preventAutoHideAsync` until fonts + auth hydration complete).
- **Auth**: `@supabase/supabase-js` + `react-native-url-polyfill/auto` (first line of `lib/supabase.ts` before `createClient`) + `AsyncStorage` for session.
- **Analytics**: `posthog-react-native` + `react-native-svg` (peer); `PostHogProvider` when `EXPO_PUBLIC_POSTHOG_API_KEY` is set.
- **State**: Zustand; session mirrored from Supabase; `onboardingComplete` persisted with `persist` + `AsyncStorage`.

## Route map

| Path | Role |
|------|------|
| `app/_layout.tsx` | Root stack, splash, auth listener, optional PostHog |
| `app/index.tsx` | Redirect: no session → `/splash`; session + no onboarding → `/onboarding`; else → `/home` |
| `app/splash.tsx` | Brand splash; CTA → `/sign-in` |
| `app/(auth)/sign-in.tsx` | Email + password: `signInWithPassword` / `signUp` |
| `app/(auth)/onboarding.tsx` | 2 steps; finish sets `onboardingComplete` → `/home` |
| `app/(tabs)/*` | Four tabs: **Home**, **Discover**, **Activity**, **Profile** |
| `app/settings/index.tsx` | Settings modal (`presentation: "modal"`) from root stack |

## Supabase (email + password)

1. Create a project at [Supabase](https://supabase.com).
2. **Authentication → Providers → Email**: enable Email and **email + password** (disable “magic link only” if you want password-only; confirm email is optional per your product).
3. **Authentication → URL configuration**: if you enable **email confirmations** for sign-up, add your app’s deep-link / site URLs so confirmation links work (see [Supabase Auth docs for Expo](https://supabase.com/docs/guides/auth/native-mobile-deep-linking?platform=react-native)).
4. Copy **Project URL** and **anon** key into env (never commit real values):

   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`

   Local: copy `.env.example` → `.env`. EAS: [Secrets](https://docs.expo.dev/build-reference/variables/) / profile `env` for each build profile.

5. **App behavior**: `app/(auth)/sign-in.tsx` uses **Log in** (`signInWithPassword`) and **Create account** (`signUp`). If Supabase returns no session after sign-up (confirm email on), the UI tells the user to check email, then they use **Sign in** after confirming.

**Profiles schema:** run `supabase/migrations/20260426120000_profiles.sql` in the Supabase **SQL Editor** (full file), or apply with the Supabase CLI. It adds `public.profiles`, RLS, an `auth.users` trigger to insert a row on sign-up, and backfills existing users.

## PostHog

1. Create a project on [PostHog](https://posthog.com) (US cloud host used in code: `https://us.i.posthog.com`; use `https://eu.i.posthog.com` for EU).
2. Set `EXPO_PUBLIC_POSTHOG_API_KEY` in `.env` / EAS env for profiles that should send events.
3. **Test event**: on first mount with a key configured, the app sends **`boilerplate_wiring_ping`** (see `PostHogBootstrap` in `app/_layout.tsx`). Confirm in **Activity → Live events**.

## RevenueCat (when you monetize)

Not installed in this repo by default. When you add paywalls:

- `npx expo install react-native-purchases` (and `react-native-purchases-ui` if you use RevenueCat UI).
- Use **public** iOS SDK keys only: `EXPO_PUBLIC_REVENUECAT_IOS_KEY` — test/sandbox keys for **development** / **preview** EAS profiles; App Store public SDK key for **production**.
- After Supabase login: `Purchases.logIn(user.id)`; on sign-out: `Purchases.logOut()`.

## EAS

1. `npm i -g eas-cli` or `npx eas-cli` (see `eas.json` `cli.version` floor).
2. `eas login`, then **`eas init`** in this repo (adds `extra.eas.projectId` to `app.config.ts` / managed config).
3. **Profiles** (`eas.json`):
   - **development**: `developmentClient: true`, iOS **simulator** for fast iteration.
   - **preview**: internal distribution.
   - **production**: **`autoIncrement`: true** with **`cli.appVersionSource`: `"remote"`** so iOS `buildNumber` / Android `versionCode` increment on each production build (no manual per-upload bumps). User-facing **`version`** in `app.config.ts` is bumped only when you start a new **marketing** release (e.g. 1.0.0 → 1.1.0).
4. Migrating an existing store app: run **`eas build:version:set`** once to seed remote counters ([App version management](https://docs.expo.dev/build-reference/app-versions/)).
5. **Submit**: configure `submit.production.ios` (`appleId`, `ascAppId` as needed), then:

   ```bash
   eas build -p ios --profile production --non-interactive
   eas submit -p ios --profile production --latest --non-interactive
   ```

   Replace placeholder `YOUR_APPLE_ID@example.com` / `YOUR_ASC_APP_ID` in `eas.json` before non-interactive submit. Credentials: **`eas credentials`**, not the repo.

## Secrets

Do **not** commit production **Supabase service role** keys, OAuth client secrets, **RevenueCat secret** API keys, or **PostHog** keys you treat as confidential. The Supabase **anon** key is public by design but still belongs in env / EAS, not in source.

## Scripts

```bash
npm start
npx expo-doctor
npx tsc --noEmit
```

## Verification (last run in this scaffold)

| Check | Result |
|--------|--------|
| `npx expo-doctor` | **17/17 passed** (after `npx expo install react-native-svg` for PostHog). |
| `npx expo export --platform ios` | **Succeeded** (Metro bundle for iOS). |
| `npx tsc --noEmit` | **Passed**. |
| Supabase sign-in | Requires your project + `.env`; configure redirect URLs as above. |
| PostHog live event | Set `EXPO_PUBLIC_POSTHOG_API_KEY`, open app → **`boilerplate_wiring_ping`**. |
| `eas build -p ios --profile development` | Run after `eas init` + credentials when you are ready. |

## Customizing identity

Replace in `app.config.ts` (and optionally this README): **name**, **slug**, **scheme**, **ios.bundleIdentifier**, **android.package**.

For a greenfield scaffold from the master prompt, substitute `{{APP_NAME}}`, `{{SLUG}}`, `{{BUNDLE_ID}}`, `{{SCHEME}}` consistently in `app.config.ts`, redirects, and Supabase allow lists.
