const { google } = require('googleapis');
const path = require('path');

const PACKAGE_NAME = 'com.gksmart.taxshop.taxshop_mobile';
const KEY_FILE = path.join(__dirname, '../android/google-play-key.json');

async function updateDetails() {
    console.log('📝 Updating Play Store App Details...');
    try {
        const auth = new google.auth.GoogleAuth({
            keyFile: KEY_FILE,
            scopes: ['https://www.googleapis.com/auth/androidpublisher']
        });
        const publisher = google.androidpublisher({ version: 'v3', auth });

        const edit = await publisher.edits.insert({ packageName: PACKAGE_NAME });
        const editId = edit.data.id;

        // Update Contact Email and Default Language
        await publisher.edits.details.update({
            editId,
            packageName: PACKAGE_NAME,
            requestBody: {
                contactEmail: 'info@gksmartai.com',
                defaultLanguage: 'en-US'
            }
        });

        // Update Store Listing for en-US
        await publisher.edits.listings.update({
            editId,
            packageName: PACKAGE_NAME,
            language: 'en-US',
            requestBody: {
                title: 'GK SMART & AI',
                fullDescription: 'Tax Shop and Financial Management AI platform. Manage your taxes, chat with AI for tax law advice, and track your financial health with GK SMART & AI.',
                shortDescription: 'AI-powered Tax and Finance management platform.'
            }
        });

        await publisher.edits.commit({ editId, packageName: PACKAGE_NAME });
        console.log('✅ App Details Updated Successfully!');

    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

updateDetails();
