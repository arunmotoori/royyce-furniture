import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, handleFirestoreError, OperationType, storage } from './firebase';

const mediaCache: Record<string, string> = {};

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

async function compressImageFile(
  file: File,
  maxWidth = 1400,
  quality = 0.82
): Promise<{ blob: Blob; dataUrl: string; mimeType: 'image/jpeg' | 'image/png' | 'image/webp' }> {
  const targetMime: 'image/jpeg' | 'image/png' | 'image/webp' =
    file.type === 'image/png' || file.type === 'image/webp' ? file.type : 'image/jpeg';

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        const exportMime = targetMime === 'image/png' && file.size > 400_000 ? 'image/jpeg' : targetMime;
        const dataUrl = canvas.toDataURL(exportMime, quality);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to encode compressed image.'));
              return;
            }
            resolve({
              blob,
              dataUrl,
              mimeType: exportMime,
            });
          },
          exportMime,
          quality
        );
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadShowroomImage(file: File, folder = 'general'): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Please upload a JPG, PNG, or WebP photograph.');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('Image file must be under 12 MB.');
  }
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Administrator authentication is required to upload photographs.');
  }

  const compressed = await compressImageFile(file, 1400, 0.82);

  // Attempt Firebase Cloud Storage upload first
  try {
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `royyce/${folder}/${Date.now()}_${cleanName}`;
    const storageRef = ref(storage, storagePath);
    await uploadBytes(storageRef, compressed.blob, { contentType: compressed.mimeType });
    const url = await getDownloadURL(storageRef);
    return url;
  } catch {
    // Fallback to compact Firestore mediaAssets when Cloud Storage rules/bucket are not provisioned
    let finalDataUrl = compressed.dataUrl;
    let finalMime = compressed.mimeType;

    if (finalDataUrl.length > 650_000) {
      const tighter = await compressImageFile(file, 1000, 0.72);
      finalDataUrl = tighter.dataUrl;
      finalMime = 'image/jpeg';
    }
    if (finalDataUrl.length > 680_000) {
      throw new Error('Image could not be compressed under upload limit. Please use a smaller image.');
    }

    const assetId = makeId('asset');
    const assetPath = 'mediaAssets';
    try {
      await setDoc(doc(db, assetPath, assetId), {
        fileName: file.name.slice(0, 175),
        mimeType: finalMime,
        dataUrl: finalDataUrl,
        uploadedBy: uid,
        createdAt: serverTimestamp(),
      });
      mediaCache[`media://${assetId}`] = finalDataUrl;
      return `media://${assetId}`;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${assetPath}/${assetId}`);
    }
  }
}

export async function resolveMediaUrl(url: string): Promise<string> {
  if (!url) return '';
  if (!url.startsWith('media://')) return url;
  if (mediaCache[url]) return mediaCache[url];

  const assetId = url.replace('media://', '').trim();
  if (!assetId) return '';

  try {
    const snap = await getDoc(doc(db, 'mediaAssets', assetId));
    if (snap.exists()) {
      const dataUrl = String(snap.data().dataUrl || '');
      if (dataUrl) {
        mediaCache[url] = dataUrl;
        return dataUrl;
      }
    }
  } catch (err) {
    console.error('Failed to resolve uploaded media asset:', err);
  }
  return '';
}
