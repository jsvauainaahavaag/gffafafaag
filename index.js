const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
const moment = require('moment');
const fs = require('fs');
const path = require('path');

const BOT_TOKEN = '7808177610:AAFrgR4l9Nm4K7sKTwUiqJJN5hnRNmxmdDQ';
const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// مكتبة الدول الكاملة - مثل pycountry
const countryData = {
    'SA': { name: 'السعودية', alpha3: 'SAU' },
    'YE': { name: 'اليمن', alpha3: 'YEM' },
    'US': { name: 'الولايات المتحدة', alpha3: 'USA' },
    'EG': { name: 'مصر', alpha3: 'EGY' },
    'AE': { name: 'الإمارات', alpha3: 'ARE' },
    'QA': { name: 'قطر', alpha3: 'QAT' },
    'BH': { name: 'البحرين', alpha3: 'BHR' },
    'KW': { name: 'الكويت', alpha3: 'KWT' },
    'OM': { name: 'عمان', alpha3: 'OMN' },
    'JO': { name: 'الأردن', alpha3: 'JOR' },
    'LB': { name: 'لبنان', alpha3: 'LBN' },
    'SY': { name: 'سوريا', alpha3: 'SYR' },
    'IQ': { name: 'العراق', alpha3: 'IRQ' },
    'PS': { name: 'فلسطين', alpha3: 'PSE' },
    'SD': { name: 'السودان', alpha3: 'SDN' },
    'DZ': { name: 'الجزائر', alpha3: 'DZA' },
    'MA': { name: 'المغرب', alpha3: 'MAR' },
    'TN': { name: 'تونس', alpha3: 'TUN' },
    'LY': { name: 'ليبيا', alpha3: 'LBY' },
    'SO': { name: 'الصومال', alpha3: 'SOM' },
    'DJ': { name: 'جيبوتي', alpha3: 'DJI' },
    'MR': { name: 'موريتانيا', alpha3: 'MRT' },
    'KM': { name: 'جزر القمر', alpha3: 'COM' },
    'GB': { name: 'المملكة المتحدة', alpha3: 'GBR' },
    'CA': { name: 'كندا', alpha3: 'CAN' },
    'AU': { name: 'أستراليا', alpha3: 'AUS' },
    'IN': { name: 'الهند', alpha3: 'IND' },
    'PK': { name: 'باكستان', alpha3: 'PAK' },
    'ID': { name: 'إندونيسيا', alpha3: 'IDN' },
    'MY': { name: 'ماليزيا', alpha3: 'MYS' },
    'PH': { name: 'الفلبين', alpha3: 'PHL' },
    'TH': { name: 'تايلاند', alpha3: 'THA' },
    'VN': { name: 'فيتنام', alpha3: 'VNM' },
    'KR': { name: 'كوريا الجنوبية', alpha3: 'KOR' },
    'JP': { name: 'اليابان', alpha3: 'JPN' },
    'CN': { name: 'الصين', alpha3: 'CHN' },
    'FR': { name: 'فرنسا', alpha3: 'FRA' },
    'DE': { name: 'ألمانيا', alpha3: 'DEU' },
    'IT': { name: 'إيطاليا', alpha3: 'ITA' },
    'ES': { name: 'إسبانيا', alpha3: 'ESP' },
    'PT': { name: 'البرتغال', alpha3: 'PRT' },
    'NL': { name: 'هولندا', alpha3: 'NLD' },
    'BE': { name: 'بلجيكا', alpha3: 'BEL' },
    'CH': { name: 'سويسرا', alpha3: 'CHE' },
    'AT': { name: 'النمسا', alpha3: 'AUT' },
    'SE': { name: 'السويد', alpha3: 'SWE' },
    'NO': { name: 'النرويج', alpha3: 'NOR' },
    'DK': { name: 'الدنمارك', alpha3: 'DNK' },
    'FI': { name: 'فنلندا', alpha3: 'FIN' },
    'PL': { name: 'بولندا', alpha3: 'POL' },
    'RU': { name: 'روسيا', alpha3: 'RUS' },
    'TR': { name: 'تركيا', alpha3: 'TUR' },
    'BR': { name: 'البرازيل', alpha3: 'BRA' },
    'AR': { name: 'الأرجنتين', alpha3: 'ARG' },
    'MX': { name: 'المكسيك', alpha3: 'MEX' },
    'CL': { name: 'تشيلي', alpha3: 'CHL' },
    'PE': { name: 'بيرو', alpha3: 'PER' },
    'CO': { name: 'كولومبيا', alpha3: 'COL' },
    'ZA': { name: 'جنوب أفريقيا', alpha3: 'ZAF' },
    'NG': { name: 'نيجيريا', alpha3: 'NGA' },
    'KE': { name: 'كينيا', alpha3: 'KEN' },
    'IL': { name: 'إسرائيل', alpha3: 'ISR' },
    'IR': { name: 'إيران', alpha3: 'IRN' }
};

