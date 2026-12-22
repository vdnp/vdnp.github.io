/* Kar: teknik resim işaretleri (artı, yıldız, nokta) şeklinde taneler.
   Cilt çubuğunun (dar ekranda paftanın) üstünde kar birikir, pafta çevrilince dökülür.
   1 Aralık – 15 Ocak arası kendiliğinden açıktır; düğmeyle değiştirilir. */
window.Kar = (function () {
  var cv = document.getElementById('kar'), cx = cv.getContext('2d');
  var btn = document.getElementById('karBtn'), cilt = document.getElementById('cilt');
  var W = 0, H = 0, taneler = [], yigin = [], SUTUN = 4, TAVAN = 7;
  var acik = false, raf = 0, son = 0, renk = '#fff', cerceve = null;

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function tane(y) {
    var z = Math.random();
    return { x: rnd(0, W), y: y === undefined ? rnd(-H, H) : y, r: 1.4 + z * 4.2, v: 16 + z * 34, f: rnd(0, 6.28), s: rnd(6, 20), d: rnd(0, 3.14), w: rnd(-.5, .5), tur: z < .4 ? 0 : z < .72 ? 1 : 2, kon: Math.random() < .5 };
  }
  function boyut() {
    var d = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d;
    cx.setTransform(d, 0, 0, d, 0, 0);
    yigin = [];
    var n = Math.min(110, Math.round(W * H / 12000));
    taneler = []; while (n--) taneler.push(tane());
  }
  function sekil(p) {
    if (p.tur === 0) { cx.beginPath(); cx.arc(p.x, p.y, p.r * .6, 0, 7); cx.fill(); return; }
    var kol = p.tur === 1 ? 2 : 3, k, a, c, s;
    cx.beginPath();
    for (k = 0; k < kol; k++) {
      a = p.d + k * Math.PI / kol; c = Math.cos(a) * p.r; s = Math.sin(a) * p.r;
      cx.moveTo(p.x - c, p.y - s); cx.lineTo(p.x + c, p.y + s);
    }
    cx.stroke();
  }
  /* karın biriktiği raf: geniş ekranda cilt çubuğu, dar ekranda pafta */
  function rafKutusu(r) { return cilt.offsetWidth ? cilt.getBoundingClientRect() : r; }
  function kare(z) {
    raf = requestAnimationFrame(kare);
    var dt = Math.min(.05, (z - son) / 1000); son = z;
    cx.clearRect(0, 0, W, H);
    cx.fillStyle = cx.strokeStyle = renk; cx.lineWidth = 1.1;
    var r = cerceve && cerceve.getBoundingClientRect();
    if (r && (r.left > W || r.right < 0)) r = null;
    var u = rafKutusu(r);
    var adet = u ? Math.ceil(u.width / SUTUN) + 1 : 0;
    if (u && yigin.length !== adet) { yigin = []; for (var q = 0; q < adet; q++) yigin.push(0); }

    taneler.forEach(function (p, n) {
      var once = p.y;
      p.y += p.v * dt; p.d += p.w * dt;
      p.x += Math.sin(p.f + p.y / 60) * p.s * dt;
      if (u && p.kon && p.x > u.left && p.x < u.right) {
        var k = Math.round((p.x - u.left) / SUTUN), yer = u.top - yigin[k];
        if (once <= yer && p.y >= yer) {
          for (var j = -5; j <= 5; j++) if (yigin[k + j] !== undefined) yigin[k + j] = Math.min(TAVAN, yigin[k + j] + p.r * .22 * Math.exp(-j * j / 8));
          taneler[n] = tane(-8); return;
        }
      }
      if (p.y > H + 8) { if (p.gecici) { p.sil = 1; } else taneler[n] = tane(-8); return; }
      /* yazının üstünde soluk, masanın üstünde belirgin */
      cx.globalAlpha = r && p.x > r.left && p.x < r.right && p.y > r.top && p.y < r.bottom ? .3 : .85;
      sekil(p);
    });
    taneler = taneler.filter(function (p) { return !p.sil; });

    if (u) {
      cx.globalAlpha = .92;
      cx.beginPath(); cx.moveTo(u.left, u.top + 1);
      yigin.forEach(function (h, k) { cx.lineTo(Math.min(u.right, u.left + k * SUTUN), u.top + 1 - h); });
      cx.lineTo(u.right, u.top + 1); cx.closePath(); cx.fill();
    }
    cx.globalAlpha = 1;
  }
  function dok() {
    var r = rafKutusu(cerceve && cerceve.getBoundingClientRect());
    if (acik && r) yigin.forEach(function (h, k) {
      if (h > 1 && Math.random() < .22) {
        var p = tane(r.top - h); p.x = r.left + k * SUTUN; p.v = rnd(90, 220); p.kon = false; p.gecici = true; p.r = rnd(1.2, 3); taneler.push(p);
      }
    });
    yigin = [];
  }
  function don() {
    cancelAnimationFrame(raf); raf = 0;
    if (acik && !document.hidden) { son = performance.now(); raf = requestAnimationFrame(kare); }
    else cx.clearRect(0, 0, W, H);
  }
  function ayarla(v) { acik = v; btn.setAttribute('aria-pressed', v ? 'true' : 'false'); don(); }
  function tema() { renk = getComputedStyle(document.documentElement).getPropertyValue('--snow').trim() || '#fff'; }

  var kayit = null, g = new Date(), ay = g.getMonth();
  try { kayit = new URLSearchParams(location.search).get('kar') || localStorage.getItem('kar'); } catch (e) {}
  var mevsim = ay === 11 || (ay === 0 && g.getDate() <= 15);
  var sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  btn.addEventListener('click', function () {
    ayarla(!acik);
    try { localStorage.setItem('kar', acik ? '1' : '0'); } catch (e) {}
  });
  document.addEventListener('visibilitychange', don);
  window.addEventListener('resize', boyut);
  boyut(); tema();
  ayarla(kayit === '1' ? true : kayit === '0' ? false : mevsim && !sakin);

  return { tema: tema, pafta: function (f) { if (f !== cerceve) { dok(); cerceve = f; } } };
})();
