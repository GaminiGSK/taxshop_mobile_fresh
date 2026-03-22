const { google } = require('googleapis');
const path = require('path');

const PACKAGE_NAME = 'com.gksmart.taxshop.taxshop_mobile';
const KEY_FILE = path.join(__dirname, '../android/google-play-key.json');
const VERSION_CODE = 42;

async function promote() {
    console.log('🚀 Promoting Version 42 to Production...');
    try {
        const auth = new google.auth.GoogleAuth({
            keyFile: KEY_FILE,
            scopes: ['https://www.googleapis.com/auth/androidpublisher']
        });
        const publisher = google.androidpublisher({ version: 'v3', auth });

        // 1. Create a new edit
        const edit = await publisher.edits.insert({ packageName: PACKAGE_NAME });
        const editId = edit.data.id;
        console.log(`📝 Created edit: ${editId}`);

        // 2. Update Production track
        console.log(`🛤 Patching Production track with version ${VERSION_CODE}...`);
        await publisher.edits.tracks.patch({
            editId,
            packageName: PACKAGE_NAME,
            track: 'production',
            requestBody: {
                releases: [{
                    name: '1.0.4',
                    versionCodes: [VERSION_CODE],
                    status: 'draft',
                    releaseNotes: [
                        { language: 'en-US', text: 'Official Release with GK SMART & AI Branding.' }
                    ]
                }]
            }
        });

        // 3. Commit
        console.log('💾 Committing promotion to Play Console...');
        await publisher.edits.commit({ editId, packageName: PACKAGE_NAME });
        console.log('🎉 SUCCESS! Production draft release created.');

    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
        process.exit(1);
    }
}

promote();