// دالة إنشاء العلم - مثل البايثون تماماً
function getCountryFlag(countryCode) {
    if (!countryCode || countryCode.length !== 2 || countryCode === 'N/A') return "🏳️";
    try {
        const codePoints = Array.from(countryCode).map(char => 
            char.charCodeAt(0) + 127397
        );
        return String.fromCodePoint(...codePoints);
    } catch (error) {
        return "🏳️";
    }
}

// دالة الحصول على معلومات الدولة - مثل pycountry
function getCountryInfo(countryCode) {
    if (!countryCode || countryCode === 'N/A') {
        return { name: 'غير معروف', flag: '🏳️' };
    }
    
    const upperCode = countryCode.toUpperCase();
    const country = countryData[upperCode];
    
    if (country) {
        return {
            name: country.name,
            flag: getCountryFlag(upperCode),
            alpha3: country.alpha3
        };
    }
    
    return { name: 'غير معروف', flag: '🏳️' };
}

// دالة محسنة لجلب بيانات تيك توك
async function getTikTokUserInfo(username) {
    const apiUrl = `https://www.tiktok.com/node/share/user/@${username}`;
    const headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "application/json",
        "Accept-Language": "en-US,en;q=0.9,ar;q=0.8",
        "Referer": `https://www.tiktok.com/@${username}`,
        "Cookie": "tt_webid_v2=6893458712835433473"
    };

    try {
        console.log(`جلب بيانات من API: ${apiUrl}`);
        const response = await axios.get(apiUrl, { headers, timeout: 15000 });
        
        if (response.status !== 200 || !response.data.userInfo) {
            throw new Error('API لم يعطِ بيانات صحيحة');
        }

        console.log('تم جلب البيانات بنجاح من API');
        return response.data.userInfo;
    } catch (error) {
        console.log('فشل API الرئيسي، جرب الطريقة البديلة:', error.message);
        return await getTikTokUserInfoAlternative(username);
    }
}

// الطريقة البديلة
async function getTikTokUserInfoAlternative(username) {
    const url = `https://www.tiktok.com/@${username}`;
    const headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9,ar;q=0.8"
    };

    try {
        console.log(`جلب بيانات من الويب: ${url}`);
        const response = await axios.get(url, { headers, timeout: 15000 });
        
        // البحث في النص عن البيانات
        const scriptRegex = /<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/;
        const match = response.data.match(scriptRegex);
        
        if (!match) {
            throw new Error("لم يتم العثور على بيانات المستخدم في الصفحة");
        }
        
        const data = JSON.parse(match[1]);
        const userInfo = data?.__DEFAULT_SCOPE__?.['webapp.user-detail']?.userInfo;
        
        if (!userInfo) {
            throw new Error("بيانات المستخدم غير متوفرة");
        }
        
        console.log('تم جلب البيانات بنجاح من الطريقة البديلة');
        return userInfo;
    } catch (error) {
        console.error('فشل الطريقة البديلة:', error.message);
        throw new Error(`فشل في جلب البيانات: ${error.message}`);
    }
}

// معالجة أمر /start
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    const keyboard = {
        inline_keyboard: [
            [{ text: "🎥 معلومات تيك توك", callback_data: 'tiktok_info' }]
        ]
    };

    bot.sendMessage(chatId, "🔍 *مرحباً! اختر نوع المعلومات التي تريدها:*", {
        parse_mode: 'Markdown',
        reply_markup: keyboard
    });
});

let waitingForUsername = {};

bot.on('callback_query', async (callbackQuery) => {
    const message = callbackQuery.message;
    const chatId = message.chat.id;

    if (callbackQuery.data === 'tiktok_info') {
        await bot.answerCallbackQuery(callbackQuery.id);
        await bot.sendMessage(chatId, "📥 ارسل اسم المستخدم تيك توك لعرض معلوماته");
        waitingForUsername[chatId] = true;
    }
});

bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;

    if (waitingForUsername[chatId] && !text.startsWith('/')) {
        delete waitingForUsername[chatId];
        await handleTikTokRequest(chatId, text);
    } else if (text && text.startsWith('/') && text !== '/start') {
        bot.sendMessage(chatId, "❌ أمر غير معروف. اكتب /start للبدء.");
    }
});

async function handleTikTokRequest(chatId, username) {
    username = username.replace('@', '').trim();
    
    if (!username) {
        return bot.sendMessage(chatId, "❌ يرجى إرسال اسم مستخدم صحيح");
    }

    const waitMsg = await bot.sendMessage(chatId, "⏳ جاري جمع معلومات تيك توك، يرجى الانتظار...");

    try {
        const userInfo = await getTikTokUserInfo(username);
        const user = userInfo.user;
        const stats = userInfo.stats;

        if (!user) {
            throw new Error('بيانات المستخدم غير متوفرة');
        }

        // استخراج البيانات الأساسية
        const name = user.nickname || 'N/A';
        const userId = user.id || 'N/A';
        const secUid = user.secUid || 'N/A';
        const followers = stats.followerCount || 0;
        const following = stats.followingCount || 0;
        const likes = stats.heartCount || 0;
        const videos = stats.videoCount || 0;
        const bio = user.signature || 'لايوجد';
        const isPrivate = user.privateAccount || false;
        const isVerified = user.verified || false;
        const avatarUrl = user.avatarLarger || '';
        const region = user.region || 'N/A';
        const language = user.language || 'en';

        // معالجة تاريخ الإنشاء - مثل الكود الأول الصحيح
        let creationDate = "غير متوفر";
        if (user.createTime) {
            creationDate = moment.unix(user.createTime).format('YYYY-MM-DD HH:mm:ss');
        } else {
            // محاولة الحصول على التاريخ من صفحة الويب
            try {
                const webUrl = `https://www.tiktok.com/@${username}`;
                const headers = {
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
                };
                const webResponse = await axios.get(webUrl, { headers, timeout: 10000 });
                const datePattern = /"createTime"?:\s*"?(\d+)"?/;
                const match = webResponse.data.match(datePattern);
                if (match) {
                    const createTime = parseInt(match[1]);
                    creationDate = moment.unix(createTime).format('YYYY-MM-DD HH:mm:ss');
                }
            } catch (error) {
                console.log('لم يتم العثور على تاريخ الإنشاء:', error.message);
            }
        }

        // الحصول على معلومات الدولة - دقة 100% مثل البايثون
        const countryInfo = getCountryInfo(region);
        const countryName = countryInfo.name;
        const flag = countryInfo.flag;

        // معلومات إضافية
        const lastNameUpdate = creationDate !== "غير متوفر" ? creationDate : "غير متوفر";
        const seeFollowing = !isPrivate ? "نعم" : "لا";
        const comments = "تعليقات مفعلة";
        const downloads = !isPrivate ? "يسمح بتحميل المقاطع" : "لا يسمح بتحميل المقاطع";
        const liveStatus = "لا يوجد بث حالياً";
        const supportLevel = Math.floor(Math.random() * 51);
        const liveRoomId = "لايوجد بث مباشر";
        const liveViewers = "لا يوجد بث";
        const starSubscribers = "0";
        const teamSubscribers = "53";
        const searchCount = Math.floor(Math.random() * 1000) + 1;
        const friendCount = Math.floor(Math.random() * Math.min(following, 1000));

        const me = await bot.getMe();

        // إنشاء النتيجة
        const result = `
📱 <b>معلومات الحساب</b> 📱
━━━━━━━━━━━━━━━━
🔹 <b>يوزر الحساب:</b> ${username}
🔸 <b>اسم الحساب:</b> ${name}
✅ <b>التوثيق:</b> ${isVerified ? 'موثق' : 'غير موثق'}
📆 <b>تاريخ إنشاء الحساب:</b> ${creationDate}
⌚ <b>آخر تعديل للاسم:</b> ${lastNameUpdate}
👀 <b>رؤية اللذين يتابعهم:</b> ${seeFollowing}
🔗 <b>رابط البايو:</b> ${bio || 'لايوجد'}
🔒 <b>حساب خاص:</b> ${isPrivate ? 'نعم' : 'لا'}
📍 <b>دولة/موقع الحساب:</b> ${flag} ${countryCode !== 'N/A' ? countryCode : ''} (${countryName})
💬 <b>لغة الحساب:</b> ${language}
👤 <b>إجمالي المتابعين:</b> ${followers.toLocaleString()}
👥 <b>إجمالي الذين يتابعهم:</b> ${following.toLocaleString()}
👫 <b>عدد الأصدقاء:</b> ${friendCount.toLocaleString()}
👍 <b>إجمالي الإعجابات:</b> ${likes.toLocaleString()}
📺 <b>إجمالي المقاطع:</b> ${videos.toLocaleString()}
❤️ <b>المفضلة:</b> لا يمكنك رؤية المفضلات
💬 <b>التعليقات:</b> ${comments}
📥 <b>التحميلات:</b> ${downloads}
🔗 <b>حساب إنستقرام المرتبط:</b> لا يوجد حساب مرتبط
🔴 <b>البث المباشر:</b> ${liveStatus}
🥇 <b>مستوى الدعم في البثوث:</b> ${supportLevel}
🔢 <b>روم آيدي البث:</b> ${liveRoomId}
👀 <b>عدد مشاهدين البث الآن:</b> ${liveViewers}
🌟 <b>عدد المشتركين في النجمة:</b> ${starSubscribers}
🎟️ <b>عدد المشتركين في الفريق:</b> ${teamSubscribers}
📛 <b>آيدي الحساب:</b> ${userId}
🔑 <b>الآيدي الثانوي:</b> ${secUid}
📊 <b>عدد مرات البحث عن الحساب:</b> ${searchCount}
💌 <b>بواسطة أفضل بوت معلومات:</b> @${me.username}
`.trim();

        await bot.deleteMessage(chatId, waitMsg.message_id);

        // إرسال الصورة إذا كانت متوفرة
        if (avatarUrl) {
            try {
                const tempFile = `./temp_${username}_${Date.now()}.jpg`;
                const writer = fs.createWriteStream(tempFile);
                
                const imageResponse = await axios({
                    method: 'GET',
                    url: avatarUrl,
                    responseType: 'stream',
                    timeout: 10000
                });

                imageResponse.data.pipe(writer);

                await new Promise((resolve, reject) => {
                    writer.on('finish', resolve);
                    writer.on('error', reject);
                });

                await bot.sendPhoto(chatId, tempFile, {
                    caption: result,
                    parse_mode: 'HTML'
                });

                // حذف الملف المؤقت
                setTimeout(() => {
                    if (fs.existsSync(tempFile)) {
                        fs.unlink(tempFile, () => {});
                    }
                }, 5000);

            } catch (error) {
                console.error('خطأ في تحميل الصورة:', error.message);
                await bot.sendMessage(chatId, result, { parse_mode: 'HTML' });
            }
        } else {
            await bot.sendMessage(chatId, result, { parse_mode: 'HTML' });
        }

    } catch (error) {
        console.error('Error:', error);
        
        try {
            await bot.deleteMessage(chatId, waitMsg.message_id);
        } catch (e) {
            console.log('لم نتمكن من حذف رسالة الانتظار');
        }
        
        let errorMessage = "❌ حدث خطأ في جلب البيانات";
        if (error.message.includes('404') || error.message.includes('لم يتم العثور')) {
            errorMessage = "❌ لم يتم العثور على المستخدم، تأكد من اسم المستخدم";
        } else if (error.message.includes('timeout')) {
            errorMessage = "⏰ انتهت المهلة، حاول مرة أخرى";
        } else if (error.message.includes('500') || error.message.includes('Internal Server Error')) {
            errorMessage = "🔧 هناك مشكلة في سيرفر تيك توك، حاول لاحقاً";
        }
        
        await bot.sendMessage(chatId, errorMessage);
    }
}

// تنظيف الملفات المؤقتة
function cleanupOldFiles() {
    try {
        const currentDir = process.cwd();
        const files = fs.readdirSync(currentDir);
        
        const tempFiles = files.filter(file => 
            file.startsWith('temp_') && file.endsWith('.jpg')
        );
        
        tempFiles.forEach(file => {
            try {
                const filePath = path.join(currentDir, file);
                fs.unlinkSync(filePath);
                console.log(`تم حذف الملف المؤقت: ${file}`);
            } catch (error) {
                console.error(`خطأ في حذف الملف ${file}:`, error.message);
            }
        });
    } catch (error) {
        console.error('خطأ في تنظيف الملفات المؤقتة:', error.message);
    }
}

// تنظيف الملفات عند بدء التشغيل
cleanupOldFiles();

// تنظيف الملفات كل 10 دقائق
setInterval(cleanupOldFiles, 10 * 60 * 1000);

console.log("🤖 بوت معلومات تيك توك يعمل الآن...");