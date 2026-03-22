const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const PACKAGE_NAME = 'com.gksmart.taxshop.taxshop_mobile';
const KEY_FILE = path.join(__dirname, '../android/google-play-key.json');
const AAB_FILE = path.join(__dirname, '../build/app/outputs/bundle/release/app-release.aab');
const TRACK = 'internal';

async function publish() {
    console.log('🚀 Starting Play Store Upload Bridge...');

    try {
        const auth = new google.auth.GoogleAuth({
            keyFile: KEY_FILE,
            scopes: ['https://www.googleapis.com/auth/androidpublisher']
        });

        const publisher = google.androidpublisher({
            version: 'v3',
            auth
        });

        console.log('🔑 Authenticated with Service Account.');

        // 1. Create a new edit
        const edit = await publisher.edits.insert({
            packageName: PACKAGE_NAME
        });
        const editId = edit.data.id;
        console.log(`📝 Created new edit: ${editId}`);

        // 2. Upload the AAB
        console.log(`📦 Uploading AAB: ${path.basename(AAB_FILE)}...`);
        const size = fs.statSync(AAB_FILE).size;
        console.log(`   Size: ${(size / 1024 / 1024).toFixed(2)} MB`);

        const res = await publisher.edits.bundles.upload({
            editId,
            packageName: PACKAGE_NAME,
            media: {
                mimeType: 'application/octet-stream',
                body: fs.createReadStream(AAB_FILE)
            }
        });

        const versionCode = res.data.versionCode;
        console.log(`✅ AAB Uploaded successfully. Version Code: ${versionCode}`);

        // 3. Assign to track
        console.log(`🛤 Assigning version ${versionCode} to track: ${TRACK}...`);
        await publisher.edits.tracks.update({
            editId,
            packageName: PACKAGE_NAME,
            track: TRACK,
            requestBody: {
                releases: [{
                    versionCodes: [versionCode],
                    status: 'draft'
                }]
            }
        });

        // 4. Commit changes
        console.log('💾 Committing changes to Play Console...');
        await publisher.edits.commit({
            editId,
            packageName: PACKAGE_NAME
        });

        console.log('🎉 SUCCESS! Your build is now live on the Internal Testing track.');

    } catch (error) {
        console.error('❌ ERROR during upload:');
        if (error.response && error.response.data) {
            console.error(JSON.stringify(error.response.data, null, 2));
        } else {
            console.error(error.message);
        }
        process.exit(1);
    }
}

publish();
