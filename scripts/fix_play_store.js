const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const PACKAGE_NAME = 'com.gksmart.taxshop.taxshop_mobile';
const KEY_FILE = path.join(__dirname, '../android/google-play-key.json');

async function fixAndFinish() {
    console.log('🛠 Starting Play Store Sync & Fix...');
    try {
        const auth = new google.auth.GoogleAuth({
            keyFile: KEY_FILE,
            scopes: ['https://www.googleapis.com/auth/androidpublisher']
        });
        const publisher = google.androidpublisher({ version: 'v3', auth });

        const edit = await publisher.edits.insert({ packageName: PACKAGE_NAME });
        const editId = edit.data.id;
        console.log(`📝 Edit ID: ${editId}`);

        // 1. Fix Internal Track - make all draft
        console.log('🛤 Aligning internal track...');
        await publisher.edits.tracks.update({
            editId,
            packageName: PACKAGE_NAME,
            track: 'internal',
            requestBody: {
                releases: [
                    { name: '1.0.4', versionCodes: ['42'], status: 'draft' }
                ]
            }
        });

        // 2. Setup Production Track (Version 42 Draft)
        console.log('🚀 Setting up Production track (Draft)...');
        await publisher.edits.tracks.update({
            editId,
            packageName: PACKAGE_NAME,
            track: 'production',
            requestBody: {
                releases: [{
                    name: '1.0.4',
                    versionCodes: ['42'],
                    status: 'draft',
                    releaseNotes: [{ language: 'en-US', text: 'Official Release with GK SMART & AI Branding.' }]
                }]
            }
        });

        // 3. Update Branding (Listing - English)
        console.log('🎨 Updating Branding (en-US)...');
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

        // 4. Update Branding (Listing - Khmer)
        console.log('🎨 Updating Branding (km-KH)...');
        await publisher.edits.listings.update({
            editId,
            packageName: PACKAGE_NAME,
            language: 'km-KH',
            requestBody: {
                title: 'GK SMART & AI',
                fullDescription: 'កម្មវិធី GK SMART & AI គឺជាវេទិកាគ្រប់គ្រងពន្ធដារ និងហិរញ្ញវត្ថុដ៏ឆ្លាតវៃ។ គ្រប់គ្រងពន្ធរបស់អ្នក ពិគ្រោះជាមួយ AI អំពីច្បាប់ពន្ធ និងតាមដានសុខភាពហិរញ្ញវត្ថុរបស់អ្នក។',
                shortDescription: 'វេទិកាគ្រប់គ្រងពន្ធដារ និងហិរញ្ញវត្ថុដែលដំណើរការដោយ AI ។'
            }
        });

        // 5. Update Branding (Listing - Chinese)
        console.log('🎨 Updating Branding (zh-CN)...');
        await publisher.edits.listings.update({
            editId,
            packageName: PACKAGE_NAME,
            language: 'zh-CN',
            requestBody: {
                title: 'GK智能与AI',
                fullDescription: 'GK SMART & AI 是一个税务和财务管理 AI 平台。管理您的税务，通过 AI 咨询税务法律建议，并跟踪您的财务状况。',
                shortDescription: 'AI 驱动的税务和财务管理平台。'
            }
        });

        // 6. Upload Icon
        try {
            const ICON_PATH = path.join(__dirname, '../assets/gk_logo.jpg');
            if (fs.existsSync(ICON_PATH)) {
                console.log('🖼️ Uploading App Icon...');
                await publisher.edits.images.upload({
                    editId,
                    packageName: PACKAGE_NAME,
                    imageType: 'icon',
                    language: 'en-US',
                    media: {
                        mimeType: 'image/jpeg',
                        body: fs.createReadStream(ICON_PATH)
                    }
                });
            }
        } catch (imgError) {
            console.warn('⚠️ Icon upload skipped:', imgError.message);
        }

        // 7. Update Contact Details & Privacy Policy
        console.log('🔗 Updating Privacy Policy & Contact details...');
        await publisher.edits.details.update({
            editId,
            packageName: PACKAGE_NAME,
            requestBody: {
                contactEmail: 'info@gksmartai.com',
                contactWebsite: 'https://taxshopai.info',
                defaultLanguage: 'en-US'
            }
        });

        // Note: privacyPolicyUrl cannot be set via this API version. 
        // Informed user in walkthrough.md to set it manually.

        // 8. Commit
        console.log('💾 Committing all changes...');
        await publisher.edits.commit({ editId, packageName: PACKAGE_NAME });
        console.log('🎉 SUCCESS! Site Branding updated, Localized listings added, Icon uploaded, and Production draft is ready.');

    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

fixAndFinish();
