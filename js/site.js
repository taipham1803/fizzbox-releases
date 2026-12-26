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

  // The small demo: copy, the code comes, copy it, delete the address, a new one is ready.
  var demo = $("[data-demo]"); if (!demo) return;
  var names = ["silver.harbor42", "north.field318", "clear.summit77", "copper.lantern18"], who = 0, step = 0, wait, box = $(".demo-card", demo), name = $("[data-name]", demo), copy = $("[data-step=copy]", demo), word = $("span", copy), note = $("[data-note]", demo), card = $("[data-card]", demo), code = $("[data-step=code]", demo);
  function fresh() { clearTimeout(wait); play("remove"); box.classList.add("off"); box.classList.remove("fill"); card.hidden = true; card.classList.remove("in"); code.classList.remove("done"); copy.hidden = false; step = 0; word.textContent = "Copy address"; note.textContent = "Address deleted. Here is a new one."; setTimeout(function () { who = (who + 1) % names.length; name.textContent = names[who]; box.classList.remove("off"); box.classList.add("fill"); play("create", .5); }, calm ? 0 : 320); }
  copy.addEventListener("click", function () { if (step) return; step = 1; play("copy"); word.textContent = "Copied"; note.textContent = "Now you would paste it into a site. Waiting for the code…"; wait = setTimeout(function () { step = 2; copy.hidden = true; note.textContent = ""; code.textContent = "Copy code"; card.hidden = false; card.classList.add("in"); play("code"); }, 1500); });
  code.addEventListener("click", function () { if (step === 3) return fresh(); step = 3; play("done"); code.textContent = "Done. Delete this address"; code.classList.add("done"); });
})();
