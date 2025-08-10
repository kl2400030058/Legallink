
'use client';

import { getStorage, ref, uploadBytesResumable, getDownloadURL, UploadTask, FirebaseStorage } from 'firebase/storage';
import { Auth } from 'firebase/auth';

export const uploadFiles = async (auth: Auth, storage: FirebaseStorage, files: File[], path: string = 'user-uploads'): Promise<string[]> => {
  const user = auth.currentUser;
  if (!user) {
      throw new Error('You must be logged in to upload files.');
  }

  const uploadPromises = files.map(async (file) => {
    const storageRef = ref(storage, `${path}/${user.uid}/${Date.now()}-${file.name}`);
    await uploadBytesResumable(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  });

  return Promise.all(uploadPromises);
};
