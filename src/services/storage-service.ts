'use client';

import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth } from '@/lib/firebase';

const storage = getStorage();

export const uploadFiles = async (files: File[]): Promise<string[]> => {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('You must be logged in to upload files.');
  }

  const uploadPromises = files.map(async (file) => {
    const storageRef = ref(storage, `user-uploads/${user.uid}/${Date.now()}-${file.name}`);
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  });

  return Promise.all(uploadPromises);
};
