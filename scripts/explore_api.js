const { google } = require('googleapis');
const path = require('path');

const PACKAGE_NAME = 'com.gksmart.taxshop.taxshop_mobile';
const KEY_FILE = path.join(__dirname, '../android/google-play-key.json');

async function exploreAPI() {
    try {
        const auth = new google.auth.GoogleAuth({
            keyFile: KEY_FILE,
            scopes: ['https://www.googleapis.com/auth/androidpublisher']
        });
        const publisher = google.androidpublisher({ version: 'v3', auth });

        const edit = await publisher.edits.insert({ packageName: PACKAGE_NAME });
        const editId = edit.data.id;
        console.log('Edit ID:', editId);

        // Try to patch countries via tracks.patch
        try {
            console.log('\nFetching current production track...');
            const trackRes = await publisher.edits.tracks.get({
                editId,
                packageName: PACKAGE_NAME,
                track: 'production'
            });
            const currentTrack = trackRes.data;
            console.log('Current Releases:', currentTrack.releases ? currentTrack.releases.length : 0);

            if (currentTrack.releases && currentTrack.releases.length > 0) {
                console.log('Attempting to patch first release with country targeting...');
                const release = currentTrack.releases[0];
                release.countryTargeting = {
                    countries: ['KH', 'SG', 'US'],
                    includeRestOfWorld: false
                };

                const patchRes = await publisher.edits.tracks.patch({
                    editId,
                    packageName: PACKAGE_NAME,
                    track: 'production',
                    requestBody: {
                        releases: [release]
                    }
                });
                console.log('tracks.patch success:', JSON.stringify(patchRes.data, null, 2));
            } else {
                console.log('No releases found to patch country targeting.');
            }
        } catch (e) {
            console.log('tracks.patch failed:', e.message);
        }

    } catch (error) {
        console.error('Error:', error.message);
    }
}

exploreAPI();
