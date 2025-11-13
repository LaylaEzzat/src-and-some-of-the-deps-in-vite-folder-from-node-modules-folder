// Firebase configuration with REAL credentials - FIXED for Google Sign-In
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut, 
  onAuthStateChanged, 
  User 
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBDj5llU-mgpTvJzCBjd6Uy65lIA02lWM8",
  authDomain: "cupid-inc.firebaseapp.com",
  projectId: "cupid-inc",
  storageBucket: "cupid-inc.firebasestorage.app",
  messagingSenderId: "550532601669",
  appId: "1:550532601669:web:a2d1cc583370386ff8102c"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Configure Google Provider with proper settings
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Auth helpers
export const signInWithGoogle = async () => {
  try {
    // Try popup first
    const result = await signInWithPopup(auth, googleProvider);
    return result;
  } catch (error: any) {
    // If popup blocked, try redirect
    if (error.code === 'auth/popup-blocked') {
      console.log('Popup blocked, using redirect...');
      await signInWithRedirect(auth, googleProvider);
    } else {
      throw error;
    }
  }
};

export const signUpWithEmail = (email: string, password: string) => 
  createUserWithEmailAndPassword(auth, email, password);

export const signInWithEmail = (email: string, password: string) => 
  signInWithEmailAndPassword(auth, email, password);

export const signOut = () => firebaseSignOut(auth);

export const onAuthChange = (callback: (user: User | null) => void) => 
  onAuthStateChanged(auth, callback);

// Handle redirect result on page load
export const handleRedirectResult = async () => {
  try {
    const result = await getRedirectResult(auth);
    return result;
  } catch (error) {
    console.error('Redirect result error:', error);
    throw error;
  }
};
