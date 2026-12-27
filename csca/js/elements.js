/* The 118 elements: symbol, relative atomic mass (mass number of a long-lived isotope in brackets where there is none),
   Arabic, English and Chinese names, Pauling electronegativity where it is commonly tabulated. */
(function () {
  const S = `H|1.008|هيدروجين|Hydrogen|氢|2.20
He|4.003|هيليوم|Helium|氦
Li|6.94|ليثيوم|Lithium|锂|0.98
Be|9.012|بيريليوم|Beryllium|铍|1.57
B|10.81|بورون|Boron|硼|2.04
C|12.01|كربون|Carbon|碳|2.55
N|14.01|نيتروجين|Nitrogen|氮|3.04
O|16.00|أكسجين|Oxygen|氧|3.44
F|19.00|فلور|Fluorine|氟|3.98
Ne|20.18|نيون|Neon|氖
Na|22.99|صوديوم|Sodium|钠|0.93
Mg|24.31|مغنيسيوم|Magnesium|镁|1.31
Al|26.98|ألمنيوم|Aluminium|铝|1.61
Si|28.09|سيليكون|Silicon|硅|1.90
P|30.97|فوسفور|Phosphorus|磷|2.19
S|32.06|كبريت|Sulfur|硫|2.58
Cl|35.45|كلور|Chlorine|氯|3.16
Ar|39.95|أرغون|Argon|氩
K|39.10|بوتاسيوم|Potassium|钾|0.82
Ca|40.08|كالسيوم|Calcium|钙|1.00
Sc|44.96|سكانديوم|Scandium|钪|1.36
Ti|47.87|تيتانيوم|Titanium|钛|1.54
V|50.94|فاناديوم|Vanadium|钒|1.63
Cr|52.00|كروم|Chromium|铬|1.66
Mn|54.94|منغنيز|Manganese|锰|1.55
Fe|55.85|حديد|Iron|铁|1.83
Co|58.93|كوبالت|Cobalt|钴|1.88
Ni|58.69|نيكل|Nickel|镍|1.91
Cu|63.55|نحاس|Copper|铜|1.90
Zn|65.38|خارصين (زنك)|Zinc|锌|1.65
Ga|69.72|غاليوم|Gallium|镓|1.81
Ge|72.63|جرمانيوم|Germanium|锗|2.01
As|74.92|زرنيخ|Arsenic|砷|2.18
Se|78.97|سيلينيوم|Selenium|硒|2.55
Br|79.90|بروم|Bromine|溴|2.96
Kr|83.80|كريبتون|Krypton|氪|3.00
Rb|85.47|روبيديوم|Rubidium|铷|0.82
Sr|87.62|سترونتيوم|Strontium|锶|0.95
Y|88.91|إتريوم|Yttrium|钇|1.22
Zr|91.22|زركونيوم|Zirconium|锆|1.33
Nb|92.91|نيوبيوم|Niobium|铌|1.6
Mo|95.95|موليبدنوم|Molybdenum|钼|2.16
Tc|[97]|تكنيشيوم|Technetium|锝|1.9
Ru|101.1|روثينيوم|Ruthenium|钌|2.2
Rh|102.9|روديوم|Rhodium|铑|2.28
Pd|106.4|بالاديوم|Palladium|钯|2.20
Ag|107.9|فضة|Silver|银|1.93
Cd|112.4|كادميوم|Cadmium|镉|1.69
In|114.8|إنديوم|Indium|铟|1.78
Sn|118.7|قصدير|Tin|锡|1.96
Sb|121.8|أنتيمون|Antimony|锑|2.05
Te|127.6|تيلوريوم|Tellurium|碲|2.1
I|126.9|يود|Iodine|碘|2.66
Xe|131.3|زينون|Xenon|氙|2.60
Cs|132.9|سيزيوم|Caesium|铯|0.79
Ba|137.3|باريوم|Barium|钡|0.89
La|138.9|لانثانوم|Lanthanum|镧|1.10
Ce|140.1|سيريوم|Cerium|铈
Pr|140.9|براسيوديميوم|Praseodymium|镨
Nd|144.2|نيوديميوم|Neodymium|钕
Pm|[145]|بروميثيوم|Promethium|钷
Sm|150.4|ساماريوم|Samarium|钐
Eu|152.0|يوروبيوم|Europium|铕
Gd|157.3|غادولينيوم|Gadolinium|钆
Tb|158.9|تيربيوم|Terbium|铽
Dy|162.5|ديسبروسيوم|Dysprosium|镝
Ho|164.9|هولميوم|Holmium|钬
Er|167.3|إربيوم|Erbium|铒
Tm|168.9|ثوليوم|Thulium|铥
Yb|173.0|إتيربيوم|Ytterbium|镱
Lu|175.0|لوتيشيوم|Lutetium|镥
Hf|178.5|هافنيوم|Hafnium|铪|1.3
Ta|180.9|تنتالوم|Tantalum|钽|1.5
W|183.8|تنغستن|Tungsten|钨|2.36
Re|186.2|رينيوم|Rhenium|铼|1.9
Os|190.2|أوزميوم|Osmium|锇|2.2
Ir|192.2|إريديوم|Iridium|铱|2.20
Pt|195.1|بلاتين|Platinum|铂|2.28
Au|197.0|ذهب|Gold|金|2.54
Hg|200.6|زئبق|Mercury|汞|2.00
Tl|204.4|ثاليوم|Thallium|铊|1.62
Pb|207.2|رصاص|Lead|铅|2.33
Bi|209.0|بزموت|Bismuth|铋|2.02
Po|[209]|بولونيوم|Polonium|钋|2.0
At|[210]|أستاتين|Astatine|砹|2.2
Rn|[222]|رادون|Radon|氡
Fr|[223]|فرانسيوم|Francium|钫|0.7
Ra|[226]|راديوم|Radium|镭|0.9
Ac|[227]|أكتينيوم|Actinium|锕
Th|232.0|ثوريوم|Thorium|钍
Pa|231.0|بروتكتينيوم|Protactinium|镤
U|238.0|يورانيوم|Uranium|铀
Np|[237]|نبتونيوم|Neptunium|镎
Pu|[244]|بلوتونيوم|Plutonium|钚
Am|[243]|أميريسيوم|Americium|镅
Cm|[247]|كوريوم|Curium|锔
Bk|[247]|بركيليوم|Berkelium|锫
Cf|[251]|كاليفورنيوم|Californium|锎
Es|[252]|أينشتاينيوم|Einsteinium|锿
Fm|[257]|فرميوم|Fermium|镄
Md|[258]|مندليفيوم|Mendelevium|钔
No|[259]|نوبليوم|Nobelium|锘
Lr|[262]|لورنسيوم|Lawrencium|铹
Rf|[267]|رذرفورديوم|Rutherfordium|𬬻
Db|[268]|دوبنيوم|Dubnium|𬭊
Sg|[269]|سيبورغيوم|Seaborgium|𬭳
Bh|[270]|بوريوم|Bohrium|𬭛
Hs|[269]|هاسيوم|Hassium|𬭶
Mt|[278]|مايتنريوم|Meitnerium|鿏
Ds|[281]|دارمشتاتيوم|Darmstadtium|𫟼
Rg|[282]|رونتجينيوم|Roentgenium|𬬭
Cn|[285]|كوبرنيسيوم|Copernicium|鿔
Nh|[286]|نيهونيوم|Nihonium|鿭
Fl|[289]|فليروفيوم|Flerovium|𫓧
Mc|[290]|موسكوفيوم|Moscovium|镆
Lv|[293]|ليفرموريوم|Livermorium|𫟷
Ts|[294]|تينيسين|Tennessine|鿬
Og|[294]|أوغانيسون|Oganesson|鿫`.split('\n');
  const NG = [0, 2, 10, 18, 36, 54, 86, 118], ORD = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'], CAP = { s: 2, p: 6, d: 10, f: 14 };
  const EXC = { Cr: '3d5 4s1', Cu: '3d10 4s1', Nb: '4d4 5s1', Mo: '4d5 5s1', Ru: '4d7 5s1', Rh: '4d8 5s1', Pd: '4d10', Ag: '4d10 5s1', La: '5d1 6s2', Ce: '4f1 5d1 6s2', Gd: '4f7 5d1 6s2', Pt: '4f14 5d9 6s1', Au: '4f14 5d10 6s1', Ac: '6d1 7s2', Th: '6d2 7s2', Pa: '5f2 6d1 7s2', U: '5f3 6d1 7s2', Np: '5f4 6d1 7s2', Cm: '5f7 6d1 7s2', Lr: '5f14 7s2 7p1' };
  const GAS = [2, 10, 18, 35, 36, 54, 86].filter(z => z !== 35).concat(1, 7, 8, 9, 17), LIQ = [35, 80], E = window.MEEP_ELEMENTS = {}, LIST = window.MEEP_ELEMENT_LIST = [];
  S.forEach((ln, i) => {
    const z = i + 1, [sym, m, ar, en, zh, en2] = ln.split('|'), p = NG.findIndex(n => z <= n), a = NG[p - 1], k = z - a; let g;
    if (p === 1) g = z === 1 ? 1 : 18; else if (p <= 3) g = k <= 2 ? k : k + 10; else if (p <= 5) g = k; else g = k <= 2 ? k : k <= 17 ? (k === 3 ? 3 : 0) : k - 14; if (p >= 6 && k === 17) g = 3; if (p >= 6 && k === 3) g = 0; // lanthanides and actinides are drawn below; Lu and Lr close the block
    if (p >= 6 && k >= 3 && k <= 17) g = 0;
    let left = z - a; const cfg = []; let seen = 0; for (const o of ORD) { const c = CAP[o[1]]; if (seen + c <= a) { seen += c; continue; } if (left <= 0) break; const n = Math.min(c, left); cfg.push(o + n); left -= n; }
    const core = a ? '[' + S[a - 1].split('|')[0] + '] ' : '', show = EXC[sym] || cfg.sort((x, y) => x[0] - y[0] || 'spdf'.indexOf(x[1]) - 'spdf'.indexOf(y[1])).join(' ');
    const sh = {}; let rest = z; if (EXC[sym] || 1) { const full = []; let t = 0; for (const o of ORD) { const c = CAP[o[1]]; if (t + c > a) break; t += c; full.push(o + c); } full.concat(show.split(' ')).forEach(x => { sh[x[0]] = (sh[x[0]] || 0) + +x.slice(2); }); }
    const f = g === 0, met = [5, 14, 32, 33, 51, 52], nm = [1, 6, 7, 8, 15, 16, 34]; const cat = g === 18 ? 'noble' : g === 17 ? 'hal' : z > 57 && z <= 71 || z === 57 ? 'lan' : z >= 89 && z <= 103 ? 'act' : met.includes(z) ? 'semi' : nm.includes(z) ? 'non' : g === 1 ? 'alk' : g === 2 ? 'ear' : g >= 3 && g <= 12 ? 'tra' : 'post';
    const e = E[sym] = { z, sym, m, n: { ar, en, zh }, x: en2 ? +en2 : null, p, g, f, cat, cfg: core + show, sh: Object.keys(sh).sort().map(k2 => sh[k2]), st: GAS.includes(z) ? 'g' : LIQ.includes(z) ? 'l' : z > 103 ? '?' : 's' }; LIST.push(e);
  });
})();
