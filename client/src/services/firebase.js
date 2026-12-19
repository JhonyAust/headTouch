/** Loaded only when the sign-in window opens, because Firebase is large. */
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";

const app = initializeApp({
  apiKey: "AIzaSyBoIfeJBsgqGBMNZyG8KRX83wox-1fEq24",
  authDomain: "headtouch.firebaseapp.com",
  projectId: "headtouch",
  storageBucket: "headtouch.firebasestorage.app",
  messagingSenderId: "888587619480",
  appId: "1:888587619480:web:368b9e2ba309a13f9cd4ed",
});
const auth = getAuth(app);

/** Opens Google's window and returns a signed token that the server can verify. */
export async function getGoogleIdToken() {
  const { user } = await signInWithPopup(auth, new GoogleAuthProvider());
  const token = await user.getIdToken();
  signOut(auth).catch(() => {}); // our own session cookie takes over from here
  return token;
}
