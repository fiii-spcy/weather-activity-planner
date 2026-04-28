# Weather Activity Planner (Expo + TypeScript)

A modern React Native mobile app that combines Firebase authentication, Firestore CRUD, and OpenWeather real-time weather data to help users plan daily activities.

## 1) Project Structure

```text
Weather Activity Planner/
├─ App.tsx
├─ app.json
├─ babel.config.js
├─ package.json
├─ tsconfig.json
└─ src/
   ├─ components/
   │  ├─ ActivityCard.tsx
   │  ├─ CustomInput.tsx
   │  ├─ LoadingOverlay.tsx
   │  ├─ PrimaryButton.tsx
   │  └─ WeatherCard.tsx
   ├─ config/
   │  ├─ env.ts
   │  └─ firebase.ts
   ├─ constants/
   │  └─ theme.ts
   ├─ context/
   │  └─ AuthContext.tsx
   ├─ navigation/
   │  └─ RootNavigator.tsx
   ├─ screens/
   │  ├─ ActivityFormScreen.tsx
   │  ├─ HomeScreen.tsx
   │  ├─ LoginScreen.tsx
   │  └─ RegisterScreen.tsx
   ├─ services/
   │  ├─ activityService.ts
   │  ├─ authService.ts
   │  └─ weatherService.ts
   └─ types/
      └─ index.ts
```

## 2) Firebase Setup

1. Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** -> **Email/Password**.
3. Create **Cloud Firestore** in production or test mode.
4. Add a Web App inside Firebase project settings and copy config values.
5. Open `src/config/env.ts` and replace:
   - `YOUR_FIREBASE_API_KEY`
   - `YOUR_FIREBASE_AUTH_DOMAIN`
   - `YOUR_FIREBASE_PROJECT_ID`
   - `YOUR_FIREBASE_STORAGE_BUCKET`
   - `YOUR_FIREBASE_MESSAGING_SENDER_ID`
   - `YOUR_FIREBASE_APP_ID`

### Firestore rule example

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /activities/{activityId} {
      allow read, create, update, delete: if request.auth != null
        && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null
        && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

## 3) OpenWeather API Setup

1. Create an account at [OpenWeather](https://openweathermap.org/api).
2. Generate an API key.
3. Set `OPEN_WEATHER_API_KEY` in `src/config/env.ts`.

The app fetches weather by activity city (`location`) or falls back to `Jakarta`.

## 4) Install and Run

```bash
npm install
npx expo start
```

Then press:
- `a` for Android emulator
- `i` for iOS simulator (macOS)
- Scan QR code with Expo Go

## 5) Features Implemented

- Firebase authentication: register, login, logout
- Firestore CRUD for activities:
  - `title`
  - `date`
  - `location`
  - `note`
- Home dashboard:
  - Weather card (temperature, condition, icon)
  - Rain warning message when condition includes rain
  - Activity list with modern cards
- Add/Edit activity form screen
- Loading indicators and error alerts
- Clean architecture:
  - `services` for API/data layer
  - `context` for auth state
  - reusable `components`
  - `navigation` layer

## 6) Screen Flow

1. `LoginScreen`
2. `RegisterScreen`
3. `HomeScreen`
   - weather + activities
4. `ActivityFormScreen`
   - add/edit activity

Navigation is conditionally rendered based on Firebase auth state in `RootNavigator`.
