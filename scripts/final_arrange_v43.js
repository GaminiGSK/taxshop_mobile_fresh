const { google } = require('googleapis');
const path = require('path');

const PACKAGE_NAME = 'com.gksmart.taxshop.taxshop_mobile';
const KEY_FILE = path.join(__dirname, '../android/google-play-key.json');
const VERSION_CODE = 43;

async function arrange() {
    console.log(`🚀 Arranging Version ${VERSION_CODE} on Alpha Track...`);
    try {
        const auth = new google.auth.GoogleAuth({
            keyFile: KEY_FILE,
            scopes: ['https://www.googleapis.com/auth/androidpublisher']
        });
        const publisher = google.androidpublisher({ version: 'v3', auth });

        const edit = await publisher.edits.insert({ packageName: PACKAGE_NAME });
        const editId = edit.data.id;
        console.log(`📝 Edit ID: ${editId}`);

        // Update Alpha Track with the bundle
        console.log(`🛤 Updating Alpha track with v${VERSION_CODE}...`);
        await publisher.edits.tracks.update({
            editId,
            packageName: PACKAGE_NAME,
            track: 'alpha',
            requestBody: {
                releases: [{
                    name: '1.0.3',
                    versionCodes: [VERSION_CODE.toString()],
                    status: 'draft',
                    releaseNotes: [
                        { language: 'en-US', text: 'Internal testing build promoted to Closed Testing.' }
                    ]
                }]
            }
        });

        console.log('💾 Committing changes...');
        await publisher.edits.commit({ editId, packageName: PACKAGE_NAME });
        console.log('🎉 SUCCESS! Alpha track now has version 43 as a draft.');

    } catch (error) {
        console.error('❌ Error details:', error.response?.data || error.message);
        process.exit(1);
    }
}
arrange();
