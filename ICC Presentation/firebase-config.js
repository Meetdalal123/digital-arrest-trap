/**
 * Firebase Realtime Database Configuration (Optional — for live class syncing)
 * ---------------------------------------------------------------------------
 * Leave the placeholder strings below as-is to run in offline localStorage mode.
 * To enable live 30+ student syncing to the Projector Leaderboard:
 *   1. Create a free Firebase project at https://console.firebase.google.com/
 *   2. Enable "Realtime Database" (start in test mode or add rules from README.md)
 *   3. Register a Web App and paste your firebaseConfig values below.
 */
window.APP_FIREBASE_CONFIG = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

/**
 * Room / Lecture Session ID.
 * Change this before a new class to start a fresh live leaderboard.
 */
window.APP_ROOM_ID = "icc-article21-session-1";

/**
 * Presenter View PIN (change this to your own secret code before presenting).
 */
window.APP_PRESENTER_PIN = "1930";
