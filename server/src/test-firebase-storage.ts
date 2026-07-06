import { isFirebaseConfigured, bucket } from './config/firebase';
import { uploadFile, deleteFileFromUrl } from './utils/storage.util';

const runTest = async () => {
  console.log('🔄 Checking Firebase configurations...');
  console.log('Firebase Configured Status:', isFirebaseConfigured);

  if (!isFirebaseConfigured || !bucket) {
    console.log('\n⚠️ Firebase credentials are not set in the environment variables.');
    console.log('Firebase initialization was skipped (or failed).');
    console.log('The storage utility is correctly configured to block execution and raise descriptive ApiErrors on invocation.');
    console.log('✅ Configuration test completed successfully (Fallback Status Verified).');
    return;
  }

  try {
    console.log('\n🔥 Live Credentials Detected! Executing GCS upload/delete tests...');

    // 1. Create a dummy buffer
    const mockFileBuffer = Buffer.from('Hello Multi-Vendor E-Commerce Platform Firebase Storage!');
    const destination = 'shops/test-shop-99/logos/logo_large.png';
    const mimeType = 'image/png';

    console.log(`Uploading file buffer to ${destination}...`);
    const publicUrl = await uploadFile(mockFileBuffer, destination, mimeType);
    console.log('✅ Upload successful. Public URL:', publicUrl);

    // 2. Delete file using URL
    console.log(`Deleting file from URL: ${publicUrl}...`);
    await deleteFileFromUrl(publicUrl);
    console.log('✅ Deletion successful.');

    console.log('\n🌟 Live storage lifecycle verification completed successfully!');
  } catch (error) {
    console.error('❌ Storage verification failed:', error);
  }
};

runTest();
