# FitTrack

FitTrack is a React Native and Expo activity tracker for walking, running, and cycling. It includes email authentication, a daily step goal, foreground GPS tracking and route maps, motion sensors, activity history, statistics, achievements, and local reminders.

## Run the app

```bash
npm install
npx expo start
```

Open the QR code in Expo Go on a physical device for GPS, maps, notifications, and sensor access. GPS tracking runs only while the app is in the foreground. Android Expo Go may not expose the pedometer; manual step, distance, and duration entry is available in that case.
The sensor screen keeps the latest 40 accelerometer and gyroscope samples in memory. Daily reminders are restored from the signed-in profile and canceled when signing out.

## GitHub Pages

The web app is exported as a single-page site and deployed from the `main` branch with GitHub Actions. The hosted demo uses local device/browser storage until Firebase settings are configured; it does not create Firestore data by itself.

## Firebase setup

1. Create a Firebase project and register a Web app.
2. Enable Email/Password in Authentication and create a Cloud Firestore database.
3. Copy `.env.example` to `.env` and fill in the Web app configuration values.
4. Publish the contents of `firestore.rules` in Firestore **Rules**.
5. Restart Expo after editing environment variables.

Without Firebase settings, the app clearly indicates **local demo mode**. Demo profile and activity data are stored on the device and are not synced to Firebase. Demo sign-in accepts an email and a password of at least six characters; password reset and cloud sync require Firebase configuration.
For GitHub Pages, add the same six `EXPO_PUBLIC_FIREBASE_*` values as repository Actions secrets. Then run the **Deploy Expo web app to GitHub Pages** workflow manually to rebuild the hosted app with Firebase enabled.

## Firestore data layout

```text
users/{uid}
users/{uid}/activities/{activityId}
users/{uid}/achievements/{badgeId}
```

Activity documents keep step and distance sources separate and store route segments only when GPS tracking was used. Achievement writes use transactions to avoid creating duplicate badges.

## Main project structure

```text
app/                 Expo Router screens
components/          Shared UI, goal indicator, and route map
config/firebase.js   Firebase configuration and auth persistence
constants/           Theme and achievement rules
context/             Authentication session
hooks/               Activity data and live workout tracking
services/            Firestore and local notification operations
utils/               Distance, duration, calorie, and date calculations
firestore.rules      User-scoped Firestore access rules
```
