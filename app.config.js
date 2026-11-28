/**
 * إعدادات Expo ديناميكية للنشر على GitHub Pages.
 * أثناء GitHub Actions يُستخرج اسم المستودع من GITHUB_REPOSITORY تلقائيًا،
 * فيُضاف المسار الصحيح للروابط دون تدخل يدوي.
 * للمستخدم الذي ينشر في مستودع <username>.github.io لا يُضاف أي مسار.
 */
const expo = require('./app.json').expo;

const repository = process.env.GITHUB_REPOSITORY || '';
const repoName = repository.split('/')[1] || '';
const isUserSite = repoName.endsWith('.github.io');
const detectedBase = repoName && !isUserSite ? `/${repoName}` : '';
const baseUrl = process.env.PAGES_BASE_URL || detectedBase;

module.exports = {
  ...expo,
  ...(baseUrl
    ? {
        experiments: {
          ...(expo.experiments || {}),
          baseUrl,
        },
      }
    : {}),
};
