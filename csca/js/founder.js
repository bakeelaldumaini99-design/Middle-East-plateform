/* The academy's identity and its founder's official name — the ONE place they are written.
   Every page, report, certificate, printed sheet and build tool reads from here:
     app        csca/js/*.js            window.MEEP_FOUNDER
     builds     tools/csca, tools/seo   require('../../csca/js/founder.js')
   The names are official and exact. Never shorten, re-spell or translate them.
   There is no approved Chinese name yet: Chinese text uses the English one. */
(function (g) {
  'use strict';
  const F = {
    ar: 'بكيل شاجع شاجع الدميني',
    en: 'BAKEEL SHAJEA SHAJEA ALDUMAINI',
    short: { ar: 'بكيل', en: 'Bakeel', zh: 'Bakeel' },
    family: { ar: 'الدميني', en: 'Aldumaini', zh: 'Aldumaini' },
    zhName: '', // an official Chinese name goes here once the founder approves one
    mono: 'BA',
    page: { ar: '/founder/', en: '/founder/en/', zh: '/founder/zh/' },
    profile: '/opportunities/founder',
    academy: { ar: 'أكاديمية الشرق الأوسط لاختبار CSCA', en: 'MIDDLE EAST CSCA ACADEMY', zh: '中东 CSCA 学院' },
    motto: { ar: 'لا تحفظ السؤال، أتقن الفكرة.', en: 'Master the Concept. Solve Any Variation.', zh: '不背题，掌握考点。' },
    title: { ar: 'مؤسس منصة الشرق الأوسط', en: 'Founder of the Middle East Platform', zh: '中东教育平台创始人' }
  };
  const p = (o, lg) => o[lg] || o.en;
  F.name = lg => lg === 'ar' ? F.ar : (lg === 'zh' && F.zhName) || F.en;
  /* the approved ways to mention the founder; each place uses the one that suits it */
  F.say = (kind, lg) => {
    const n = F.name(lg);
    return p({
      founded: { ar: 'تأسيس ' + n, en: 'Founded by ' + n, zh: '创始人 ' + n },
      founder: { ar: 'مؤسس أكاديمية الشرق الأوسط ' + n, en: 'Founder: ' + n, zh: '创始人 ' + n },
      initiative: { ar: 'مبادرة تعليمية من ' + n, en: 'An Educational Initiative by ' + n, zh: n + ' 发起的教育项目' },
      copy: { ar: '© أكاديمية الشرق الأوسط لاختبار CSCA', en: '© Middle East CSCA Academy', zh: '© 中东 CSCA 学院' }
    }[kind] || {}, lg);
  };
  /* sections that carry the founder's name */
  F.sections = {
    weekly: { ar: 'تحدي بكيل الأسبوعي', en: 'Bakeel’s Weekly Challenge', zh: 'Bakeel 每周挑战' },
    series: { ar: 'سلسلة الدميني التعليمية', en: 'Aldumaini Academic Series', zh: 'Aldumaini 学术系列' },
    lab: { ar: 'مختبر بكيل العلمي', en: 'Bakeel Science Lab', zh: 'Bakeel 科学实验室' },
    guide: { ar: 'دليل بكيل للمراجعة', en: 'Bakeel’s Revision Guide', zh: 'Bakeel 复习指南' },
    excel: { ar: 'تحدي الدميني للتفوق', en: 'Aldumaini Excellence Challenge', zh: 'Aldumaini 卓越挑战' },
    picks: { ar: 'اختيارات المؤسس', en: 'Founder’s Picks', zh: '创始人精选' },
    message: { ar: 'رسالة المؤسس', en: 'Founder’s Message', zh: '创始人寄语' },
    award: { ar: 'جائزة الدميني للتفوق الأكاديمي', en: 'Aldumaini Academic Excellence Award', zh: 'Aldumaini 学术卓越奖' },
    studio: { ar: 'استوديو بكيل لتوليد الأسئلة', en: 'Bakeel Question Studio', zh: 'Bakeel 题目工作室' },
    board: { ar: 'سبورة بكيل الذكية', en: 'Bakeel Smart Board', zh: 'Bakeel 智能白板' },
    final: { ar: 'سلسلة الدميني للمراجعة النهائية', en: 'Aldumaini Final Revision Series', zh: 'Aldumaini 考前冲刺系列' }
  };
  F.sec = (k, lg) => p(F.sections[k] || {}, lg);
  /* fictional places used only in practice stories */
  F.places = { school: { ar: 'أكاديمية بكيل', en: 'Bakeel Academy', zh: 'Bakeel 学院' }, center: { ar: 'مركز الدميني للتعلّم', en: 'Aldumaini Learning Center', zh: 'Aldumaini 学习中心' }, lab: { ar: 'مختبر بكيل', en: 'Bakeel Science Lab', zh: 'Bakeel 实验室' } };
  F.storyNote = { ar: 'الأسماء في الأمثلة قصص تعليمية من تأليف الأكاديمية وليست وقائع حقيقية.', en: 'Names in the examples are fictional teaching stories written by the academy, not real events.', zh: '例题中的人物与情节为学院编写的教学故事，并非真实事件。' };
  /* geometric BA monogram (gold), beside — never instead of — the platform's logo */
  F.svg = size => '<svg class="fd-mono" viewBox="0 0 64 64" width="' + (size || 40) + '" height="' + (size || 40) + '" aria-hidden="true" focusable="false"><path d="M32 2 58 17v30L32 62 6 47V17z" fill="#142B59" stroke="#D9B65C" stroke-width="1.8"/><path d="M32 7.5 53.2 19.7v24.6L32 56.5 10.8 44.3V19.7z" fill="none" stroke="#D9B65C" stroke-opacity=".35"/><g fill="none" stroke="#E8D39A" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M17 21v22M17 21h7.2a5.2 5.2 0 0 1 0 10.4H17M17 31.4h8.6a5.8 5.8 0 0 1 0 11.6H17"/><path d="m34 43 7.5-22L49 43M36.6 36.2h9.8"/></g></svg>';
  /* the phone bar of the whole platform: same five places on every page */
  F.bar = (lg, ic) => {
    const T = (a, e, z) => lg === 'ar' ? a : lg === 'zh' ? z : e, h = lg === 'ar' ? '../' : '../' + lg + '/';
    const it = [[h, '', 'home', T('الرئيسية', 'Home', '首页')], ['#/learn', 'learn', 'book', T('التعلّم', 'Learn', '学习')], ['#/mocks', 'mocks', 'clip', T('الاختبارات', 'Exams', '模考')], ['../opportunities/', '', 'cap', T('المنح', 'Scholarships', '奖学金')], ['../opportunities/account.html', '', 'user', T('حسابي', 'Account', '我的')]];
    return '<nav class="btab" aria-label="' + T('التنقل السريع', 'Quick navigation', '快速导航') + '">' + it.map(x => '<a href="' + x[0] + '"' + (x[1] ? ' data-r="' + x[1] + '" data-act="' + x[1] + '"' : '') + '>' + ic(x[2]) + '<span>' + x[3] + '</span></a>').join('') + '</nav>';
  };
  if (typeof module === 'object' && module.exports) module.exports = F;
  g.MEEP_FOUNDER = F;
})(typeof window === 'object' ? window : globalThis);
