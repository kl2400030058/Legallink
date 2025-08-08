
const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');
require('dotenv').config()

const serviceAccountPath = path.join(__dirname, '..', 'serviceAccountKey.json');

if (!fs.existsSync(serviceAccountPath)) {
    console.error(`
Error: Firebase service account key not found.
Please do the following:
1. Go to your Firebase project settings in the Firebase console.
2. Navigate to the "Service accounts" tab.
3. Click "Generate new private key" and save the downloaded JSON file.
4. Rename the downloaded file to 'serviceAccountKey.json'.
5. Place it in the root directory of your project.

Once you've done that, please also update the .env file with your project ID.
`);
    process.exit(1);
}

const serviceAccount = require(serviceAccountPath);

// Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const ipcFilePath = path.join(__dirname, '..', 'ipc.json');

const importIpcData = async () => {
  try {
    // Read the JSON file
    const ipcDataString = fs.readFileSync(ipcFilePath, 'utf8');
    const ipcData = JSON.parse(ipcDataString);

    if (!Array.isArray(ipcData)) {
      throw new Error('IPC data is not an array.');
    }

    const collectionRef = db.collection('ipc_sections');
    const batchSize = 500;
    let batch = db.batch();
    let writeCount = 0;

    console.log(`Starting import of ${ipcData.length} IPC sections...`);

    for (let i = 0; i < ipcData.length; i++) {
      const section = ipcData[i];
      // Use section number as document ID if it's unique, otherwise let Firestore auto-generate IDs
      const docRef = collectionRef.doc(String(section.section));
      batch.set(docRef, section);
      writeCount++;

      if (writeCount === batchSize || i === ipcData.length - 1) {
        console.log(`Committing batch of ${writeCount} documents...`);
        await batch.commit();
        console.log('Batch committed successfully.');
        // Start a new batch
        batch = db.batch();
        writeCount = 0;
      }
    }

    console.log('Successfully imported all IPC sections to Firestore.');
  } catch (error) {
    console.error('Error importing IPC data:', error);
    process.exit(1);
  }
};

importIpcData();
