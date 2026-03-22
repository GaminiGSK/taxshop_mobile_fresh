const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const PACKAGE_NAME = 'com.gksmart.taxshop.taxshop_mobile';
const KEY_FILE = path.join(__dirname, '../android/google-play-key.json');
const AAB_FILE = 'c:\\30+\\TOI\\taxshop_mobile\\build\\app\\outputs\\bundle\\release\\app-release.aab';
const TRACK = 'internal';

async function publish() {
    console.log('🚀 Starting Play Store Upload for TOI Mobile v43...');
    try {
        const auth = new google.auth.GoogleAuth({
            keyFile: KEY_FILE,
            scopes: ['https://www.googleapis.com/auth/androidpublisher']
        });
        const publisher = google.androidpublisher({ version: 'v3', auth });
        console.log('🔑 Authenticated.');

        const edit = await publisher.edits.insert({ packageName: PACKAGE_NAME });
        const editId = edit.data.id;
        console.log(`📝 Edit ID: ${editId}`);

        console.log(`📦 Uploading AAB: ${AAB_FILE}...`);
        const stats = fs.statSync(AAB_FILE);
        console.log(`   Size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);

        const res = await publisher.edits.bundles.upload({
            editId,
            packageName: PACKAGE_NAME,
            media: {
                mimeType: 'application/octet-stream',
                body: fs.createReadStream(AAB_FILE)
            }
        });

        const versionCode = res.data.versionCode;
        console.log(`✅ Uploaded. Version Code: ${versionCode}`);

        console.log(`🛤 Assigning to track: ${TRACK}...`);
        await publisher.edits.tracks.update({
            editId,
            packageName: PACKAGE_NAME,
            track: TRACK,
            requestBody: {
                releases: [{
                    versionCodes: [versionCode.toString()],
                    status: 'draft'
                }]
            }
        });

        console.log('💾 Committing changes...');
        await publisher.edits.commit({ editId, packageName: PACKAGE_NAME });
        console.log('🎉 SUCCESS! Your build v43 is now live on the Internal track.');
    } catch (error) {
        console.error('❌ ERROR:', error.response?.data || error.message);
        process.exit(1);
    }
}
publish();
