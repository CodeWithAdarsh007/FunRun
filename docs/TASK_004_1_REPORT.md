# Task 004.1 authentication and foreground recording

The hosted profiles migration was applied and its columns and three policies were inspected by the project owner in the Dashboard. The configured publishable key returned HTTP 401 when the app probed profiles without a session, compared with HTTP 404 before migration. Auth settings and Mapbox Outdoors returned HTTP 200. An invalid credential probe returned HTTP 400. The local migration was reviewed against the reported columns and policies. No further schema changes are required. The public connection cannot inspect hosted PostgreSQL policy definitions or verify cross-account behavior without authenticated users.

Registration, OTP confirmation and resend, sign-in, sign-out, and profile editing use Supabase directly. The profile insert uses the authenticated user ID. The Supabase SDK persists sessions with AsyncStorage and manages token refresh. First profile save leads to optional location and notification prompts. Completion is remembered per user on the current device. This requests notification permission only. Delivery and push registration remain separate work.

The browser recorder now uses geolocation on HTTPS or localhost. Check GPS acquires a live browser position. Start Run enables a foreground watcher. Browser activity drafts and history use IndexedDB, separate from Supabase and native SQLite. Pause clears the watcher. Resume opens a new route segment. Browser screen-off controls are hidden. Explore and recording setup focus on a position when permission already exists. Browser throttling may interrupt a hidden or suspended tab.

## Actual verification

- Live service responses established connectivity and anonymous profile access denial. Hosted signup, email confirmation, and successful profile writes require a real inbox and an authenticated test by the owner.
- Chrome fetched live Mapbox tiles, centered on injected browser test coordinates, started a free run, consumed browser geolocation updates, paused and resumed, saved the result and reopened history after reload. [Browser summary](../artifacts/task-004-1/browser-summary-test-coordinates.png).
- A separate Chrome walkthrough used mocked Supabase responses to verify signup, OTP entry, correct profile owner ID on insert, skipping location and notifications, sign-out/sign-in, and a session surviving reload. No hosted account was created by that test.
- TypeScript, ESLint, 31 mobile and six API tests, and API compilation passed.

## How to rerun

```powershell
npm run web -w @funrun/mobile -- --localhost --port 8084
# In a second terminal:
node scripts/task004-connectivity.cjs
node scripts/task0041-web.cjs
node scripts/task0041-account-web.cjs
```

For the hosted account check, go to **You → Account access → Create an account**. Use an inbox you control, confirm the link or enter its OTP, save a display name, and confirm the corresponding row in **Table Editor → public.profiles**. Reload and reopen Account access, then sign out and sign in again. Use a second test user if you need to verify cross-account row isolation. Never copy a password or OTP into this repository or chat.

The Android build uses the installed Android SDK and Android Studio JDK. Expo prebuild completed with the notification plugin. A cached Gradle 9.3.1 attempt failed due to a toolchain API mismatch. This project pins Gradle 9.0.0. The live build logs are under artifacts/task-004-1. Physical Android verification needs an installed APK and device.


## Android build commands

From the mobile workspace, generate the native project and apply the scoped toolchain init script when assembling the APK. Use your actual SDK and JDK paths.

```powershell
Set-Location D:\FunRun\apps\mobile
$env:ANDROID_HOME = 'C:\Users\LENOVO\AppData\Local\Android\Sdk'
$env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'
npx expo prebuild --platform android --no-install
Set-Location android
.\gradlew.bat -I D:\FunRun\infrastructure\gradle-toolchain.init.gradle :app:assembleDebug
```

The init script upgrades only React Native's included Foojay resolver request from 0.5.0 to 1.0.0. Both Gradle attempts without the override reproduced the removed IBM_SEMERU field error. ADB found no attached device or running emulator.

To repeat the privileged schema inspection in the Supabase SQL Editor, use these read-only queries.

```sql
select column_name, data_type
from information_schema.columns
where table_schema = 'public' and table_name = 'profiles'
order by ordinal_position;

select c.relrowsecurity
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname = 'profiles';

select policyname, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public' and tablename = 'profiles'
order by policyname;
```

Expo Doctor passed 20/20, SDK dependency checks passed, and Android, iOS and web bundle exports completed with dotenv loading disabled.

## Final Android APK result

Gradle 9.0.0 completed assembleDebug successfully on 29 November 2026 using the existing Android Studio JDK, Build Tools, and the checksum-verified NDK and CMake installations. A temporary loopback cache fetched public Maven artifacts over HTTPS from the official Maven Central, Google and Mapbox repositories. Repository filters prevented JitPack and Mapbox from being queried for unrelated artifacts. The workaround was local to ignored build artifacts.

- Output: artifacts/task-004-1/FunRun-arm64-debug.apk
- Package: com.funrun.mobile, version 0.1.0, arm64-v8a
- SHA-256: A035A08A21E7AF49F5862D54E28DC090156F07EBEA55765D2BBFE9ABCE22E669
- apksigner verify passed. aapt confirmed ACCESS_FINE_LOCATION and POST_NOTIFICATIONS.
- No phone or emulator was attached for installation or runtime verification.

Install on a connected ARM64 Android phone with adb install -r artifacts/task-004-1/FunRun-arm64-debug.apk. Start Metro from apps/mobile with npx expo start --dev-client and open the installed development client. Verify native Mapbox tiles, actual location, permission prompts, and account sign-in on the phone.
