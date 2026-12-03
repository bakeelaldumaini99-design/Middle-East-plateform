/* ملخص القوانين المثلثية — مرجع كامل بثلاث لغات (العربية / English / 中文) */
(function () {
  const L = window.LESSONS = window.LESSONS || {};
  const T = (ar, en, zh) => ({ ar, en, zh });

  // كل مجموعة: عنوان + قوانين (كل قانون سطر مستقل، بلا «و» بينها)
  const G = [
    [T('العلاقات الأساسية', 'Basic identities', '基本关系'), [
      '\\sin^2 x+\\cos^2 x=1', '1+\\tan^2 x=\\sec^2 x', '1+\\cot^2 x=\\csc^2 x',
      '\\tan x=\\frac{\\sin x}{\\cos x}', '\\cot x=\\frac{\\cos x}{\\sin x}',
      '\\csc x=\\frac{1}{\\sin x}', '\\sec x=\\frac{1}{\\cos x}', '\\cot x=\\frac{1}{\\tan x}']],
    [T('ضعف الزاوية ونصفها', 'Double & half angle', '二倍角与降幂'), [
      '\\sin 2x=2\\sin x\\cos x', '\\cos 2x=\\cos^2 x-\\sin^2 x', '\\cos 2x=1-2\\sin^2 x', '\\cos 2x=2\\cos^2 x-1',
      '\\tan 2x=\\frac{2\\tan x}{1-\\tan^2 x}', '\\sin^2 x=\\frac{1}{2}(1-\\cos 2x)', '\\cos^2 x=\\frac{1}{2}(1+\\cos 2x)']],
    [T('ثلاثة أمثال الزاوية', 'Triple angle', '三倍角'), [
      '\\sin 3x=3\\sin x-4\\sin^3 x', '\\cos 3x=4\\cos^3 x-3\\cos x']],
    [T('جمع زاويتين والفرق بينهما', 'Sum & difference', '两角和与差'), [
      '\\sin(x+y)=\\sin x\\cos y+\\cos x\\sin y', '\\sin(x-y)=\\sin x\\cos y-\\cos x\\sin y',
      '\\cos(x+y)=\\cos x\\cos y-\\sin x\\sin y', '\\cos(x-y)=\\cos x\\cos y+\\sin x\\sin y',
      '\\tan(x+y)=\\frac{\\tan x+\\tan y}{1-\\tan x\\tan y}', '\\tan(x-y)=\\frac{\\tan x-\\tan y}{1+\\tan x\\tan y}']],
    [T('الزاوية السالبة', 'Negative angle', '负角'), [
      '\\sin(-x)=-\\sin x', '\\cos(-x)=\\cos x', '\\tan(-x)=-\\tan x', '\\cot(-x)=-\\cot x']],
    [T('تحويل المجموع والفرق إلى حاصل ضرب', 'Sum to product', '和差化积'), [
      '\\sin x+\\sin y=2\\sin\\frac{x+y}{2}\\cos\\frac{x-y}{2}', '\\sin x-\\sin y=2\\cos\\frac{x+y}{2}\\sin\\frac{x-y}{2}',
      '\\cos x+\\cos y=2\\cos\\frac{x+y}{2}\\cos\\frac{x-y}{2}', '\\cos x-\\cos y=-2\\sin\\frac{x+y}{2}\\sin\\frac{x-y}{2}']],
    [T('تحويل حاصل الضرب إلى مجموع', 'Product to sum', '积化和差'), [
      '\\sin x\\cos y=\\frac{1}{2}[\\sin(x+y)+\\sin(x-y)]', '\\cos x\\sin y=\\frac{1}{2}[\\sin(x+y)-\\sin(x-y)]',
      '\\cos x\\cos y=\\frac{1}{2}[\\cos(x+y)+\\cos(x-y)]', '\\sin x\\sin y=-\\frac{1}{2}[\\cos(x+y)-\\cos(x-y)]']],
    [T('قوانين الربع الأول', 'First quadrant', '第一象限'), [
      '\\sin(\\frac{\\pi}{2}-x)=\\cos x', '\\cos(\\frac{\\pi}{2}-x)=\\sin x', '\\tan(\\frac{\\pi}{2}-x)=\\cot x', '\\cot(\\frac{\\pi}{2}-x)=\\tan x',
      '\\sin(2\\pi+x)=\\sin x', '\\cos(2\\pi+x)=\\cos x']],
    [T('قوانين الربع الثاني', 'Second quadrant', '第二象限'), [
      '\\sin(\\frac{\\pi}{2}+x)=\\cos x', '\\cos(\\frac{\\pi}{2}+x)=-\\sin x', '\\tan(\\frac{\\pi}{2}+x)=-\\cot x',
      '\\sin(\\pi-x)=\\sin x', '\\cos(\\pi-x)=-\\cos x', '\\tan(\\pi-x)=-\\tan x']],
    [T('قوانين الربع الثالث', 'Third quadrant', '第三象限'), [
      '\\sin(\\pi+x)=-\\sin x', '\\cos(\\pi+x)=-\\cos x', '\\tan(\\pi+x)=\\tan x',
      '\\sin(\\frac{3\\pi}{2}-x)=-\\cos x', '\\cos(\\frac{3\\pi}{2}-x)=-\\sin x', '\\tan(\\frac{3\\pi}{2}-x)=\\cot x']],
    [T('قوانين الربع الرابع', 'Fourth quadrant', '第四象限'), [
      '\\sin(\\frac{3\\pi}{2}+x)=-\\cos x', '\\cos(\\frac{3\\pi}{2}+x)=\\sin x', '\\tan(\\frac{3\\pi}{2}+x)=-\\cot x',
      '\\sin(2\\pi-x)=-\\sin x', '\\cos(2\\pi-x)=\\cos x', '\\tan(2\\pi-x)=-\\tan x']]
  ];

  // جدول الزوايا الخاصة (U = غير معرّفة)
  const ANG = [['0', '0^{\\circ}'], ['\\frac{\\pi}{6}', '30^{\\circ}'], ['\\frac{\\pi}{4}', '45^{\\circ}'], ['\\frac{\\pi}{3}', '60^{\\circ}'], ['\\frac{\\pi}{2}', '90^{\\circ}'], ['\\pi', '180^{\\circ}'], ['\\frac{3\\pi}{2}', '270^{\\circ}'],
    ['\\frac{\\pi}{12}', '15^{\\circ}'], ['\\frac{5\\pi}{12}', '75^{\\circ}'], ['\\frac{7\\pi}{12}', '105^{\\circ}']];
  const VAL = {
    sin: ['0', '\\frac{1}{2}', '\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{2}', '1', '0', '-1', '\\frac{\\sqrt{6}-\\sqrt{2}}{4}', '\\frac{\\sqrt{6}+\\sqrt{2}}{4}', '\\frac{\\sqrt{6}+\\sqrt{2}}{4}'],
    cos: ['1', '\\frac{\\sqrt{3}}{2}', '\\frac{\\sqrt{2}}{2}', '\\frac{1}{2}', '0', '-1', '0', '\\frac{\\sqrt{6}+\\sqrt{2}}{4}', '\\frac{\\sqrt{6}-\\sqrt{2}}{4}', '\\frac{\\sqrt{2}-\\sqrt{6}}{4}'],
    tan: ['0', '\\frac{\\sqrt{3}}{3}', '1', '\\sqrt{3}', 'U', '0', 'U', '2-\\sqrt{3}', '2+\\sqrt{3}', '-2-\\sqrt{3}'],
    cot: ['U', '\\sqrt{3}', '1', '\\frac{\\sqrt{3}}{3}', '0', 'U', '0', '2+\\sqrt{3}', '2-\\sqrt{3}', '\\sqrt{3}-2']
  };
  const UNDEF = T('غير معرّفة', 'undefined', '不存在');

  function render(lang) {
    const M = window.MEEP, R = window.MathR;
    const dg = M && M.prefs ? M.prefs().digits : undefined;
    const m = s => R.renderMath(s, { lang, digits: dg, ctx: 'math' });
    const pick = o => o[lang] || o.en;
    let n = 0, h = '';
    G.forEach(([title, list]) => {
      h += '<h3 class="tl-h">' + pick(title) + '</h3><div class="tl-list">' + list.map(f => '<div class="tl-f"><span class="tl-n">' + (++n) + '</span><div class="tl-m">' + m(f) + '</div></div>').join('') + '</div>';
    });
    h += '<h3 class="tl-h">' + pick(T('جدول الزوايا الخاصة', 'Special angles table', '特殊角三角函数值')) + '</h3><div class="tl-tw"><table class="tl-t"><thead><tr><th></th>' +
      ANG.map(a => '<th>' + m(a[1]) + '<small>' + m(a[0]) + '</small></th>').join('') + '</tr></thead><tbody>' +
      ['sin', 'cos', 'tan', 'cot'].map(fn => '<tr><th>' + m('\\' + fn) + '</th>' + VAL[fn].map(v => '<td>' + (v === 'U' ? '<span class="tl-u">' + pick(UNDEF) + '</span>' : m(v)) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
    const sg = [[T('الربع الأول', 'Quadrant I', '第一象限'), T('كلها موجبة', 'all positive', '全部为正')], [T('الربع الثاني', 'Quadrant II', '第二象限'), '\\sin,\\ \\csc'], [T('الربع الثالث', 'Quadrant III', '第三象限'), '\\tan,\\ \\cot'], [T('الربع الرابع', 'Quadrant IV', '第四象限'), '\\cos,\\ \\sec']];
    h += '<h3 class="tl-h">' + pick(T('إشارات الدوال في الأرباع (الموجبة فقط)', 'Signs in the quadrants (positive ones)', '各象限的正值函数')) + '</h3><div class="tl-q">' +
      sg.map(([q, v]) => '<div><b>' + pick(q) + '</b><span>' + (typeof v === 'string' ? m(v) : pick(v)) + '</span></div>').join('') + '</div>';
    return h;
  }

  L['m-triglaws'] = {
    lead: T('كل قوانين حساب المثلثات في صفحة واحدة: العلاقات الأساسية، ضعف الزاوية، الجمع والطرح، تحويل المجموع إلى ضرب، قوانين الأرباع، وجدول الزوايا الخاصة. ارجع إليها قبل كل تدريب.',
      'Every trigonometry formula on one page: basic identities, double angle, sum and difference, sum-to-product, quadrant rules and the special angles table. Review it before each practice.',
      '一页掌握全部三角公式：基本关系、二倍角、和差角、和差化积、诱导公式以及特殊角数值表。练习前先复习。'),
    tip: T('قاعدة الأرباع: إذا كانت الزاوية $\\frac{\\pi}{2}$ أو $\\frac{3\\pi}{2}$ تتحول الدالة إلى «شريكتها» ($\\sin$ ↔ $\\cos$)، وإذا كانت $\\pi$ أو $2\\pi$ تبقى كما هي، ثم تُحدَّد الإشارة من الربع.',
      'Quadrant rule: with $\\frac{\\pi}{2}$ or $\\frac{3\\pi}{2}$ the function switches to its co-function ($\\sin$ ↔ $\\cos$); with $\\pi$ or $2\\pi$ it stays the same, then take the sign from the quadrant.',
      '诱导公式口诀：奇变偶不变，符号看象限。'),
    extra: render
  };
})();
