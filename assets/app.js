(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- fit the 1280x758 stage into the viewport ----------
     Portrait viewport: rotate the whole desktop 90deg (flip button swaps
     the direction) and scale against the swapped viewport dimensions, so
     turning the device sideways shows it upright and filling the screen.
     Landscape viewport: no rotation, plain fit. */
  var stageWrap = $("stageWrap"), scaler = $("scaler");
  var rotator = $("rotator"), flipBtn = $("flipBtn"), flipped = false;
  var lastVW = 0, lastVH = 0, lastBP = -1;
  function viewportSize() {
    var vv = window.visualViewport;
    return {
      w: Math.min(window.innerWidth, document.documentElement.clientWidth || window.innerWidth,
                  vv ? vv.width : window.innerWidth),
      h: Math.min(window.innerHeight, document.documentElement.clientHeight || window.innerHeight,
                  vv ? vv.height : window.innerHeight)
    };
  }
  function bottomPad() {
    var v = parseFloat(getComputedStyle(document.documentElement)
      .getPropertyValue("--bottom-padding"));
    return isFinite(v) && v > 0 ? v : 0;
  }
  function fit() {
    var vp = viewportSize();
    lastVW = vp.w; lastVH = vp.h;
    var portrait = vp.h > vp.w;
    document.body.classList.toggle("portrait", portrait);
    /* the phone's bottom bar covers the bottom of the portrait screen
       (the desktop's right edge once rotated), so fit and centre the
       desktop above it; in portrait also reserve a strip under the
       desktop for the flip button, keeping it outside the desktop */
    lastBP = bottomPad();
    var effH = vp.h - lastBP;
    var strip = portrait ? 48 : 0;
    var availW = portrait ? effH - strip : vp.w;
    var availH = portrait ? vp.w : effH;
    var s = Math.min((availW - 12) / 1280, (availH - 12) / 758);
    s = Math.max(s, 0.12);
    scaler.style.transform = "scale(" + s + ")";
    stageWrap.style.width = (1280 * s) + "px";
    stageWrap.style.height = (758 * s) + "px";
    rotator.style.width = (1280 * s) + "px";
    rotator.style.height = (758 * s) + "px";
    rotator.style.left = (vp.w / 2) + "px";
    rotator.style.top = ((effH - strip) / 2) + "px";
    var deg = portrait ? (flipped ? -90 : 90) : 0;
    rotator.style.transform = "translate(-50%, -50%) rotate(" + deg + "deg)";
  }
  flipBtn.addEventListener("click", function () { flipped = !flipped; fit(); });
  window.addEventListener("resize", fit);
  window.addEventListener("orientationchange", fit);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", fit);
  /* watchdog: refit if the viewport changed without a resize event
     (rotation, in-app browser chrome showing/hiding) */
  var watchTick = 0;
  (function watch() {
    var vp = viewportSize();
    if (Math.abs(vp.w - lastVW) > 1 || Math.abs(vp.h - lastVH) > 1 ||
        (++watchTick % 30 === 0 && Math.abs(bottomPad() - lastBP) > 1)) fit();
    requestAnimationFrame(watch);
  })();
  fit();

  /* ---------- window close / reopen ---------- */
  var win = $("window"), launcher = $("launcher");
  $("closeBtn").addEventListener("click", function () {
    win.classList.add("closing");
    setTimeout(function () {
      stageWrap.style.display = "none";
      launcher.style.display = "flex";
    }, 320);
  });
  launcher.addEventListener("click", function () {
    launcher.style.display = "none";
    stageWrap.style.display = "block";
    fit();
    requestAnimationFrame(function () { win.classList.remove("closing"); });
  });

  /* ---------- clock (Japanese date) ---------- */
  var WEEK = ["日","月","火","水","木","金","土"];
  function tickClock() {
    var d = new Date();
    var t = d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0");
    $("clock").textContent = t;
    $("dateLine").textContent = d.getFullYear() + "年" + (d.getMonth() + 1) + "月" +
      d.getDate() + "日（" + WEEK[d.getDay()] + "）";
    $("menuDate").textContent = (d.getMonth() + 1) + "月" + d.getDate() + "日（" +
      WEEK[d.getDay()] + "）" + t;
  }
  tickClock(); setInterval(tickClock, 10000);

  /* ---------- toast ---------- */
  var toast = $("toast"), toastTimer = 0;
  function say(text) {
    toast.innerHTML = '<svg width="19" height="14" viewBox="0 0 24 18" style="vertical-align:-2px" aria-hidden="true">' +
      '<path d="M2 11c3-5 9-7 14-5l4-3-1 5c1 4-3 8-8 8-4 0-8-2-9-5Z" fill="#7ee8fa"/>' +
      '<circle cx="8" cy="10" r="1.3" fill="#16305e"/></svg> ' + text;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2600);
  }

  /* ---------- clay-style chibi mascot icons (hand-drawn SVG) ---------- */
  var uid = 0;
  function face(cx, cy, s, dark) {
    var eye = dark || "#33415e";
    return '<circle cx="' + (cx - 6 * s) + '" cy="' + cy + '" r="' + 2.1 * s + '" fill="' + eye + '"/>' +
      '<circle cx="' + (cx + 6 * s) + '" cy="' + cy + '" r="' + 2.1 * s + '" fill="' + eye + '"/>' +
      '<path d="M' + (cx - 3 * s) + ' ' + (cy + 4.4 * s) + 'q' + 3 * s + ' ' + 3 * s + ' ' + 6 * s +
        ' 0" fill="none" stroke="' + eye + '" stroke-width="' + 1.7 * s + '" stroke-linecap="round"/>' +
      '<ellipse cx="' + (cx - 11 * s) + '" cy="' + (cy + 3.6 * s) + '" rx="' + 3.4 * s + '" ry="' + 2.1 * s +
        '" fill="#ffb3c8" opacity=".85"/>' +
      '<ellipse cx="' + (cx + 11 * s) + '" cy="' + (cy + 3.6 * s) + '" rx="' + 3.4 * s + '" ry="' + 2.1 * s +
        '" fill="#ffb3c8" opacity=".85"/>';
  }
  function clay(kind, c1, c2) {
    uid++;
    var g = "g" + uid;
    var head = '<svg width="100%" height="100%" viewBox="0 0 64 64" aria-hidden="true">' +
      '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0.6" y2="1">' +
      '<stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>' +
      '<rect x="2" y="2" width="60" height="60" rx="17" fill="url(#' + g + ')"/>' +
      '<ellipse cx="22" cy="13" rx="17" ry="8" fill="#ffffff" opacity=".38"/>';
    var body = "";
    if (kind === "folder") {
      body = '<path d="M13 24a4 4 0 0 1 4-4h9l4 5h17a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4Z" fill="#fff3d6"/>' +
        '<path d="M13 29h38v15a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4Z" fill="#ffe3a3"/>' + face(32, 37, 0.95);
    } else if (kind === "photo") {
      body = '<rect x="13" y="15" width="38" height="34" rx="6" fill="#ffffff"/>' +
        '<circle cx="24" cy="25" r="4.5" fill="#ffb340"/>' +
        '<path d="M15 47l11-12 7 7 6-6 10 11Z" fill="#5ec98a"/>' + face(24, 24, 0.55);
    } else if (kind === "music") {
      body = '<path d="M27 44V20l20-4v22" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="21" cy="45" r="7" fill="#fff"/><circle cx="41" cy="39" r="7" fill="#fff"/>' + face(21, 44, 0.6);
    } else if (kind === "mail") {
      body = '<rect x="12" y="19" width="40" height="28" rx="7" fill="#ffffff"/>' +
        '<path d="M14 23l18 13 18-13" fill="none" stroke="#7db8f0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
        face(32, 38, 0.8);
    } else if (kind === "gear") {
      var teeth = "";
      for (var i = 0; i < 8; i++) {
        teeth += '<rect x="29" y="11" width="6" height="11" rx="3" fill="#ffffff" transform="rotate(' +
          (i * 45) + ' 32 32)"/>';
      }
      body = teeth + '<circle cx="32" cy="32" r="14.5" fill="#ffffff"/>' +
        '<circle cx="32" cy="32" r="8" fill="#cfd6ff"/>' + face(32, 31, 0.62);
    } else if (kind === "trash") {
      body = '<path d="M19 21h26l-2.4 27a4 4 0 0 1-4 3.6H25.4a4 4 0 0 1-4-3.6Z" fill="#f4f7fb"/>' +
        '<rect x="15" y="16" width="34" height="6" rx="3" fill="#c9d4e6"/>' +
        '<rect x="26" y="11" width="12" height="6" rx="3" fill="#c9d4e6"/>' + face(32, 34, 0.85);
    } else if (kind === "whale") {
      body = '<path d="M10 38c5-11 16-16 27-13l9-7-2 11c2 8-5 17-16 17-9 0-16-3-18-8Z" fill="#ffffff"/>' +
        '<path d="M14 42c6 3 16 3 23-2-2 4-7 6-12 6-5 0-9-1-11-4Z" fill="#bfe6ff"/>' +
        '<circle cx="23" cy="35" r="2.4" fill="#33415e"/>' +
        '<path d="M27 40q3 2.6 6 0" fill="none" stroke="#33415e" stroke-width="1.8" stroke-linecap="round"/>' +
        '<ellipse cx="17" cy="40" rx="3.6" ry="2.2" fill="#ffb3c8"/>' +
        '<path d="M30 22c0-4 3-6 6-7M34 22c1-4 4-5 7-5" fill="none" stroke="#dff4ff" stroke-width="3" stroke-linecap="round"/>';
    } else if (kind === "browser") {
      body = '<circle cx="32" cy="32" r="19" fill="#ffffff"/>' +
        '<path d="M41 23l-4.5 11.5L25 39l4.5-11.5Z" fill="#4da3ff"/>' +
        '<circle cx="32" cy="32" r="3" fill="#ffb340"/>';
    } else if (kind === "chat") {
      body = '<path d="M14 17h36a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H27l-11 9v-9h-2a5 5 0 0 1-5-5V22a5 5 0 0 1 5-5Z" fill="#ffffff" transform="translate(-2 -1)"/>' +
        face(32, 30, 1);
    } else if (kind === "calendar") {
      body = '<rect x="13" y="15" width="38" height="36" rx="7" fill="#ffffff"/>' +
        '<path d="M13 22a7 7 0 0 1 7-7h24a7 7 0 0 1 7 7v5H13Z" fill="#ff7d9c"/>' +
        '<text x="32" y="46" font-size="19" font-weight="800" fill="#33415e" text-anchor="middle" font-family="inherit">' +
        new Date().getDate() + "</text>";
    } else if (kind === "safari") {
      var ticks = "";
      for (var t = 0; t < 12; t++) {
        var long = t % 3 === 0;
        ticks += '<path d="M32 ' + (long ? 15.5 : 17) + 'v' + (long ? 4 : 2.6) +
          '" stroke="#9fc6ee" stroke-width="2" stroke-linecap="round" transform="rotate(' +
          (t * 30) + ' 32 32)"/>';
      }
      body = '<circle cx="32" cy="32" r="19.5" fill="#ffffff"/>' + ticks +
        '<path d="M20.5 43.5 35.4 35.4 28.6 28.6Z" fill="#c9d9ec"/>' +
        '<path d="M43.5 20.5 35.4 35.4 28.6 28.6Z" fill="#ff5a4e"/>' +
        '<circle cx="32" cy="32" r="2.6" fill="#ffffff" stroke="#b9cfe6" stroke-width="1.4"/>';
    } else if (kind === "files") {
      body = '<path d="M13 24a4 4 0 0 1 4-4h9l4 5h17a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4Z" fill="#2f8fe0"/>' +
        '<path d="M13 29h38v15a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4Z" fill="#62b6f2"/>' + face(32, 37, 0.95, "#ffffff");
    } else if (kind === "claude") {
      var rays = "";
      for (var r = 0; r < 12; r++) {
        var len = r % 2 === 0 ? 17.5 : 14.5;
        rays += '<path d="M32 32 29.6 ' + (32 - len + 3.5) + 'Q32 ' + (32 - len) +
          ' 34.4 ' + (32 - len + 3.5) + 'Z" fill="#d97757" transform="rotate(' +
          (r * 30 + 8) + ' 32 32)"/>';
      }
      body = rays + '<circle cx="32" cy="32" r="4.6" fill="#d97757"/>' +
        '<ellipse cx="30.4" cy="30.2" rx="1.7" ry="1.1" fill="#ffffff" opacity=".5"/>';
    } else if (kind === "spotify") {
      body = '<circle cx="32" cy="32" r="19" fill="#1db954"/>' +
        '<ellipse cx="25" cy="20" rx="9" ry="5" fill="#ffffff" opacity=".35"/>' +
        '<path d="M21 27.5q11-4.4 22 0M22.5 33.5q9.5-3.8 19 0M24 39.2q8-3.2 16 0" fill="none" ' +
        'stroke="#ffffff" stroke-width="3.6" stroke-linecap="round"/>';
    } else if (kind === "note") {
      body = '<rect x="16" y="13" width="32" height="38" rx="6" fill="#fffbe8"/>' +
        '<path d="M16 19a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v4H16Z" fill="#ffd93b"/>' +
        '<path d="M23 31h18M23 38h13" stroke="#d9c98a" stroke-width="3.4" stroke-linecap="round"/>' +
        face(38, 43, 0.55);
    }
    return head + body + "</svg>";
  }

  /* Dock apps are plain anchors (target="_blank"), no JS navigation —
     the host app's external-link handling receives a normal new-window
     link request. Inside the Muse app, app-scheme links other than
     https are blocked, so Mail (message://, inbox) and Files
     (shareddocuments://) only launch when this page is opened in
     Safari or from the iPad home screen; Safari itself is a plain
     https link, which opens in the Safari app from there. The toast
     explains this when a tap stays on this page. */
  var DOCK = [
    { name: "Safari", kind: "safari", c: ["#7cc7ff", "#2b7de0"],
      href: "https://www.google.com",
      fallback: "Safariアプリで開くには、このホーム画面をSafariで開いてください" },
    { name: "メール", kind: "mail", c: ["#6db9ff", "#2470d8"],
      href: "message://",
      fallback: "メールアプリが開かない場合は、このホーム画面をSafariで開いてからお試しください" },
    { name: "Spotify", kind: "spotify", c: ["#c9f5d6", "#7fe0a8"],
      href: "https://open.spotify.com/",
      fallback: "Spotifyが開かない場合は、こちらからWebで開けます",
      fallbackUrl: "https://open.spotify.com/", fallbackLabel: "Webプレーヤーを開く" },
    { name: "ファイル", kind: "files", c: ["#ffffff", "#dceefb"],
      href: "shareddocuments://",
      fallback: "ファイルアプリが開かない場合は、このホーム画面をSafariで開いてからお試しください" },
    { name: "Claude", kind: "claude", c: ["#fff4e8", "#ffd9bd"],
      href: "https://claude.ai/new",
      fallback: "Claudeが開かない場合は、こちらからWebで開けます",
      fallbackUrl: "https://claude.ai/", fallbackLabel: "ClaudeをWebで開く" }
  ];
  function tileHTML(app) {
    return '<span class="tile">' + clay(app.kind, app.c[0], app.c[1]) + "</span>";
  }

  /* ---------- app-launch fallback toast ----------
     The dock anchors navigate normally (no JS interception). This only
     arms a timer: if we are still on this page ~1.5s after the tap, the
     app/external link presumably did not open, so show the fallback.
     Losing focus or being backgrounded means something did open. */
  var launchToast = $("launchToast"), launchToastTimer = 0;
  var pendingLaunch = null;
  function hideLaunchToast() {
    launchToast.classList.remove("show");
    clearTimeout(launchToastTimer);
  }
  function cancelPendingLaunch() {
    if (pendingLaunch) { clearTimeout(pendingLaunch.timer); pendingLaunch = null; }
  }
  function showLaunchToast(app) {
    toast.classList.remove("show");
    launchToast.innerHTML = "";
    var text = document.createElement("span");
    text.className = "lt-text";
    text.textContent = app.fallback;
    launchToast.appendChild(text);
    if (app.fallbackUrl) {
      var link = document.createElement("a");
      link.href = app.fallbackUrl;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = app.fallbackLabel;
      link.addEventListener("click", hideLaunchToast);
      launchToast.appendChild(link);
    }
    var close = document.createElement("button");
    close.type = "button";
    close.className = "lt-close";
    close.setAttribute("aria-label", "案内を閉じる");
    close.textContent = "✕";
    close.addEventListener("click", hideLaunchToast);
    launchToast.appendChild(close);
    launchToast.classList.add("show");
    clearTimeout(launchToastTimer);
    launchToastTimer = setTimeout(hideLaunchToast, 9000);
  }
  function armLaunchToast(app, el) {
    if (el && el.classList.contains("dock-app")) {
      el.classList.remove("bounce"); void el.offsetWidth; el.classList.add("bounce");
    }
    hideLaunchToast();
    toast.classList.remove("show");
    cancelPendingLaunch(); /* rapid re-taps only reset the toast timer */
    var pending = { app: app, timer: 0 };
    pending.timer = setTimeout(function () {
      if (pendingLaunch !== pending) return;
      pendingLaunch = null;
      if (document.visibilityState === "hidden" || !document.hasFocus()) return;
      showLaunchToast(app);
    }, 1500);
    pendingLaunch = pending;
  }
  window.addEventListener("blur", function () {
    cancelPendingLaunch(); /* something opened / took focus: no fallback */
    hideLaunchToast();
  });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState !== "hidden") return;
    cancelPendingLaunch();
    hideLaunchToast();
  });

  var dockEl = $("dock");
  DOCK.forEach(function (app) {
    var label = app.name + "を開く";
    var a = document.createElement("a");
    a.className = "dock-app";
    a.href = app.href;
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", label);
    a.title = label;
    a.innerHTML = '<span class="tip">' + label + "</span>" + tileHTML(app) +
      '<span class="run-dot off"></span>';
    a.addEventListener("click", function () { armLaunchToast(app, a); });
    dockEl.appendChild(a);
  });

  /* ---------- meal-prep widget (January 2027 schedule) ---------- */
  var MEALS = [
    { d: "2027-01-01", end: "2027-01-02", items: ["蒸し鶏", "豚汁", "なます"] },
    { d: "2027-01-03", end: "2027-01-05", items: ["照り焼き", "キーマ", "もやしナムル"] },
    { d: "2027-01-06", end: "2027-01-09", items: ["生姜焼き", "トマト煮", "ブロッコリーのごま和え"], note: "4日目は冷凍" },
    { d: "2027-01-10", end: "2027-01-12", items: ["タンドリー", "麻婆豆腐", "キャベツのコールスロー"] },
    { d: "2027-01-13", end: "2027-01-16", items: ["つくね", "サバ味噌", "切り干し大根"], note: "4日目は冷凍" },
    { d: "2027-01-17", end: "2027-01-19", items: ["ねぎ塩鶏", "豚キムチ", "きのこのマリネ"] },
    { d: "2027-01-20", end: "2027-01-23", items: ["親子煮", "サバカレー", "にんじんしりしり"], note: "4日目は冷凍" },
    { d: "2027-01-24", end: "2027-01-26", items: ["豚大根", "味噌マヨ鶏", "ほうれん草のおひたし"] },
    { d: "2027-01-27", end: "2027-01-31", items: ["そぼろ丼", "鶏白菜鍋", "もやしとにんじんのナムル"],
      period: "1/27〜1/30分", note: "1/31は冷凍の残りと卵と豆腐の雑炊" }
  ];
  var JP_WEEK = ["日", "月", "火", "水", "木", "金", "土"];
  function parseDay(s) {
    var p = s.split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function fmtDay(d) { return (d.getMonth() + 1) + "/" + d.getDate() + "（" + JP_WEEK[d.getDay()] + "）"; }
  function fmtShort(d) { return (d.getMonth() + 1) + "/" + d.getDate(); }
  function menuHTML(items) {
    return items.join('<span class="sep">・</span>');
  }
  var CART_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" ' +
    'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/>' +
    '<path d="M3 3h2l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h7.9a1.5 1.5 0 0 0 1.5-1.2L20 7H6"/></svg>';
  var POT_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" ' +
    'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 11h16v2a8 8 0 0 1-16 0Z"/>' +
    '<path d="M8 7c0-1.6 1.4-1.8 1.4-3.2M13 7c0-1.6 1.4-1.8 1.4-3.2"/></svg>';

  function renderMeal() {
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    MEALS.forEach(function (m) { m.start = parseDay(m.d); m.last = parseDay(m.end); });
    var current = null, nextPrep = null, nextShop = null;
    MEALS.forEach(function (m, i) {
      if (today >= m.start && today <= m.last) current = m;
      if (!nextPrep && m.start > today) nextPrep = m;
      if (i > 0 && !nextShop) {
        var remind = new Date(m.start.getFullYear(), m.start.getMonth(), m.start.getDate() - 1, 17, 50);
        if (remind > now) nextShop = { at: remind, forMeal: m };
      }
    });
    function relLabel(d) {
      var diff = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - today) / 86400000);
      if (diff === 0) return "今日";
      if (diff === 1) return "明日";
      return "あと" + diff + "日";
    }
    function periodOf(m) {
      return m.period || (fmtShort(m.start) + "〜" + fmtShort(m.last) + "分");
    }

    var html = "";
    var main = current || nextPrep;
    if (!main) {
      html = '<div class="done-msg">1月の作り置き完了</div>' +
        '<div class="done-sub">全9回、おつかれさまでした。2月の献立を立てたら、ここに表示します。</div>';
    } else {
      var label = current
        ? (today.getTime() === current.start.getTime()
            ? "今日 " + fmtDay(current.start)
            : "現在の回 " + fmtDay(current.start))
        : "次回 " + fmtDay(main.start);
      html = '<div class="now-label"><b>' + label + "</b><span>" + periodOf(main) + "</span></div>" +
        '<div class="menu">' + menuHTML(main.items) + "</div>" +
        (main.note ? '<div class="note">' + main.note + "</div>" : "");
      if (nextShop) {
        html += '<div class="meal-row"><span class="ic" style="background:linear-gradient(150deg,#ffb340,#f07f13)">' +
          CART_SVG + '</span><span class="meta"><b><span class="rel">' + relLabel(nextShop.at) + "</span> " +
          fmtDay(nextShop.at) + ' 17:50</b><small>買い物リマインド（' +
          fmtShort(nextShop.forMeal.start) + "分）</small></span></div>";
      }
      if (nextPrep && nextPrep !== main) {
        html += '<div class="meal-row"><span class="ic" style="background:linear-gradient(150deg,#7ee8c8,#2fbf71)">' +
          POT_SVG + '</span><span class="meta"><b>次回 ' + fmtDay(nextPrep.start) + "</b><small>" +
          nextPrep.items.join("・") + (nextPrep.note ? "（" + nextPrep.note + "）" : "") +
          "</small></span></div>";
      }
      if (!nextShop && !(nextPrep && nextPrep !== main)) {
        var remain = Math.round((main.last - today) / 86400000);
        html += '<div class="meal-row"><span class="ic" style="background:linear-gradient(150deg,#7ee8c8,#2fbf71)">' +
          POT_SVG + '</span><span class="meta"><b>1月末まで ' +
          (remain > 0 ? "あと" + remain + "日" : "今日が最終日") +
          "</b><small>最後の回です。冷凍の残りまで使い切りましょう</small></span></div>";
      }
    }
    $("mealBody").innerHTML = html;

    /* menubar: next shopping reminder, else current menu */
    $("menuMeal").innerHTML = nextShop
      ? "<small>買い物</small>" + fmtDay(nextShop.at) + " 17:50"
      : (main ? "<small>作り置き</small>" + main.items[0] + "ほか"
              : "<small>作り置き</small>1月完了");

    /* notification panel: meal-prep facts computed from the device
       date/time only (no fixed demo notices). Rebuilt on every
       renderMeal() call, which runs on load, every minute, and when
       the page becomes visible / is shown again / regains focus. */
    function noteText(m) {
      if (!m.note) return "";
      return m.note === "4日目は冷凍" ? "4日目分は作り置き日に冷凍" : m.note;
    }
    function card(icon, grad, title, body, time) {
      return '<div class="notif"><span class="ic" style="background:' + grad + '">' +
        icon + '</span><div style="flex:1;min-width:0"><b class="white">' + title +
        "</b><p>" + body + "</p></div>" +
        (time ? "<time>" + time + "</time>" : "") + "</div>";
    }
    var POT_BIG = POT_SVG.replace('width="15" height="15"', 'width="19" height="19"');
    var CART_BIG = CART_SVG.replace('width="15" height="15"', 'width="19" height="19"');
    var cards = "";
    if (!main) {
      cards += card(POT_BIG, "linear-gradient(150deg,#7ee8c8,#2fbf71)",
        "1月の作り置きは終了しました",
        "全9回、おつかれさまでした。", "");
    } else {
      if (current) {
        var isPrepDay = today.getTime() === current.start.getTime();
        cards += card(POT_BIG, "linear-gradient(150deg,#7ee8c8,#2fbf71)",
          isPrepDay ? "今日は作り置き日" : "現在の回",
          fmtDay(current.start) + "の作り置き：" + current.items.join("・") +
            "（" + periodOf(current) +
            (noteText(current) ? "、" + noteText(current) : "") + "）",
          isPrepDay ? "今日" : fmtShort(current.start));
      }
      if (nextShop) {
        cards += card(CART_BIG, "linear-gradient(150deg,#ffb340,#f07f13)",
          "次の買い物リマインド",
          relLabel(nextShop.at) + " " + fmtDay(nextShop.at) + " 17:50に、" +
            fmtDay(nextShop.forMeal.start) + "の作り置き（" +
            nextShop.forMeal.items.join("・") + "）分の買い物です。",
          relLabel(nextShop.at));
      } else {
        cards += card(CART_BIG, "linear-gradient(150deg,#ffb340,#f07f13)",
          "買い物リマインド",
          "今月の買い物リマインドはすべて終わりました。", "");
      }
      if (nextPrep) {
        cards += card(POT_BIG, "linear-gradient(150deg,#8fd0ff,#3a7bd5)",
          "次回の作り置き",
          fmtDay(nextPrep.start) + "：" + nextPrep.items.join("・") +
            "（" + periodOf(nextPrep) +
            (noteText(nextPrep) ? "、" + noteText(nextPrep) : "") + "）",
          relLabel(nextPrep.start));
      } else if (current) {
        cards += card(POT_BIG, "linear-gradient(150deg,#8fd0ff,#3a7bd5)",
          "次回の作り置き",
          "今月はこの回が最終回です。", "最終回");
      }
    }
    $("notifBody").innerHTML = cards;
    $("notifUpdated").textContent = fmtDay(now) + " " + now.getHours() + ":" +
      String(now.getMinutes()).padStart(2, "0") + " 時点";

    /* bell dot only on a real prep day or shopping-reminder day */
    var prepToday = MEALS.some(function (m) {
      return m.start.getTime() === today.getTime();
    });
    var shopToday = MEALS.some(function (m, i) {
      if (i === 0) return false;
      var eve = new Date(m.start.getFullYear(), m.start.getMonth(), m.start.getDate() - 1);
      return eve.getTime() === today.getTime();
    });
    $("bellDot").style.display = (prepToday || shopToday) ? "" : "none";
  }
  /* ---------- info tab: weather / USD-JPY / AI usage (real data only) ----------
     Weather and FX come straight from keyless public APIs; the AI usage
     figure is read from usage.json sitting next to this page (updated
     externally a few times a day). Nothing here falls back to a demo or
     guessed value: a failed fetch shows 取得できませんでした with a retry. */
  var WEATHER_KEY = "muse-os-weather-place";
  var weatherPlace = null, weatherEditing = false, weatherError = "";
  try {
    var savedPlace = JSON.parse(localStorage.getItem(WEATHER_KEY) || "null");
    if (savedPlace && isFinite(savedPlace.lat) && isFinite(savedPlace.lon)) {
      weatherPlace = savedPlace;
    }
  } catch (e) { weatherPlace = null; }
  var infoFetchedAt = { weather: 0, fx: 0, usage: 0 };
  var infoLoading = { weather: false, fx: false, usage: false };
  var INFO_TTL = { weather: 15 * 60000, fx: 60 * 60000, usage: 5 * 60000 };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtDateTime(d) {
    return (d.getMonth() + 1) + "月" + d.getDate() + "日 " + d.getHours() + ":" +
      String(d.getMinutes()).padStart(2, "0");
  }
  function fetchJSON(url) {
    var opts = { cache: "no-store" };
    var timer = 0;
    if (window.AbortController) {
      var ctl = new AbortController();
      opts.signal = ctl.signal;
      timer = setTimeout(function () { ctl.abort(); }, 12000);
    }
    return fetch(url, opts).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }, function (err) { clearTimeout(timer); throw err; });
  }
  function infoErrorHTML(kind) {
    return '<div class="info-error">取得できませんでした<br>' +
      '<button type="button" class="info-btn" data-retry="' + kind + '">再試行</button></div>';
  }

  /* ----- weather (Open-Meteo) ----- */
  var WMO = {
    0: "快晴", 1: "晴れ", 2: "晴れ時々曇り", 3: "曇り",
    45: "霧", 48: "霧（着氷性）",
    51: "弱い霧雨", 53: "霧雨", 55: "強い霧雨",
    56: "弱い着氷性の霧雨", 57: "着氷性の霧雨",
    61: "弱い雨", 63: "雨", 65: "強い雨",
    66: "弱い着氷性の雨", 67: "着氷性の雨",
    71: "弱い雪", 73: "雪", 75: "強い雪", 77: "霧雪",
    80: "弱いにわか雨", 81: "にわか雨", 82: "激しいにわか雨",
    85: "弱いにわか雪", 86: "にわか雪",
    95: "雷雨", 96: "ひょうを伴う雷雨", 99: "激しいひょうを伴う雷雨"
  };
  function placeLabel(p) {
    return p.name + (p.admin1 && p.admin1 !== p.name ? "（" + p.admin1 + "）" : "");
  }
  function renderWeatherForm(message) {
    $("weatherCard").innerHTML =
      '<div class="ic-head"><b>天気</b></div>' +
      "<p>" + (weatherPlace
        ? "表示する都市を変更できます。"
        : "都市名を入力すると、その場所の天気を表示します。") + "</p>" +
      (message ? '<div class="info-warn">' + esc(message) + "</div>" : "") +
      '<form class="weather-form" id="weatherForm">' +
      '<input type="text" id="weatherCity" placeholder="例：東京" autocomplete="off" ' +
      'value="' + (weatherPlace ? esc(weatherPlace.name) : "") + '" />' +
      '<button type="submit" class="info-btn primary">保存</button></form>' +
      (weatherPlace
        ? '<button type="button" class="info-link-btn" data-weather-cancel="1">キャンセル</button>'
        : "") +
      '<div class="info-src">天気: Open-Meteo</div>';
    var form = $("weatherForm");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      saveWeatherCity($("weatherCity").value.trim());
    });
  }
  function saveWeatherCity(city) {
    if (!city) { renderWeatherForm("都市名を入力してください。"); return; }
    $("weatherCard").innerHTML =
      '<div class="ic-head"><b>天気</b></div><p>「' + esc(city) + '」を検索しています…</p>';
    /* The geocoder matches full names (東京都, 大阪市), so a bare 東京 or
       大阪 finds nothing: retry with 市・都・府・県・区・町・村 appended. */
    var attempts = [city];
    if (!/[都道府県市区町村]$/.test(city)) {
      ["市", "都", "府", "県", "区", "町", "村"].forEach(function (suffix) {
        attempts.push(city + suffix);
      });
    }
    function search(i) {
      var url = "https://geocoding-api.open-meteo.com/v1/search?name=" +
        encodeURIComponent(attempts[i]) + "&count=5&language=ja&format=json";
      return fetchJSON(url).then(function (data) {
        var results = (data && data.results) || [];
        if (!results.length && i + 1 < attempts.length) return search(i + 1);
        return results;
      });
    }
    search(0).then(function (results) {
      if (!results.length) {
        weatherEditing = true;
        renderWeatherForm("「" + city + "」が見つかりませんでした。別の表記でお試しください。");
        return;
      }
      var hit = results.filter(function (r) { return r.country_code === "JP"; })[0] ||
        results[0];
      weatherPlace = {
        name: hit.name, admin1: hit.admin1 || "",
        lat: hit.latitude, lon: hit.longitude
      };
      try { localStorage.setItem(WEATHER_KEY, JSON.stringify(weatherPlace)); } catch (e) {}
      weatherEditing = false;
      infoFetchedAt.weather = 0;
      fetchWeather();
    }).catch(function () {
      weatherEditing = true;
      renderWeatherForm("取得できませんでした。通信環境を確認して、もう一度お試しください。");
    });
  }
  function renderWeatherLoading() {
    $("weatherCard").innerHTML =
      '<div class="ic-head"><b>天気</b><span class="ic-sub">' +
      esc(placeLabel(weatherPlace)) + '</span></div><p>取得しています…</p>';
  }
  function fetchWeather() {
    if (!weatherPlace || infoLoading.weather) return;
    infoLoading.weather = true;
    if (!weatherEditing) renderWeatherLoading();
    var url = "https://api.open-meteo.com/v1/forecast?latitude=" + weatherPlace.lat +
      "&longitude=" + weatherPlace.lon +
      "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
      "&timezone=auto&forecast_days=1";
    fetchJSON(url).then(function (data) {
      infoLoading.weather = false;
      infoFetchedAt.weather = Date.now();
      if (weatherEditing) return;
      var cur = data.current || {}, daily = data.daily || {};
      function num(v, digits) {
        return (v == null || !isFinite(v)) ? "—" : Number(v).toFixed(digits);
      }
      var precip = (daily.precipitation_probability_max || [])[0];
      $("weatherCard").innerHTML =
        '<div class="ic-head"><b>天気</b><span class="ic-sub">' +
        esc(placeLabel(weatherPlace)) +
        '<button type="button" class="info-link-btn" data-weather-change="1">変更</button>' +
        "</span></div>" +
        '<div class="big">' + esc(WMO[cur.weather_code] || "—") + " " +
        num(cur.temperature_2m, 1) + "<small>℃</small></div>" +
        '<div class="info-grid">' +
        "<span>体感温度 <b>" + num(cur.apparent_temperature, 1) + "℃</b></span>" +
        "<span>今日の最高／最低 <b>" + num((daily.temperature_2m_max || [])[0], 1) +
          "℃／" + num((daily.temperature_2m_min || [])[0], 1) + "℃</b></span>" +
        "<span>降水確率 <b>" + (precip == null ? "—" : Math.round(precip) + "%") + "</b></span>" +
        "<span>湿度 <b>" + num(cur.relative_humidity_2m, 0) + "%</b></span>" +
        "<span>風速 <b>" + num(cur.wind_speed_10m, 1) + " km/h</b></span>" +
        "<span>取得時刻 <b>" + fmtDateTime(new Date()) + "</b></span>" +
        "</div>" +
        '<div class="info-src">天気: Open-Meteo</div>';
    }).catch(function () {
      infoLoading.weather = false;
      if (weatherEditing) return;
      $("weatherCard").innerHTML =
        '<div class="ic-head"><b>天気</b><span class="ic-sub">' +
        esc(placeLabel(weatherPlace)) +
        '<button type="button" class="info-link-btn" data-weather-change="1">変更</button>' +
        "</span></div>" + infoErrorHTML("weather") +
        '<div class="info-src">天気: Open-Meteo</div>';
    });
  }

  /* ----- USD/JPY (Frankfurter) ----- */
  function fetchFx() {
    if (infoLoading.fx) return;
    infoLoading.fx = true;
    if (!infoFetchedAt.fx) {
      $("fxCard").innerHTML =
        '<div class="ic-head"><b>ドル円</b></div><p>取得しています…</p>';
    }
    fetchJSON("https://api.frankfurter.dev/v1/latest?base=USD&symbols=JPY")
      .then(function (data) {
        infoLoading.fx = false;
        infoFetchedAt.fx = Date.now();
        var rate = data && data.rates && data.rates.JPY;
        if (!isFinite(rate)) throw new Error("no rate");
        var dateLabel = "";
        if (data.date) {
          var p = String(data.date).split("-");
          if (p.length === 3) dateLabel = (+p[1]) + "月" + (+p[2]) + "日の参考レート";
        }
        $("fxCard").innerHTML =
          '<div class="ic-head"><b>ドル円</b>' +
          (dateLabel ? '<span class="ic-sub">' + esc(dateLabel) + "</span>" : "") +
          "</div>" +
          '<div class="big">1ドル = ' + Number(rate).toFixed(2) + "<small>円</small></div>" +
          '<div class="info-src">為替: Frankfurter（参考レート）</div>';
      }).catch(function () {
        infoLoading.fx = false;
        $("fxCard").innerHTML =
          '<div class="ic-head"><b>ドル円</b></div>' + infoErrorHTML("fx") +
          '<div class="info-src">為替: Frankfurter（参考レート）</div>';
      });
  }

  /* ----- AI usage (usage.json next to this page) ----- */
  function fetchUsage() {
    if (infoLoading.usage) return;
    infoLoading.usage = true;
    if (!infoFetchedAt.usage) {
      $("usageCard").innerHTML =
        '<div class="ic-head"><b>AI利用枠</b></div><p>取得しています…</p>';
    }
    fetchJSON("./usage.json?t=" + Date.now()).then(function (data) {
      infoLoading.usage = false;
      infoFetchedAt.usage = Date.now();
      var used = Number(data && data.used_percent);
      if (!isFinite(used)) throw new Error("no usage");
      used = Math.max(0, Math.min(100, used));
      var remaining = Number(data.remaining_percent);
      if (!isFinite(remaining)) remaining = 100 - used;
      remaining = Math.max(0, Math.min(100, remaining));
      var reset = data.reset_at ? new Date(data.reset_at) : null;
      var updated = data.updated_at ? new Date(data.updated_at) : null;
      var stale = updated && !isNaN(updated) &&
        (Date.now() - updated.getTime() > 12 * 3600000);
      $("usageCard").innerHTML =
        '<div class="ic-head"><b>AI利用枠</b>' +
        (updated && !isNaN(updated)
          ? '<span class="ic-sub">最終更新 ' + fmtDateTime(updated) + "</span>" : "") +
        "</div>" +
        '<div class="usage-bar" aria-hidden="true"><i style="width:' + used + '%"></i></div>' +
        "<p>使用率 <b>" + Math.round(used) + "%</b>・残り <b>" +
        Math.round(remaining) + "%</b>" +
        (reset && !isNaN(reset) ? "<br>リセット " + fmtDateTime(reset) : "") + "</p>" +
        (stale ? '<div class="info-warn">更新が古い可能性があります</div>' : "");
    }).catch(function () {
      infoLoading.usage = false;
      $("usageCard").innerHTML =
        '<div class="ic-head"><b>AI利用枠</b></div>' + infoErrorHTML("usage");
    });
  }

  /* Refresh only what is stale (weather 15min / FX 1h / usage 5min);
     the manual 更新 button forces everything. */
  function refreshInfo(force) {
    var now = Date.now();
    if (weatherPlace && !weatherEditing &&
        (force || now - infoFetchedAt.weather > INFO_TTL.weather)) fetchWeather();
    if (force || now - infoFetchedAt.fx > INFO_TTL.fx) fetchFx();
    if (force || now - infoFetchedAt.usage > INFO_TTL.usage) fetchUsage();
  }
  if (weatherPlace) renderWeatherLoading(); else renderWeatherForm("");
  $("fxCard").innerHTML =
    '<div class="ic-head"><b>ドル円</b></div><p>取得しています…</p>';
  $("usageCard").innerHTML =
    '<div class="ic-head"><b>AI利用枠</b></div><p>取得しています…</p>';
  $("infoRefresh").addEventListener("click", function () { refreshInfo(true); });
  $("infoBody").addEventListener("click", function (e) {
    var retry = e.target.closest("[data-retry]");
    if (retry) {
      var kind = retry.dataset.retry;
      if (kind === "weather") fetchWeather();
      else if (kind === "fx") fetchFx();
      else if (kind === "usage") fetchUsage();
      return;
    }
    if (e.target.closest("[data-weather-change]")) {
      weatherEditing = true;
      renderWeatherForm("");
      var input = $("weatherCity");
      if (input) { input.focus(); input.select(); }
      return;
    }
    if (e.target.closest("[data-weather-cancel]")) {
      weatherEditing = false;
      infoFetchedAt.weather = 0;
      fetchWeather();
    }
  });

  /* tabs: 作り置き / 情報 */
  var tabMeal = $("tabMeal"), tabInfo = $("tabInfo");
  function selectTab(info) {
    tabMeal.setAttribute("aria-selected", info ? "false" : "true");
    tabInfo.setAttribute("aria-selected", info ? "true" : "false");
    $("notifBody").hidden = info;
    $("infoBody").hidden = !info;
    if (info) refreshInfo(false);
  }
  tabMeal.addEventListener("click", function () { selectTab(false); });
  tabInfo.addEventListener("click", function () { selectTab(true); });

  /* Recompute everything date-based from the device clock: on load,
     every minute while open, and whenever a page kept in the
     background (e.g. opened from the home screen) is shown again.
     The info tab re-fetches on the same occasions, throttled by
     refreshInfo's per-item TTLs. */
  function refreshDateViews() { tickClock(); renderMeal(); refreshInfo(false); }
  refreshDateViews();
  setInterval(refreshDateViews, 60000);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") refreshDateViews();
  });
  window.addEventListener("pageshow", refreshDateViews);
  window.addEventListener("focus", refreshDateViews);

  /* ---------- wallpapers: presets, crossfade, file, drag & drop ---------- */
  var WALLS = [
    { id: "welcome", name: "お出迎え", src: "assets/wallpapers/welcome.svg", thumb: "assets/wallpapers/thumbs/welcome.svg", line: "おかえりなさい。待ってましたよ" },
    { id: "teatime", name: "お茶の時間", src: "assets/wallpapers/teatime.svg", thumb: "assets/wallpapers/thumbs/teatime.svg", line: "お茶を淹れました。少し休んでくださいね" },
    { id: "reading", name: "読書", src: "assets/wallpapers/reading.svg", thumb: "assets/wallpapers/thumbs/reading.svg", line: "この本、続きが気になって…一緒に読みますか" },
    { id: "afterrain", name: "雨上がり", src: "assets/wallpapers/afterrain.svg", thumb: "assets/wallpapers/thumbs/afterrain.svg", line: "雨が上がりましたね。空がきれいです" },
    { id: "sakura", name: "桜並木", src: "assets/wallpapers/sakura.svg", thumb: "assets/wallpapers/thumbs/sakura.svg", line: "桜が満開です。一緒に歩きませんか" },
    { id: "seaside", name: "海辺", src: "assets/wallpapers/seaside.svg", thumb: "assets/wallpapers/thumbs/seaside.svg", line: "海風が気持ちいいですね。波の音が聞こえます" },
    { id: "autumn", name: "紅葉", src: "assets/wallpapers/autumn.svg", thumb: "assets/wallpapers/thumbs/autumn.svg", line: "紅葉がきれいに色づきましたね" },
    { id: "snow", name: "雪の夜", src: "assets/wallpapers/snow.svg", thumb: "assets/wallpapers/thumbs/snow.svg", line: "雪が降ってきました。暖かくしてくださいね" }
  ];
  /* Wallpapers load on selection; only the initial one is preloaded. */
  var wallA = $("wallA"), wallB = $("wallB"), frontIsA = true, currentWall = "welcome";
  function setWallpaper(src, name) {
    var back = frontIsA ? wallB : wallA, front = frontIsA ? wallA : wallB;
    var done = function () {
      back.classList.add("on"); front.classList.remove("on");
      frontIsA = !frontIsA;
    };
    if (back.getAttribute("src") === src) { done(); return; }
    back.onload = done;
    back.src = src;
    if (back.complete && back.naturalWidth) done();
  }
  var wallMenu = $("wallMenu");
  function renderWallMenu() {
    wallMenu.innerHTML = WALLS.map(function (w) {
      return '<button type="button" data-wall="' + w.id + '">' +
        '<span class="check">' + (currentWall === w.id ? "✓" : "") + "</span>" +
        '<img class="thumb" loading="lazy" decoding="async" src="' + (w.thumb || w.src) + '" alt="" />' + w.name + "</button>";
    }).join("") + '<hr /><button type="button" id="wallFileBtn">' +
      '<span class="check"></span>ファイルから画像を選択…</button>' +
      '<div class="dd-note">画像をデスクトップに直接ドラッグすることもできます</div>';
    wallMenu.querySelectorAll("[data-wall]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var w = WALLS.filter(function (x) { return x.id === btn.dataset.wall; })[0];
        currentWall = w.id;
        setWallpaper(w.src, w.name);
        renderWallMenu();
        closePanels(); say(w.line);
      });
    });
    $("wallFileBtn").addEventListener("click", function () {
      closePanels(); $("wallFile").click();
    });
  }
  /* ---------- storage / upload simulation ---------- */
  var totalBytes = 0, fileCount = 1;
  function fmtBytes(n) {
    if (n <= 0) return "0B";
    var units = ["B", "KB", "MB", "GB"], i = 0;
    while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
    return (i === 0 ? n : n.toFixed(n >= 100 ? 0 : 1)) + units[i];
  }
  function renderStorage() {
    var text = fmtBytes(totalBytes) + " / 75GB";
    var count = fileCount + "ファイル";
    $("storageText").textContent = text;
    $("fileCount").textContent = count;
    $("uploadSub").textContent = "使用中 " + text + "・" + count;
    var pct = Math.max(1.5, Math.min(100, totalBytes / (75 * 1024 * 1024 * 1024) * 100));
    $("storageBar").style.width = pct + "%";
  }
  function addFiles(files) {
    if (!files.length) return;
    var panel = $("uploadPanel"), list = $("uploadList");
    panel.classList.add("open");
    files.forEach(function (file) {
      totalBytes += file.size; fileCount++;
      var item = document.createElement("div");
      item.className = "up-item";
      var isImg = file.type.indexOf("image/") === 0;
      var ext = (file.name.split(".").pop() || "ファイル").slice(0, 4).toUpperCase();
      item.innerHTML = (isImg
          ? '<img alt="" />'
          : '<span class="file-ic">' + ext + "</span>") +
        '<span class="meta"><span class="fname"></span><br>' +
        '<span class="fsize">' + fmtBytes(file.size) + ' · 保存中…</span>' +
        '<span class="up-bar"><i></i></span></span><span class="done"></span>';
      item.querySelector(".fname").textContent = file.name;
      if (isImg) item.querySelector("img").src = URL.createObjectURL(file);
      list.insertBefore(item, list.firstChild);
      while (list.children.length > 5) list.removeChild(list.lastChild);
      requestAnimationFrame(function () {
        item.querySelector(".up-bar i").style.width = "100%";
      });
      setTimeout(function () {
        item.querySelector(".fsize").textContent = fmtBytes(file.size) + " · 75GBスペースに保存しました";
        item.querySelector(".done").textContent = "✓";
      }, 950);
    });
    renderStorage();
  }
  $("uploadClose").addEventListener("click", function () {
    $("uploadPanel").classList.remove("open");
  });
  renderStorage();

  function setWallpaperFromFile(file) {
    var url = URL.createObjectURL(file);
    currentWall = "custom";
    setWallpaper(url, "カスタム壁紙");
    renderWallMenu();
    say("新しい壁紙に変更しました。素敵ですね");
  }
  $("wallFile").addEventListener("change", function (e) {
    var f = e.target.files[0];
    if (f) { setWallpaperFromFile(f); addFiles([f]); }
    e.target.value = "";
  });
  $("uploadFile").addEventListener("change", function (e) {
    var files = Array.prototype.slice.call(e.target.files);
    if (files.length) { addFiles(files); say("ファイルを75GBスペースに保存しました"); }
    e.target.value = "";
  });

  var desktop = $("desktop"), dragDepth = 0;
  window.addEventListener("dragenter", function (e) {
    e.preventDefault(); dragDepth++; desktop.classList.add("dragging");
  });
  window.addEventListener("dragover", function (e) { e.preventDefault(); });
  window.addEventListener("dragleave", function () {
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) desktop.classList.remove("dragging");
  });
  window.addEventListener("drop", function (e) {
    e.preventDefault(); dragDepth = 0; desktop.classList.remove("dragging");
    var files = e.dataTransfer ? Array.prototype.slice.call(e.dataTransfer.files) : [];
    if (!files.length) return;
    var img = files.filter(function (f) { return f.type.indexOf("image/") === 0; })[0];
    if (img) setWallpaperFromFile(img);
    addFiles(files);
    if (!img) say("ファイルを75GBスペースに保存しました");
  });

  /* ---------- menus & notification panel ---------- */
  var menuBtns = document.querySelectorAll("[data-menu]");
  var notifPanel = $("notifPanel"), bellBtn = $("bellBtn");
  function closePanels() {
    menuBtns.forEach(function (btn) {
      $(btn.dataset.menu).classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    });
    notifPanel.classList.remove("open");
    bellBtn.setAttribute("aria-expanded", "false");
  }
  menuBtns.forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var panel = $(btn.dataset.menu);
      var wasOpen = panel.classList.contains("open");
      closePanels();
      if (!wasOpen) {
        if (btn.dataset.menu === "wallMenu") renderWallMenu();
        panel.style.left = Math.max(8, btn.offsetLeft - 6) + "px";
        panel.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });
  var launcherMenu = $("launcherMenu");
  launcherMenu.innerHTML = DOCK.map(function (app) {
    return '<a data-app="' + app.name + '" href="' + app.href +
      '" target="_blank" rel="noopener">' +
      '<span style="width:26px;height:26px;flex:none;display:block">' +
      clay(app.kind, app.c[0], app.c[1]) + "</span>" + app.name + "</a>";
  }).join("");
  launcherMenu.querySelectorAll("[data-app]").forEach(function (link) {
    link.addEventListener("click", function () {
      var app = DOCK.filter(function (a) { return a.name === link.dataset.app; })[0];
      closePanels(); armLaunchToast(app, link);
    });
  });
  $("uploadBtn").addEventListener("click", function () {
    closePanels(); $("uploadFile").click();
  });
  $("newFolderBtn").addEventListener("click", function () {
    closePanels(); say("新しいフォルダを作成しました。名前を付けてください");
  });
  $("helpBtn").addEventListener("click", function () {
    closePanels();
    say("下のドックからSafari・メール・Spotify・ファイル・Claudeを開けます");
  });
  bellBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    var wasOpen = notifPanel.classList.contains("open");
    closePanels();
    if (!wasOpen) {
      refreshDateViews(); /* never show a stale panel */
      notifPanel.classList.add("open");
      bellBtn.setAttribute("aria-expanded", "true");
    }
  });
  desktop.addEventListener("click", function (e) {
    if (!e.target.closest(".dropdown") && !e.target.closest("#notifPanel") &&
        !e.target.closest(".menubar")) closePanels();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closePanels();
  });

  setTimeout(function () { say("こんにちは！DeepSeekちゃんです。今日もそばにいますね"); }, 700);
})();
