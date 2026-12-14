'use strict';
/* Static mobile/tablet bottom bar for the generated pages (no JS). Same five tabs as opportunities/theme.js BBAR. */
const IC = {
  house: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  clip: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
  grad: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'
};
const TABS = [
  ['home', null, 'house', { ar: 'الرئيسية', en: 'Home', zh: '首页' }],
  ['learn', '/academy/', 'book', { ar: 'التعلّم', en: 'Learn', zh: '学习' }],
  ['tests', '/csca/#/mocks', 'clip', { ar: 'الاختبارات', en: 'Tests', zh: '测试' }],
  ['opps', '/opportunities/', 'grad', { ar: 'المنح', en: 'Scholarships', zh: '奖学金' }],
  ['me', '/opportunities/account.html', 'user', { ar: 'حسابي', en: 'Account', zh: '我的' }]
];
const NAV = { ar: 'تنقّل سريع', en: 'Quick navigation', zh: '快速导航' };
module.exports = function bbar(lg, active) {
  const home = lg === 'ar' ? '/' : '/' + lg + '/';
  return '<nav class="gbb" aria-label="' + NAV[lg] + '">' + TABS.map(([k, href, ic, t]) =>
    '<a href="' + (href || home) + '"' + (k === active ? ' aria-current="page"' : '') + '><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[ic] + '</svg>' + t[lg] + '</a>').join('') + '</nav>';
};
