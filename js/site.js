(function () {
  "use strict";
  var doc = document, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = function (s, r) { return (r || doc).querySelector(s); };
  if (window.APP_STORE_URL) doc.querySelectorAll("[data-appstore]").forEach(function (el) { var a = doc.createElement("a"); a.className = "btn"; a.href = window.APP_STORE_URL; a.textContent = "Download on the App Store"; el.replaceWith(a); });

  // The app's own sounds. Nothing plays before the visitor touches something.
  var on = localStorage.getItem("sound") !== "off", ctx, store = {}, btn = $(".sound");
  function load(n) { return store[n] || (store[n] = fetch("snd/" + n + ".m4a").then(function (r) { return r.arrayBuffer(); }).then(function (b) { return ctx.decodeAudioData(b); })); }
  function play(n, vol) { if (!on) return; ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); load(n).then(function (b) { var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = vol || .7; s.connect(g).connect(ctx.destination); s.start(); }).catch(function () {}); }
  function mark() { if (btn) { btn.setAttribute("aria-pressed", on); btn.setAttribute("aria-label", on ? "Sound is on" : "Sound is off"); } }
  if (btn) { mark(); btn.addEventListener("click", function () { on = !on; localStorage.setItem("sound", on ? "on" : "off"); mark(); play("toggle"); }); }

  // The film: big button, sound on, gone when the file is not there.
  var row = $(".film-row");
  if (row) {
    var v = $("video", row), p = $(".play", row); v.controls = false; p.hidden = false;
    $("source", v).addEventListener("error", function () { row.classList.add("none"); });
    p.addEventListener("click", function () { p.hidden = true; v.controls = true; v.muted = false; v.play(); });
    v.addEventListener("ended", function () { v.controls = false; p.hidden = false; v.load(); });
  }

  // The bubble: a soda surface that sloshes, fizz that rises, and a pop.
  var demo = $("[data-demo]"); if (!demo) return;
  var c = $("canvas", demo), g = c.getContext("2d"), W = 640, R = 268, C = W / 2, names = ["minty.otter42", "sunny.panda18", "zesty.robin77", "bold.comet54"], who = 0;
  var fizz = [], bits = [], tilt = 0, speed = 0, size = 1, sizeV = 0, gone = false, last = 0, seen = true;
  for (var i = 0; i < 26; i++) fizz.push({ x: Math.random(), y: Math.random(), r: 4 + Math.random() * 11, v: .05 + Math.random() * .11, w: Math.random() * 6 });
  function draw(t) {
    var dt = Math.min(.04, (t - last) / 1000 || 0); last = t; g.clearRect(0, 0, W, W);
    speed += (-tilt * 42 - speed * 2.6) * dt; tilt += speed * dt; sizeV += ((gone ? 0 : 1) - size) * 190 * dt - sizeV * 11 * dt; size = Math.max(0, size + sizeV * dt);
    if (size > .02 && !gone) {
      g.save(); g.translate(C, C); g.scale(size, size); g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = "#FFE0BE"; g.fill(); g.save(); g.clip();
      g.beginPath(); g.moveTo(-R, R); for (var x = -R; x <= R + 12; x += 12) g.lineTo(x, -R * .62 + Math.sin(x / 74 + t / 620) * 9 + x * tilt); g.lineTo(R + 12, R); g.closePath();
      var l = g.createLinearGradient(-R, -R, R, R); l.addColorStop(0, "#FFB04E"); l.addColorStop(1, "#FF6A52"); g.fillStyle = l; g.fill();
      fizz.forEach(function (b) { b.y -= b.v * dt; if (b.y < 0) { b.y = 1; b.x = Math.random(); } var X = (b.x * 2 - 1) * R * .9 + Math.sin(t / 700 + b.w) * 8, Y = R - b.y * 0 - (1 - b.y) * R * 1.6; g.beginPath(); g.arc(X, Y, b.r, 0, 7); g.fillStyle = "rgba(255,255,255," + (.42 * Math.min(1, b.y * 5)) + ")"; g.fill(); });
      g.restore(); g.lineWidth = 13; g.strokeStyle = "rgba(255,255,255,.72)"; g.beginPath(); g.arc(0, 0, R - 6, 0, 7); g.stroke();
      g.save(); g.rotate(-.66); g.beginPath(); g.ellipse(0, -R * .74, 66, 23, 0, 0, 7); g.fillStyle = "rgba(255,255,255,.93)"; g.fill(); g.restore(); g.restore();
    }
    bits = bits.filter(function (b) { b.l -= dt * 1.5; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 640 * dt; if (b.l <= 0) return false; g.globalAlpha = Math.min(1, b.l * 1.6); g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fillStyle = b.c; g.fill(); g.globalAlpha = 1; return true; });
    if (!calm && seen) requestAnimationFrame(draw);
  }
  if ("IntersectionObserver" in window && !calm) new IntersectionObserver(function (e) { var s = e[0].isIntersecting; if (s && !seen) { seen = true; requestAnimationFrame(draw); } seen = s; }).observe(c);
  requestAnimationFrame(draw);
  function burst() { if (calm) return; for (var i = 0; i < 34; i++) { var a = Math.random() * 6.3, s = 160 + Math.random() * 420; bits.push({ x: C + Math.cos(a) * R * .8, y: C + Math.sin(a) * R * .8, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, r: 5 + Math.random() * 15, l: .5 + Math.random() * .6, c: ["#FFB04E", "#FF8A48", "#FF6A52", "#FFE0BE"][i % 4] }); } }
  var name = $("[data-name]", demo), end = $("[data-end]", demo), copy = $("[data-step=copy]", demo), word = $("span", copy), note = $("[data-note]", demo), card = $("[data-card]", demo), code = $("[data-step=code]", demo), step = 0, wait;
  function face(v) { name.style.visibility = end.style.visibility = v ? "visible" : "hidden"; }
  function fresh() { clearTimeout(wait); play("pop1"); burst(); gone = true; size = 0; sizeV = 0; face(false); card.hidden = true; card.classList.remove("in"); copy.hidden = false; step = 0; word.textContent = "Copy address"; copy.disabled = false; note.textContent = "Popped. Here is a new one."; setTimeout(function () { who = (who + 1) % names.length; name.textContent = names[who]; gone = false; face(true); play("fizz", .45); if (calm) requestAnimationFrame(draw); }, calm ? 0 : 420); }
  copy.addEventListener("click", function () { if (step) return; step = 1; speed += 2.4; play("copy"); word.textContent = "Copied"; note.textContent = "Now you would paste it into a site. Waiting for the code…"; wait = setTimeout(function () { step = 2; copy.hidden = true; note.textContent = ""; code.textContent = "Copy code"; card.hidden = false; card.classList.add("in"); speed -= 3; play("ting"); }, 1700); });
  code.addEventListener("click", function () { if (step === 3) return fresh(); step = 3; play("done"); code.textContent = "Done. Pop this address"; });
  c.addEventListener("click", fresh);
})();
