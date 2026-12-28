/* A reason that only says "a slip" tells the student nothing. When both the option and the answer are numbers of the same
   unit, the exact relation between them is stated instead (half, ten times, off by 3, 12% too large …). Anything that is
   not a plain number keeps its old text and is counted. */
const G = /^(?:خطأ حسابي: (?:عند التعويض بهذه القيمة لا يتحقق القانون|هذه القيمة لا تحقق شروط السؤال)|خطأ حسابي في التعويض)\.$/;
function num(o) {
  let s = typeof o === 'string' ? o : o && o.en; if (!s) return null; s = String(s).trim(); const u = (s.match(/\\u\{([^}]*)\}/) || [])[1] || (/%|\\%/.test(s) ? '%' : /\\circ/.test(s) ? 'deg' : '');
  s = s.replace(/\$|\\u\{[^}]*\}|\\?%|\^\{?\\circ\}?|\\[,;! ]/g, '').replace(/^[A-Za-z](?:_\{?\w+\}?)?\s*=\s*/, '').trim(); let m;
  if ((m = /^([+-]?\d+(?:\.\d+)?)(?:\s*\\times\s*10\^\{?([+-]?\d+)\}?)?$/.exec(s))) return { v: +m[1] * Math.pow(10, +(m[2] || 0)), u };
  if ((m = /^([+-]?)\\d?frac\{(\d+)\}\{(\d+)\}$/.exec(s))) return { v: (m[1] === '-' ? -1 : 1) * m[2] / m[3], u }; return null;
}
const near = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)), n3 = x => String(+x.toFixed(6));
function text(a, b) { // a = the option, b = the answer
  if (!b || near(a, b)) return null; const k = a / b, d = a - b, ab = Math.abs(k); if (a === 0) return ['هذا الناتج صفر، والقانون يعطي قيمة غير صفرية.', 'This gives zero, while the law gives a value that is not zero.', '得到零，而公式的结果不为零。'];
  if (near(k, -1)) return ['المقدار صحيح لكن الإشارة معكوسة.', 'The right size with the opposite sign.', '大小正确但符号相反。'];
  if (k < 0) return ['الإشارة معكوسة والمقدار مختلف أيضًا.', 'The sign is reversed and the size is different too.', '符号相反，大小也不对。'];
  if (near(ab, 0.5)) return ['هذا نصف الناتج الصحيح: ضاع عامل قدره 2 في الحساب.', 'Half of the right result: a factor of 2 was lost.', '是正确结果的一半：计算中少了因数2。'];
  if (near(ab, 2)) return ['هذا ضعف الناتج الصحيح: دخل عامل زائد قدره 2 في الحساب.', 'Twice the right result: an extra factor of 2 came in.', '是正确结果的2倍：计算中多了因数2。'];
  const l = Math.log10(ab); if (Math.abs(l) > 0.5 && near(l, Math.round(l))) { const p = Math.round(l), t = '$10^{' + Math.abs(p) + '}$'; return p > 0 ? ['أكبر من الصحيح بمقدار ' + t + ' مرة: خطأ في الفاصلة أو في تحويل الوحدة.', 'Too large by a factor of ' + t + ': the decimal point or a unit conversion.', '大了' + t + '倍：小数点或单位换算出错。'] : ['أصغر من الصحيح بمقدار ' + t + ' مرة: خطأ في الفاصلة أو في تحويل الوحدة.', 'Too small by a factor of ' + t + ': the decimal point or a unit conversion.', '小了' + t + '倍：小数点或单位换算出错。']; }
  if (near(a, b * b) && b !== 1) return ['هذا مربع الناتج الصحيح.', 'This is the square of the right result.', '这是正确结果的平方。']; if (near(a * a, b)) return ['هذا الجذر التربيعي للناتج الصحيح.', 'This is the square root of the right result.', '这是正确结果的平方根。']; if (near(a * b, 1)) return ['هذا مقلوب الناتج الصحيح.', 'This is the reciprocal of the right result.', '这是正确结果的倒数。'];
  for (const r of [3, 4, 5, 6, 8]) { if (near(ab, r)) return ['هذا ' + r + ' أمثال الناتج الصحيح: عامل زائد في الحساب.', r + ' times the right result: an extra factor came in.', '是正确结果的' + r + '倍：多乘了因数。']; if (near(ab, 1 / r)) return ['هذا $\\frac{1}{' + r + '}$ من الناتج الصحيح: ضاع عامل قدره ' + r + '.', '$\\frac{1}{' + r + '}$ of the right result: a factor of ' + r + ' was lost.', '是正确结果的$\\frac{1}{' + r + '}$：少了因数' + r + '。']; }
  if (near(d, Math.round(d)) && Math.abs(d) <= 10 && near(b, Math.round(b))) { const t = '$' + n3(Math.abs(d)) + '$'; return d > 0 ? ['أكبر من الناتج الصحيح بـ ' + t + ' فقط: خطأ جمع أو طرح في خطوة الحساب.', 'Too large by ' + t + ': an addition or subtraction slip.', '比正确结果大' + t + '：加减出错。'] : ['أصغر من الناتج الصحيح بـ ' + t + ' فقط: خطأ جمع أو طرح في خطوة الحساب.', 'Too small by ' + t + ': an addition or subtraction slip.', '比正确结果小' + t + '：加减出错。']; }
  const p = Math.abs(ab - 1) * 100, t = '$' + (p < 10 ? +p.toFixed(1) : Math.round(p)) + '\\%$', ap = ['نحو ', 'about ', '约'];
  return ab > 1 ? ['أكبر من الناتج الصحيح بنسبة ' + ap[0] + t + ': خطأ في الضرب أو القسمة عند التعويض.', 'Too large by ' + ap[1] + t + ': a multiplication or division slip while substituting.', '比正确结果大' + ap[2] + t + '：代入时乘除出错。'] : ['أصغر من الناتج الصحيح بنسبة ' + ap[0] + t + ': خطأ في الضرب أو القسمة عند التعويض.', 'Too small by ' + ap[1] + t + ': a multiplication or division slip while substituting.', '比正确结果小' + ap[2] + t + '：代入时乘除出错。'];
}
const st = { made: 0, left: 0 };
module.exports = function (q, w, i) {
  if (!w || !G.test(w.ar || '')) return w; const a = num(q.o[i]), b = num(q.o[q.a]), t = a && b && a.u === b.u ? text(a.v, b.v) : null; if (!t) { st.left++; return w; } st.made++; return { ar: t[0], en: t[1], zh: t[2] };
};
module.exports.st = st;
