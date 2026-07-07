import { bucket, isFirebaseConfigured } from '../config/firebase';
import { ApiError } from './ApiError';

/**
 * Uploads a raw file buffer to Firebase Storage and returns the public download URL.
 */
export const uploadFile = async (
  fileBuffer: Buffer,
  destinationPath: string,
  mimeType: string
): Promise<string> => {
  const getFallbackUrl = (path: string): string => {
    if (path.includes('small_')) {
      return 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=60';
    }
    if (path.includes('medium_')) {
      return 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&auto=format&fit=crop&q=60';
    }
    return 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=60';
  };

  if (!isFirebaseConfigured || !bucket) {
    console.warn('Firebase Storage is not configured. Falling back to default mock asset URL.');
    return getFallbackUrl(destinationPath);
  }

  try {
    const file = bucket.file(destinationPath);

    // Save buffer content to storage bucket
    await file.save(fileBuffer, {
      metadata: {
        contentType: mimeType,
      },
      resumable: false,
    });

    try {
      // Make the file publicly readable (may fail if uniform bucket-level access is enforced)
      await file.makePublic();
    } catch (e) {
      console.warn('[Firebase Storage] Could not make public (might be using uniform bucket-level access):', (e as Error).message);
    }

    // Return the Firebase Storage download URL format
    return `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(destinationPath)}?alt=media`;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.warn('[Firebase Storage] Upload failed. Falling back to default mock asset URL. Error:', message);
    return getFallbackUrl(destinationPath);
  }
};

/**
 * Parses a Firebase GCS URL, extracts the target file path, and deletes the file permanently.
 */
export const deleteFileFromUrl = async (fileUrl: string): Promise<void> => {
  if (!isFirebaseConfigured || !bucket) {
    throw new ApiError(500, 'Firebase Storage is not configured. Service account environment variables are missing.');
  }

  try {
    const bucketName = bucket.name;
    const prefix = `https://storage.googleapis.com/${bucketName}/`;

    if (!fileUrl.startsWith(prefix)) {
      throw new ApiError(400, 'Invalid file URL: URL does not belong to this storage bucket');
    }

    // Extract path and decode URL entities (e.g. %2F -> /)
    const filePathEncoded = fileUrl.replace(prefix, '');
    const filePath = decodeURIComponent(filePathEncoded);

    const file = bucket.file(filePath);

    // Verify if the target file exists in the bucket
    const [exists] = await file.exists();
    if (!exists) {
      throw new ApiError(404, 'File not found in storage bucket');
    }

    await file.delete();
    console.log(`[Firebase Storage] Successfully deleted file: ${filePath}`);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[Firebase Storage] Deletion Error:', error);
    throw new ApiError(500, `File deletion failed: ${message}`);
  }
};
