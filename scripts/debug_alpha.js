const { google } = require('googleapis');
const path = require('path');

const PACKAGE_NAME = 'com.gksmart.taxshop.taxshop_mobile';
const KEY_FILE = path.join(__dirname, '../android/google-play-key.json');

async function debugAlpha() {
    try {
        const auth = new google.auth.GoogleAuth({
            keyFile: KEY_FILE,
            scopes: ['https://www.googleapis.com/auth/androidpublisher']
        });
        const publisher = google.androidpublisher({ version: 'v3', auth });

        const edit = await publisher.edits.insert({ packageName: PACKAGE_NAME });
        const editId = edit.data.id;
        console.log('Edit ID:', editId);

        console.log('--- Fetching Alpha Track ---');
        const track = await publisher.edits.tracks.get({
            editId,
            packageName: PACKAGE_NAME,
            track: 'alpha'
        });
        console.log(JSON.stringify(track.data, null, 2));

        console.log('--- Fetching Internal Track ---');
        const internal = await publisher.edits.tracks.get({
            editId,
            packageName: PACKAGE_NAME,
            track: 'internal'
        });
        console.log(JSON.stringify(internal.data, null, 2));

    } catch (error) {
        console.error('Error:', error.response?.data || error.message);
    }
}
debugAlpha();
