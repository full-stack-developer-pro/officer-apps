// Give the service worker access to Firebase Messaging.
// Note that you can only use Firebase Messaging here. Other Firebase libraries
// are not available in the service worker.
importScripts(
  "https://www.gstatic.com/firebasejs/9.22.1/firebase-app-compat.js",
);
importScripts(
  "https://www.gstatic.com/firebasejs/9.22.1/firebase-messaging-compat.js",
);

// Initialize the Firebase app in the service worker by passing in
// your app's Firebase config object.
// https://firebase.google.com/docs/web/setup#config-object
firebase.initializeApp({
  apiKey: "AIzaSyAgUjE2hYVFW101xXxJHz8PYU4oGpIV1-A",
  authDomain: "security-base-group-4dbe8.firebaseapp.com",
  projectId: "security-base-group-4dbe8",
  storageBucket: "security-base-group-4dbe8.firebasestorage.app",
  messagingSenderId: "1092774881645",
  appId: "1:1092774881645:web:8a0532e59e7ebd77f79264",
  measurementId: "G-30QRFKP7SD",
});

// Retrieve an instance of Firebase Messaging so that it can handle background
// messages.
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log(
    "[firebase-messaging-sw.js] Received background message ",
    payload,
  );
  // Customize notification here
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: "/logo192.png",
    data: payload.data,
    // Add custom sound logic if possible,
    // but Note: most browsers ignore the 'sound' property in the options object.
    // However, some platforms might use it.
    sound: "/notification.mp3",
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
