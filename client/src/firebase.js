// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';

import { getAuth } from "firebase/auth"
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAmMvFBjTxrIdKUhovUzTufq5IkNbp3lI4",
  authDomain: "orivano-opt-test.firebaseapp.com",
  projectId: "orivano-opt-test",
  storageBucket: "orivano-opt-test.firebasestorage.app",
  messagingSenderId: "206074572936",
  appId: "1:206074572936:web:ce85db55cd61a3bbf7ef3d",
  measurementId: "G-EEVEMQ99KQ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const auth = getAuth(app);
auth.useDeviceLanguage();

const appCheck = initializeAppCheck(app, {
  provider: new ReCaptchaEnterpriseProvider('6LfLLVIrAAAAAFbbY8jxkRRxha5ITbj4HMBMCn-s'),
  isTokenAutoRefreshEnabled: true,
});


export {auth};