const { google } = require('googleapis');
const path = require('path');

const PACKAGE_NAME = 'com.gksmart.taxshop.taxshop_mobile';
const KEY_FILE = path.join(__dirname, '../android/google-play-key.json');
const VERSION_CODE = 43;

async function promoteToClosed() {
    console.log(`🚀 Promoting Version ${VERSION_CODE} to Closed Testing (alpha)...`);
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

        // 2. Update alpha track (Closed Testing)
        console.log(`🛤 Patching Alpha track with version ${VERSION_CODE}...`);
        await publisher.edits.tracks.update({
            editId,
            packageName: PACKAGE_NAME,
            track: 'alpha',
            requestBody: {
                releases: [{
                    name: '1.0.3-closed',
                    versionCodes: [VERSION_CODE.toString()],
                    status: 'draft',
                    releaseNotes: [
                        { language: 'en-US', text: 'Internal testing build promoted to Closed Testing.' }
                    ]
                }]
            }
        });

        // 3. Commit
        console.log('💾 Committing promotion to Play Console...');
        await publisher.edits.commit({ editId, packageName: PACKAGE_NAME });
        console.log('🎉 SUCCESS! Closed Testing draft release created with v43.');

    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
        process.exit(1);
    }
}

promoteToClosed();
