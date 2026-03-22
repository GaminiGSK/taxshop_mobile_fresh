const { google } = require('googleapis');
const path = require('path');

const PACKAGE_NAME = 'com.gksmart.taxshop.taxshop_mobile';
const KEY_FILE = path.join(__dirname, '../android/google-play-key.json');
const VERSION_CODE = 43;

const RELEASE_NOTES = [
    { language: 'en-US', text: 'Official Release of GK SMART & AI. New AI-powered tax lawyer chat, financial health tracking, and streamlined tax filing interface.' },
    { language: 'km-KH', text: 'ការចេញផ្សាយផ្លូវការរបស់ GK SMART & AI។ បន្ថែមមុខងារពិភាក្សាជាមួយមេធាវី AI សម្រាប់ច្បាប់ពន្ធដារ ការតាមដានសុខភាពហិរញ្ញវត្ថុ និងចំណុចប្រទាក់ថ្មីសម្រាប់ការដាក់លិខិតប្រកាសពន្ធ។' },
    { language: 'zh-CN', text: 'GK SMART & AI 官方发布。新增 AI 税务律师聊天功能、财务健康追踪以及优化的税务申报界面。' }
];

async function syncAllTracks() {
    console.log(`🚀 Synchronizing ALL tracks to Version ${VERSION_CODE}...`);
    try {
        const auth = new google.auth.GoogleAuth({
            keyFile: KEY_FILE,
            scopes: ['https://www.googleapis.com/auth/androidpublisher']
        });
        const publisher = google.androidpublisher({ version: 'v3', auth });

        const edit = await publisher.edits.insert({ packageName: PACKAGE_NAME });
        const editId = edit.data.id;
        console.log(`📝 Edit ID: ${editId}`);

        // Track list including beta (Open testing)
        const tracks = ['internal', 'alpha', 'beta', 'production'];

        for (const trackName of tracks) {
            console.log(`🛤 Updating ${trackName} track...`);
            await publisher.edits.tracks.update({
                editId,
                packageName: PACKAGE_NAME,
                track: trackName,
                requestBody: {
                    releases: [{
                        name: '1.0.4',
                        versionCodes: [VERSION_CODE.toString()],
                        status: 'draft',
                        releaseNotes: RELEASE_NOTES
                    }]
                }
            });
        }

        console.log('💾 Committing changes...');
        await publisher.edits.commit({ editId, packageName: PACKAGE_NAME });
        console.log('🎉 SUCCESS! All tracks (including Open testing) updated to v43.');

    } catch (error) {
        console.error('❌ Error details:', error.response?.data || error.message);
        process.exit(1);
    }
}

syncAllTracks();
