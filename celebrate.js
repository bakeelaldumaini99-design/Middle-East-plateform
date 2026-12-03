/* احتفال بالإجابة الصحيحة: ورود وزهور تتطاير مع كلمة تشجيع */
(function () {
  "use strict";
  var FLOWERS = ["🌹", "🌸", "🌺", "🌷", "💐", "🌼", "✨", "🎉", "⭐"];
  var WORDS = {
    ar: ["ممتاز! 🌹", "أحسنت! 🌸", "رائع جداً! 🌺", "إجابة صحيحة! 💐", "بطل! 🌷", "ما شاء الله! ✨"],
    en: ["Excellent! 🌹", "Well done! 🌸", "Brilliant! 🌺", "Correct! 💐", "Great job! 🌷"],
    zh: ["太棒了！🌹", "答对了！🌸", "真厉害！🌺", "非常好！💐"]
  };
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function css() {
    if (document.getElementById("mepCelebCss")) return;
    var s = document.createElement("style"); s.id = "mepCelebCss";
    s.textContent =
      ".mep-celeb{position:fixed;inset:0;pointer-events:none;z-index:400;overflow:hidden}" +
      ".mep-celeb i{position:absolute;font-style:normal;line-height:1;will-change:transform,opacity;animation:mepFly var(--d,1.6s) cubic-bezier(.15,.7,.3,1) forwards}" +
      "@keyframes mepFly{0%{transform:translate(0,0) scale(.3) rotate(0);opacity:0}12%{opacity:1}70%{opacity:1}100%{transform:translate(var(--x),var(--y)) scale(var(--s,1)) rotate(var(--r));opacity:0}}" +
      ".mep-celeb b{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font:900 clamp(1.8rem,8vw,2.8rem) 'Cairo','Tajawal',system-ui,sans-serif;color:#fff;white-space:nowrap;" +
      "background:linear-gradient(135deg,#1f9d55,#16a34a 40%,#d4a843);padding:12px 26px;border-radius:999px;box-shadow:0 14px 40px rgba(22,163,74,.45),0 0 0 4px rgba(255,255,255,.7);animation:mepWord 1.7s cubic-bezier(.2,1.3,.4,1) forwards}" +
      "@keyframes mepWord{0%{transform:translate(-50%,-50%) scale(.3);opacity:0}18%{transform:translate(-50%,-50%) scale(1.08);opacity:1}28%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{transform:translate(-50%,-70%) scale(.96);opacity:0}}" +
      ".mep-win{animation:mepPulse .6s ease}@keyframes mepPulse{0%{box-shadow:0 0 0 0 rgba(22,163,74,.6)}100%{box-shadow:0 0 0 18px rgba(22,163,74,0)}}";
    document.head.appendChild(s);
  }
  function lang() { var l = (document.documentElement.getAttribute("lang") || "ar").slice(0, 2); return WORDS[l] ? l : "ar"; }
  var last = 0;
  window.MEPCelebrate = function (el) {
    var now = Date.now(); if (now - last < 600) return; last = now;
    css();
    var box = document.createElement("div"); box.className = "mep-celeb"; box.setAttribute("aria-hidden", "true");
    var r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
    var cx = r ? r.left + r.width / 2 : innerWidth / 2, cy = r ? r.top + r.height / 2 : innerHeight / 2;
    var words = WORDS[lang()], w = document.createElement("b"); w.textContent = words[Math.floor(Math.random() * words.length)];
    box.appendChild(w);
    if (!RM) {
      var n = innerWidth < 500 ? 26 : 38;
      for (var k = 0; k < n; k++) {
        var f = document.createElement("i"), a = Math.random() * Math.PI * 2, dist = 120 + Math.random() * Math.min(innerWidth, innerHeight) * .55;
        f.textContent = FLOWERS[Math.floor(Math.random() * FLOWERS.length)];
        f.style.left = cx + "px"; f.style.top = cy + "px"; f.style.fontSize = (18 + Math.random() * 22) + "px";
        f.style.setProperty("--x", Math.cos(a) * dist + "px"); f.style.setProperty("--y", (Math.sin(a) * dist + 140) + "px");
        f.style.setProperty("--r", (Math.random() * 540 - 270) + "deg"); f.style.setProperty("--s", (.8 + Math.random() * .6).toFixed(2));
        f.style.setProperty("--d", (1.3 + Math.random() * .8).toFixed(2) + "s"); f.style.animationDelay = (Math.random() * .12).toFixed(2) + "s";
        box.appendChild(f);
      }
    }
    document.body.appendChild(box);
    if (el && el.classList) { el.classList.remove("mep-win"); void el.offsetWidth; el.classList.add("mep-win"); }
    if (navigator.vibrate) try { navigator.vibrate(25); } catch (e) {}
    setTimeout(function () { box.remove(); }, 2300);
  };
})();
