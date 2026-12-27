# Usage statistics

The Android app can send anonymous statistics to Firebase Analytics (Google). They answer: how many
players come back the next day, how far they get, and which videos they watch.

- **Off until configured.** Without `android/app/google-services.json` nothing is sent. The file
  comes from the Firebase console (Project settings > Your apps) for the package `com.gunmunch.game`.
  Use the one file that covers every game of the studio.
- **Consent.** Collection is off in the manifest. `measureWhere` turns it on only where Google's
  consent service says that no consent is required, so there are no statistics from the EEA, the UK
  or Switzerland. Offline on the first launch counts as off.
- **No advertising data.** The advertising ID, the Android ID, ad storage and ad personalisation
  are off for these statistics (`AndroidManifest.xml`). AdMob is separate and follows its own consent.
- **Never** put names, e-mails, player ids or typed text in an event.
- The debug app sends nothing.

| Event | When | Parameters |
| --- | --- | --- |
| `first_open`, `session_start`, `user_engagement` | by Firebase itself | gives day 1, 7 and 30 return |
| `level_end` | a run ended (level: the level reached in the run) | `mode`, `level`, `success` (1 or 0) |
| `rewarded_video` | a rewarded video ended | `placement`, `watched` (1 or 0) |

The code is in `src/platform/measure.ts`.

## Before the first version with statistics goes out

1. The studio privacy policy must describe Firebase Analytics.
2. Update the Data safety form in the Play Console, on top of the AdMob answers. Check them against
   https://firebase.google.com/docs/android/play-data-disclosure:

| Data type | Collected | Shared | Purposes |
| --- | --- | --- | --- |
| App activity > App interactions | Yes | No | Analytics |
| Device or other IDs (app instance ID) | Yes | No | Analytics |
| Location > Approximate location (from the IP address) | Yes | No | Analytics |
