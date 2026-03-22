const { google } = require('googleapis');
const path = require('path');

const PACKAGE_NAME = 'com.gksmart.taxshop.taxshop_mobile';
const KEY_FILE = path.join(__dirname, '../android/google-play-key.json');

async function listVersions() {
    try {
        const auth = new google.auth.GoogleAuth({
            keyFile: KEY_FILE,
            scopes: ['https://www.googleapis.com/auth/androidpublisher']
        });
        const publisher = google.androidpublisher({ version: 'v3', auth });

        const edit = await publisher.edits.insert({ packageName: PACKAGE_NAME });
        const editId = edit.data.id;

        console.log('--- App Details ---');
        const details = await publisher.edits.details.get({ editId, packageName: PACKAGE_NAME });
        console.log('--- Full App Details JSON ---');
        console.log(JSON.stringify(details.data, null, 2));

        const listings = await publisher.edits.listings.list({ editId, packageName: PACKAGE_NAME });
        console.log('Title (en-US):', listings.data.listings.find(l => l.language === 'en-US')?.title);

        const tracks = await publisher.edits.tracks.list({ editId, packageName: PACKAGE_NAME });

        console.log('--- Current Tracks and Versions ---');
        tracks.data.tracks.forEach(t => {
            console.log(`Track: ${t.track}`);
            t.releases?.forEach(r => {
                console.log(`  Release: ${r.name} (Status: ${r.status}) - VersionCodes: ${r.versionCodes}`);
            });
        });

        const bundles = await publisher.edits.bundles.list({ editId, packageName: PACKAGE_NAME });
        console.log('\n--- All Uploaded Bundles ---');
        bundles.data.bundles.forEach(b => {
            console.log(`VersionCode: ${b.versionCode}`);
        });

    } catch (error) {
        console.error('Error:', error.message);
    }
}

listVersions();
