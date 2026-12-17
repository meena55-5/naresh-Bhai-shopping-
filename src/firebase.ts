import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  RecaptchaVerifier,
  setPersistence,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  updateProfile,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

const firestoreDatabaseId =
  (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId ||
  'ai-studio-47bfc387-7ecb-4ae3-9fd2-5f1cd0a8666e';

function createFirestoreInstance(): Firestore {
  const settings =
    typeof window !== 'undefined'
      ? { experimentalForceLongPolling: true, useFetchStreams: false }
      : {};
  try {
    return initializeFirestore(app, settings, firestoreDatabaseId);
  } catch {
    return getFirestore(app, firestoreDatabaseId);
  }
}

export const db = createFirestoreInstance();
export const auth = getAuth(app);

if (typeof window !== 'undefined') {
  setPersistence(auth, browserLocalPersistence).catch((err) => {
    console.warn('Auth persistence setup warning:', err);
  });
}

export const SCOPES = [
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/drive.activity',
  'https://www.googleapis.com/auth/drive.activity.readonly',
  'https://www.googleapis.com/auth/drive.appdata',
  'https://www.googleapis.com/auth/drive.apps.readonly',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.install',
  'https://www.googleapis.com/auth/drive.meet.readonly',
  'https://www.googleapis.com/auth/drive.metadata',
  'https://www.googleapis.com/auth/drive.metadata.readonly',
  'https://www.googleapis.com/auth/drive.photos.readonly',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/drive.scripts',
] as const;

const googleProvider = new GoogleAuthProvider();
SCOPES.forEach((scope) => {
  googleProvider.addScope(scope);
});
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

// In-memory cache only (never persist OAuth access tokens in localStorage or sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: (user: User | null) => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.(user);
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.(null);
    }
  });
};

export async function googleSignIn(): Promise<{ user: User; accessToken: string }> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to obtain Google access token from sign-in.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export async function signInWithGoogle(): Promise<User | null> {
  try {
    const res = await googleSignIn();
    return res.user;
  } catch (error) {
    console.error('Google sign-in error:', error);
    return null;
  }
}

export function normalizeIndianMobile(raw: string): string {
  return raw.replace(/\D/g, '').slice(-10);
}

export function isValidIndianMobile(digits10: string): boolean {
  return /^[6-9]\d{9}$/.test(digits10);
}

export function formatPhoneAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code || '';
  const message = error instanceof Error ? error.message : String(error);

  if (code === 'auth/invalid-phone-number') {
    return 'Please enter a valid 10-digit Indian mobile number (+91).';
  }
  if (code === 'auth/invalid-verification-code') {
    return 'Invalid 6-digit OTP. Please check the code and try again.';
  }
  if (code === 'auth/code-expired') {
    return 'This OTP has expired. Please tap Resend OTP to get a new code.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many OTP attempts from this device. Please wait a few minutes and try again.';
  }
  if (code === 'auth/quota-exceeded') {
    return 'SMS OTP quota exceeded for this Firebase project. Use a Firebase test phone number or try again later.';
  }
  if (
    code === 'auth/operation-not-allowed' ||
    code === 'auth/configuration-not-found' ||
    code === 'auth/billing-not-enabled'
  ) {
    return 'Phone Authentication is not yet enabled in the Firebase Console. Enable "Phone" under Authentication > Sign-in method (or configure test phone numbers) in your Firebase project.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This app domain must be added under Firebase Console > Authentication > Settings > Authorized domains to send SMS OTP.';
  }
  if (code === 'auth/captcha-check-failed') {
    return 'Security verification check failed. Please retry sending the OTP.';
  }
  return message || 'Unable to process OTP authentication. Please try again.';
}

export async function sendIndianPhoneOtp(
  digits10: string,
  containerElement: HTMLElement
): Promise<{ confirmationResult: ConfirmationResult; verifier: RecaptchaVerifier }> {
  if (!isValidIndianMobile(digits10)) {
    throw new Error('Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
  }

  containerElement.innerHTML = '';
  const verifier = new RecaptchaVerifier(auth, containerElement, {
    size: 'invisible',
  });

  try {
    await verifier.render();
    const fullPhone = `+91${digits10}`;
    const confirmationResult = await signInWithPhoneNumber(auth, fullPhone, verifier);
    return { confirmationResult, verifier };
  } catch (error) {
    try {
      verifier.clear();
    } catch {
      // Ignore verifier cleanup failures
    }
    throw error;
  }
}

export async function verifyIndianPhoneOtp(
  confirmationResult: ConfirmationResult,
  otp6Digits: string,
  displayName?: string
): Promise<User> {
  const cleanOtp = otp6Digits.replace(/\D/g, '');
  if (!/^\d{6}$/.test(cleanOtp)) {
    throw new Error('Please enter the 6-digit OTP.');
  }
  const result = await confirmationResult.confirm(cleanOtp);
  const trimmedName = displayName?.trim();
  if (trimmedName && !result.user.displayName) {
    try {
      await updateProfile(result.user, { displayName: trimmedName });
    } catch {
      // Non-fatal profile name update failure
    }
  }
  return result.user;
}

export async function getAccessToken(): Promise<string | null> {
  return cachedAccessToken;
}

export function clearAccessToken(): void {
  cachedAccessToken = null;
}

export async function signOutUser(): Promise<void> {
  cachedAccessToken = null;
  await signOut(auth);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();
