/* Pafta çevirme: üstten ciltli çizim bloğu.
   Yaprak yatay şeritlere bölünür; şeritler iç içe olduğu için her biri bir
   öncekine göre döner. Alt uç önce kalkar, cilde yakın kısım onu izler; böylece
   kâğıt kıvrılarak açılır ve iki uçta da dümdüz, hızı sıfır olarak durur.
   Açılar önceden hesaplanıp Web Animations'a verilir: hareket tarayıcının
   çizim iş parçacığında yürür, sayfadaki diğer işlerden etkilenmez. */
window.Cevir = (function () {
  var N = 14, ORNEK = 48, SURE = 1050, GECIKME = .42, aktif = null, kareler = null;

  function yumusak(x) { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10); }
  function aci(k, t) { return 180 * yumusak(t * (1 + GECIKME) - GECIKME * (1 - (k + 1) / N)); }

  /* Kareler ölçüden bağımsız; bir kez hesaplanır. */
  function hesapla() {
    kareler = { don: [], on: [], arka: [], golge: [] };
    for (var k = 0; k < N; k++) {
      var don = [], on = [], arka = [];
      for (var j = 0; j <= ORNEK; j++) {
        var t = j / ORNEK, a = aci(k, t), isik = Math.sin(a * Math.PI / 180);
        don.push('rotateX(' + (a - (k ? aci(k - 1, t) : 0)).toFixed(3) + 'deg)');
        on.push((isik * .3).toFixed(4));
        arka.push((isik * .22).toFixed(4));
      }
      kareler.don.push(don); kareler.on.push(on); kareler.arka.push(arka);
    }
    for (var g = 0; g <= ORNEK; g++) kareler.golge.push((.4 * (1 - yumusak(g / ORNEK))).toFixed(4));
  }

  function el(sinif, ust) {
    var e = document.createElement('div');
    e.className = sinif; ust.appendChild(e);
    return e;
  }

  function kur(frame, solKayma, uc) {
    var r = frame.getBoundingClientRect(), w = frame.offsetWidth, olcek = r.width / w, h = r.height / N;
    var sol = r.left - solKayma, stage = document.createElement('div'), liste = [];
    stage.className = 'flip';
    stage.setAttribute('aria-hidden', 'true');
    stage.inert = true;
    var kalip = frame.cloneNode(true);
    kalip.querySelectorAll('[id]').forEach(function (e) { e.removeAttribute('id'); });

    function ekle(e, ad, dizi) { e.style[ad] = dizi[uc]; liste.push([e, ad, dizi]); }
    var golge = el('flip-shadow', stage);
    golge.style.cssText = 'left:' + sol + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
    ekle(golge, 'opacity', kareler.golge);

    var ust = stage;
    for (var k = 0; k < N; k++) {
      var seg = el('flip-seg', ust);
      seg.style.cssText = 'height:' + h + 'px;width:' + r.width + 'px;' + (k ? 'left:0;top:' + h + 'px' : 'left:' + sol + 'px;top:' + r.top + 'px');
      var on = el('flip-face', seg), arka = el('flip-face flip-back', seg);
      on.style.height = arka.style.height = (h + (k < N - 1 ? .8 : 0)) + 'px';
      var kopya = kalip.cloneNode(true);
      kopya.style.cssText = 'position:absolute;left:0;top:' + (-k * h) + 'px;width:' + w + 'px;height:' + frame.offsetHeight + 'px;margin:0;transform-origin:0 0;transform:scale(' + olcek + ')';
      on.appendChild(kopya);
      ekle(seg, 'transform', kareler.don[k]);
      ekle(el('flip-ton', on), 'opacity', kareler.on[k]);
      ekle(el('flip-ton', arka), 'opacity', kareler.arka[k]);
      ust = seg;
    }
    document.body.appendChild(stage);
    return { stage: stage, liste: liste };
  }

  /* yon 1: üstteki yaprak kalkıp arkaya geçer. yon -1: arkadaki yaprak geri iner. */
  function baslat(frame, yon, solKayma, bitince) {
    bitir();
    if (!kareler) hesapla();
    var s = kur(frame, solKayma, yon > 0 ? 0 : ORNEK), bu = { s: s, bitince: bitince, anim: [] };
    aktif = bu;
    /* Kopyalar çizildikten sonra başla ki ilk kareler atlanmasın. */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (aktif !== bu) return;
        bu.anim = s.liste.map(function (x) {
          var kare = {}; kare[x[1]] = x[2];
          return x[0].animate(kare, { duration: SURE, direction: yon > 0 ? 'normal' : 'reverse', fill: 'both' });
        });
        bu.anim[0].onfinish = function () { if (aktif === bu) bitir(); };
      });
    });
  }

  function bitir() {
    if (!aktif) return;
    var a = aktif; aktif = null;
    if (a.bitince) a.bitince();
    a.s.stage.remove();
  }

  return { baslat: baslat, bitir: bitir };
})();
