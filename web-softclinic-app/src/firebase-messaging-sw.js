// Firebase push requires internet by design. When gstatic is unreachable
// (LAN-only installs), swallow the error so the service worker still installs
// and the app keeps working without push.
var __firebaseLoaded = false;
try {
  importScripts('https://www.gstatic.com/firebasejs/8.0.0/firebase-app.js');
  importScripts('https://www.gstatic.com/firebasejs/8.0.0/firebase-messaging.js');
  __firebaseLoaded = typeof firebase !== 'undefined';
} catch (e) {
  console.warn('[firebase-messaging-sw] Firebase CDN unreachable; push disabled', e);
}


/*firebase.initializeApp({
  'messagingSenderId': '329787993405',
  'apiKey': "AIzaSyDGvjrTV0KJjn6XkGNmayXOho3735BvG-E",
  'authDomain': "genx-1b0a0.firebaseapp.com",
  'projectId': "genx-1b0a0",
  'storageBucket': "genx-1b0a0.appspot.com",
  'appId': "1:329787993405:web:b4ada2a565f8552284a954",
  'measurementId': "G-1VZ26QNB14"
});*/

if (__firebaseLoaded) {
  firebase.initializeApp({
    'messagingSenderId': '544366568049',
    'apiKey': "AIzaSyDyJfBch9CWoNTcqM2R509xDPKqmbE6Bkg",
    'authDomain': "softclinic-genx.firebaseapp.com",
    'projectId': "softclinic-genx",
    'storageBucket': "softclinic-genx.appspot.com",
    'appId': "1:544366568049:web:7d0c1a46b27c31f7aa31d0",
    'measurementId': "G-PF6BPC6NZ7"
  });

  var messaging = firebase.messaging();
  messaging.onBackgroundMessage(function (payload) {
    console.log('[firebase-messaging-sw.js] Received background message ', payload);
  });
}
