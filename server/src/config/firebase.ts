import { initializeApp, cert } from 'firebase-admin/app';
import { getStorage } from 'firebase-admin/storage';
import { env } from './env';
import type { Bucket } from '@google-cloud/storage';

let bucket: Bucket | null = null;
let isFirebaseConfigured = false;

const initFirebase = () => {
  if (
    env.FIREBASE_PROJECT_ID &&
    env.FIREBASE_CLIENT_EMAIL &&
    env.FIREBASE_PRIVATE_KEY &&
    env.FIREBASE_STORAGE_BUCKET
  ) {
    try {
      // Process escaped private key newlines
      const privateKey = env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n');

      initializeApp({
        credential: cert({
          projectId: env.FIREBASE_PROJECT_ID,
          clientEmail: env.FIREBASE_CLIENT_EMAIL,
          privateKey: privateKey,
        }),
        storageBucket: env.FIREBASE_STORAGE_BUCKET,
      });

      bucket = getStorage().bucket();
      isFirebaseConfigured = true;
      console.log('🔥 Firebase Admin SDK initialized successfully.');
    } catch (error) {
      console.error('❌ Error initializing Firebase Admin SDK:', error);
    }
  } else {
    console.warn('⚠️ Firebase Admin SDK environment variables are missing. Storage utility will run in fallback/mock mode.');
  }
};

initFirebase();

export { bucket, isFirebaseConfigured };
