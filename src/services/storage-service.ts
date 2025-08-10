
'use client';

import { getStorage, ref, uploadBytesResumable, getDownloadURL, UploadTask } from 'firebase/storage';
import { auth } from '@/lib/firebase';

const storage = getStorage();

export const uploadFileWithProgress = (
  file: File, 
  path: string = 'user-uploads'
): Promise<{ downloadURL: string, task: UploadTask }> => {
  return new Promise((resolve, reject) => {
    const user = auth.currentUser;
    if (!user) {
      return reject(new Error('You must be logged in to upload files.'));
    }

    const storageRef = ref(storage, `${path}/${user.uid}/${Date.now()}-${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    // We resolve the promise immediately with the task, so the caller can attach listeners.
    // The download URL part of the promise will resolve upon completion.
    uploadTask.on('state_changed', 
      (snapshot) => {
        // Observer for state changes, like progress, pause, and resume.
        // This can be used in the UI to show upload progress.
      }, 
      (error) => {
        // Handle unsuccessful uploads
        reject(error);
      }, 
      async () => {
        // Handle successful uploads on complete
        try {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          resolve({ downloadURL, task: uploadTask });
        } catch (error) {
          reject(error);
        }
      }
    );
  });
};


export const uploadFiles = async (files: File[], path: string = 'user-uploads'): Promise<string[]> => {
  const uploadPromises = files.map(async (file) => {
    const { downloadURL } = await uploadFileWithProgress(file, path);
    return downloadURL;
  });

  return Promise.all(uploadPromises);
};
