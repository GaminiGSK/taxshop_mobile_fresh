const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const PACKAGE_NAME = 'com.gksmart.taxshop.taxshop_mobile';
const KEY_FILE = path.join(__dirname, '../android/google-play-key.json');

async function fixAndFinish() {
    console.log('🛠 Starting Play Store Sync & Fix v43...');
    try {
        const auth = new google.auth.GoogleAuth({
            keyFile: KEY_FILE,
            scopes: ['https://www.googleapis.com/auth/androidpublisher']
        });
        const publisher = google.androidpublisher({ version: 'v3', auth });

        const edit = await publisher.edits.insert({ packageName: PACKAGE_NAME });
        const editId = edit.data.id;
        console.log(`📝 Edit ID: ${editId}`);

        // 1. Align Internal Track
        console.log('🛤 Aligning internal track...');
        await publisher.edits.tracks.update({
            editId,
            packageName: PACKAGE_NAME,
            track: 'internal',
            requestBody: {
                releases: [
                    { name: '1.0.4', versionCodes: ['43'], status: 'draft' }
                ]
            }
        });

        // 2. Align Alpha Track (Closed Testing)
        console.log('🛤 Aligning alpha track...');
        await publisher.edits.tracks.update({
            editId,
            packageName: PACKAGE_NAME,
            track: 'alpha',
            requestBody: {
                releases: [
                    { name: '1.0.4', versionCodes: ['43'], status: 'draft' }
                ]
            }
        });

        // 3. Align Production Track
        console.log('🚀 Setting up Production track (Draft)...');
        await publisher.edits.tracks.update({
            editId,
            packageName: PACKAGE_NAME,
            track: 'production',
            requestBody: {
                releases: [{
                    name: '1.0.4',
                    versionCodes: ['43'],
                    status: 'draft',
                    releaseNotes: [{ language: 'en-US', text: 'Update version to 1.0.4 (43)' }]
                }]
            }
        });

        // 4. Commit
        console.log('💾 Committing all changes...');
        await publisher.edits.commit({ editId, packageName: PACKAGE_NAME });
        console.log('🎉 SUCCESS! All tracks updated to version 43 as drafts.');

    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
        process.exit(1);
    }
}

fixAndFinish();
