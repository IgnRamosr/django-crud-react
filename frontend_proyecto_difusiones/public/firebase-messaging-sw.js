importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js");
const firebaseConfig = {
  apiKey: "AIzaSyDSH6m8GYCpffrz5Fqor3AGSBFfS-KZOnM",
  authDomain: "tutorial-push-web-9aaeb.firebaseapp.com",
  projectId: "tutorial-push-web-9aaeb",
  storageBucket: "tutorial-push-web-9aaeb.firebasestorage.app",
  messagingSenderId: "873788556813",
  appId: "1:873788556813:web:f6f7f94c6df28012a23744",
  measurementId: "G-87L2Q8VDPX"
};




const app = firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging(app);

messaging.onBackgroundMessage(payload =>{
    console.log('Tienes un mensaje');
    const notificationTitle = payload.notification.title;
    const notificationOptions = {
        body: payload.notification.body,
        // icon:""
    }
    return self.registration.showNotification(
        notificationTitle,
        notificationOptions
    );
})