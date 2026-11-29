# Task 004 service integration

## Configuration and verified connectivity

The existing apps/mobile/.env was preserved. The app reads EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY and EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN. Git ignores the file and has no tracked entry for it. Only blank example entries are source controlled. The application accepts a Supabase publishable key and a Mapbox public token. The mobile application requires neither an administrator key nor a database password.

The live Supabase Auth settings request returned HTTP 200. A deliberate invalid password sign-in returned HTTP 400 and the browser displayed a sign-in failure. The anonymous profiles request returned HTTP 404, consistent with the migration not yet being applied. The live Mapbox Outdoors style request returned HTTP 200. Chrome loaded successful Mapbox tile requests and displayed the real map, attribution and a marker near Kurla using a browser-supplied test coordinate. The screenshot is artifacts/task-004/map-test-location.png. No credential values or private GPS data were printed.

## Required dashboard action

1. Open the **FunRun** project in the Supabase dashboard and choose **SQL Editor → New query**.
2. Open [202611270004_profiles.sql](../database/migrations/202611270004_profiles.sql) and paste the entire file, including BEGIN and COMMIT. Click **Run**.
3. Confirm that **Table Editor → public → profiles** shows the new table with row level security enabled. Authenticated users can read, create and edit only their own display name. Anonymous profile access is denied.
4. In **Authentication → Sign In / Providers → Email**, ensure email signup is enabled. If confirmation is enabled and you want the in-app code flow, go to **Authentication → Email Templates → Confirm signup** and include `{{ .Token }}` in the email body. For example, use `<p>Your FunRun confirmation code is {{ .Token }}.</p>`. The app also supports returning to Sign in after confirming via the default email link.
5. From **You → Account access → Create an account**, use an inbox you control. Confirm, sign in if needed, save a 2–40 character display name, then allow or skip location. Reopen Account access to confirm the saved name, sign out, and sign in again. For external-user delivery, verify the project's SMTP settings if your confirmation message is not received.

A publishable key cannot administer hosted migrations. No privileged credentials were added. Successful signup, email delivery, authenticated login, profile writes, and cross-user RLS enforcement in the hosted project still require verification after the migration.

## Maps and permissions

Native uses the existing RNMapbox development-build adapter. Web uses Mapbox GL JS v3 with Mapbox attribution, gesture controls, north reset, route rendering, and a location marker. The app uses a browser or native location already authorized by the runner when Explore opens. First-time permission is requested only after a location action in Explore or after accepting the profile onboarding explanation. Guest mode and private local activity recording remain available without an account.

Run the web preview from PowerShell:

```powershell
Set-Location D:\FunRun
npm run web -w @funrun/mobile -- --localhost --port 8084
```

In a second terminal run `node scripts/task004-connectivity.cjs` and `node scripts/task004-web.cjs` for sanitized status checks and the Chrome test. Geolocation on deployed web requires HTTPS and browser permission. If the token has URL restrictions, allow the actual preview or deployed origin.

For Android, connect an SDK-configured emulator or phone, run `npx expo run:android --device` from apps/mobile and open Explore in the installed development client. For iOS, compile and sign a development client using Xcode on macOS or a remote macOS build. Project credentials are configured, but this workspace has no configured Android SDK or attached device and cannot compile iOS locally. The native bundle and web screenshot do not demonstrate native rendering. Verify real native tiles, consent, automatic focus and read/save of a verified Supabase profile on the installed app.


## Repository checks

TypeScript, ESLint, 31 mobile tests, six API tests, API compilation, Expo dependency validation and Expo Doctor (20/20) passed. Android, iOS and web bundle exports passed with dotenv loading disabled. Native app binaries and native rendering remain unverified. The working tree includes the pre-existing root Supabase dependency change, which was preserved.
