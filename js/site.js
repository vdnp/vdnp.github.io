(function () {
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- proje verisinden ağaç ve kartlar ---------- */
  var ymNo = 0;
  $('agac').innerHTML = PROJELER.filter(function (p) { return p.agac; }).map(function (p) {
    return '<li><button class="node big" data-id="' + p.kod + '" data-uses="' + p.agac.uses + '" data-go="' + p.agac.git + '"><span class="c">YM-0' + (++ymNo) + '</span><strong>' + (p.agac.ad || p.ad) + '</strong><span class="k">' + p.agac.ozet + '</span></button></li>';
  }).join('');

  function kart(p) {
    var h = '<article class="det' + (p.gorsel ? ' gorselli' : '') + '">';
    if (p.gorsel) h += '<figure class="gor"><img src="' + p.gorsel.src + '" width="' + p.gorsel.w + '" height="' + p.gorsel.h + '" alt="' + p.gorsel.alt + '"><figcaption class="cap"><b>Görünüş ' + p.kod + '</b> &nbsp;' + p.gorsel.not + '</figcaption></figure>';
    h += '<div class="det-b"><div class="det-h"><span class="mk">' + p.kod + '</span><h3>' + p.ad + '</h3><span class="rev' + (p.bitti ? '' : ' draft') + '">' + p.durum + '</span></div>' +
      '<p class="meta">' + p.meta + '</p><p class="desc">' + p.aciklama + '</p><p class="mat"><span>Malzeme</span>' + p.malzeme + '</p>';
    if (p.linkler) h += '<div class="btn-row">' + p.linkler.map(function (l, n) {
      return '<a class="btn' + (n ? '' : ' primary') + '" href="' + l[1] + '" target="_blank" rel="noopener">' + l[0] + '</a>';
    }).join('') + '</div>';
    if (p.surec) h += '<div class="chain"><small>' + p.surecAdi + '</small><ol>' + p.surec.map(function (a) {
      return '<li' + (a[1] === 'now' ? ' class="now"' : a[1] ? ' class="on"' : '') + ' tabindex="0" data-t="' + a[0] + '"><span></span><em>' + a[0] + '</em></li>';
    }).join('') + '</ol></div>';
    return h + '</div></article>';
  }
  document.querySelectorAll('[data-kartlar]').forEach(function (el) {
    el.innerHTML = PROJELER.filter(function (p) { return p.pafta === el.dataset.kartlar; }).map(kart).join('');
  });

  /* ---------- renk paleti ---------- */
  (function () {
    var root = document.documentElement, box = $('palette'), saved = null;
    /* Eski sürüm varsayılanı da "palet" altına yazıyordu; yeni anahtar, eski
       ziyaretçilerin de mavi ozaliti görmesini sağlar. Yalnızca seçim saklanır. */
    try { saved = new URLSearchParams(location.search).get('renk') || localStorage.getItem('palet2'); } catch (e) {}
    function apply(name) {
      root.dataset.palette = name;
      box.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.p === name ? 'true' : 'false'); });
      document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--desk').trim();
      Kar.tema();
    }
    box.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        apply(b.dataset.p);
        try { localStorage.setItem('palet2', b.dataset.p); } catch (e) {}
      });
    });
    apply(saved && box.querySelector('[data-p="' + saved + '"]') ? saved : 'mavi');
  })();

  /* ---------- soy ağacı: teller ve iz sürme ---------- */
  var hero = document.getElementById('hero');
  var wires = document.getElementById('wires');
  var product = document.getElementById('product');
  var techs = Array.prototype.slice.call(hero.querySelectorAll('.hm .node'));
  var projs = Array.prototype.slice.call(hero.querySelectorAll('.ym .node'));
  var drawnOnce = false;

  function anchor(el, side) {
    var h = hero.getBoundingClientRect(), r = el.getBoundingClientRect();
    var s = h.width / hero.offsetWidth; // pafta ölçekli çizildiği için
    return { x: ((side === 'r' ? r.right : r.left) - h.left) / s, y: (r.top + r.height / 2 - h.top) / s };
  }
  function curve(a, b) {
    var dx = (b.x - a.x) * 0.5;
    return 'M' + a.x + ' ' + a.y + ' C' + (a.x + dx) + ' ' + a.y + ' ' + (b.x - dx) + ' ' + b.y + ' ' + b.x + ' ' + b.y;
  }
  function draw() {
    var out = '', n = 0, box = product.querySelector('.tb');
    projs.forEach(function (p) {
      p.dataset.uses.split(' ').forEach(function (id) {
        var t = hero.querySelector('.hm .node[data-id="' + id + '"]');
        out += '<path data-a="' + id + '" data-b="' + p.dataset.id + '" style="--d:' + (n++ * 0.035) + 's" d="' + curve(anchor(t, 'r'), anchor(p, 'l')) + '"/>';
      });
    });
    // proje → bitmiş ürün; yalnızca antet sağdaysa (dar ekranda üstte durur)
    if (box.getBoundingClientRect().left > projs[0].getBoundingClientRect().right) {
      projs.forEach(function (p) {
        out += '<path data-b="' + p.dataset.id + '" data-c="1" style="--d:' + (0.5 + n++ * 0.02) + 's" d="' + curve(anchor(p, 'r'), anchor(box, 'l')) + '"/>';
      });
    }
    wires.innerHTML = out;
    if (!drawnOnce && i === 0) {
      drawnOnce = true;
      Array.prototype.forEach.call(wires.querySelectorAll('path'), function (p) {
        p.style.setProperty('--len', Math.ceil(p.getTotalLength()));
      });
      wires.classList.add('draw');
      setTimeout(function () { wires.classList.remove('draw'); }, 2200);
    }
  }

  function clear() {
    hero.classList.remove('tracing');
    hero.querySelectorAll('.hit').forEach(function (e) { e.classList.remove('hit'); });
  }
  function traceTech(id) {
    clear(); hero.classList.add('tracing');
    hero.querySelector('.hm .node[data-id="' + id + '"]').classList.add('hit');
    projs.forEach(function (p) {
      if (p.dataset.uses.split(' ').indexOf(id) > -1) {
        p.classList.add('hit');
        wires.querySelectorAll('path[data-b="' + p.dataset.id + '"][data-c]').forEach(function (l) { l.classList.add('hit'); });
      }
    });
    wires.querySelectorAll('path[data-a="' + id + '"]').forEach(function (l) { l.classList.add('hit'); });
  }
  function traceProj(p) {
    clear(); hero.classList.add('tracing');
    p.classList.add('hit');
    p.dataset.uses.split(' ').forEach(function (id) {
      hero.querySelector('.hm .node[data-id="' + id + '"]').classList.add('hit');
    });
    wires.querySelectorAll('path[data-b="' + p.dataset.id + '"]').forEach(function (l) { l.classList.add('hit'); });
  }
  techs.concat(projs).forEach(function (el) {
    var fn = el.dataset.uses ? function () { traceProj(el); } : function () { traceTech(el.dataset.id); };
    ['mouseenter', 'focus'].forEach(function (ev) { el.addEventListener(ev, fn); });
    ['mouseleave', 'blur'].forEach(function (ev) { el.addEventListener(ev, clear); });
  });

  /* ---------- pafta destesi ---------- */
  var deck = $('deck');
  var panels = Array.prototype.slice.call(deck.querySelectorAll('.panel'));
  var prev = $('prev'), next = $('next'), cur = $('cur'), lbl = $('lbl'), segWrap = $('segs');
  var i = 0;
  /* Fareli ve geniş ekranda pafta çevrilir; dokunmatikte doğal kaydırma kalır. */
  var cevirmeli = matchMedia('(min-width:1000px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  var sakin = matchMedia('(prefers-reduced-motion:reduce)');

  $('total').textContent = panels.length;
  panels.forEach(function (p, n) {
    // her paftanın sağ altına pafta numarası
    var no = document.createElement('div');
    no.className = 'sheet-no';
    no.innerHTML = '<span>' + p.dataset.label + '</span><span>Pafta ' + (n + 1) + '/' + panels.length + '</span>';
    p.querySelector('.sheet').appendChild(no);

    var b = document.createElement('button');
    b.textContent = n + 1;
    b.setAttribute('aria-label', p.dataset.label);
    b.title = p.dataset.label;
    b.addEventListener('click', function () { go(n); });
    segWrap.appendChild(b);
  });
  var segs = Array.prototype.slice.call(segWrap.children);

  /* Paftayı ekrana sığdırır: 700px boy sabit, en 1180–1400 arası, gerisi ölçek. */
  function sigdir() {
    var boy = innerHeight - 72 - 66, en = innerWidth - 150, kok = document.documentElement.style;
    var s = Math.min(boy / 700, en / 1180);
    kok.setProperty('--s', s.toFixed(4));
    kok.setProperty('--fw', Math.round(Math.max(1180, Math.min(1400, en / s))) + 'px');
  }

  function sira(id) { return panels.findIndex(function (p) { return p.id === id; }); }
  function frame(n) { return panels[n].querySelector('.frame'); }
  function atla(n) { deck.scrollTo({ left: panels[n].offsetLeft, behavior: 'instant' }); }

  function go(n) {
    n = Math.max(0, Math.min(panels.length - 1, n));
    Cevir.bitir();
    if (n === i) return;
    var eski = i;
    i = n;
    clear();
    if (cevirmeli.matches) {
      if (n > eski) {
        Cevir.baslat(frame(eski), 1, 0);
        atla(n);
      } else {
        Cevir.baslat(frame(n), -1, panels[n].getBoundingClientRect().left, function () { atla(n); });
      }
    } else {
      deck.scrollTo({ left: panels[n].offsetLeft, behavior: sakin.matches ? 'instant' : 'smooth' });
    }
    sync(true);
  }
  function sync(adres) {
    cur.textContent = i + 1;
    lbl.textContent = panels[i].dataset.label;
    segs.forEach(function (d, n) { d.setAttribute('aria-current', n === i ? 'true' : 'false'); });
    prev.disabled = i === 0;
    next.disabled = i === panels.length - 1;
    Kar.pafta(frame(i));
    if (adres) try { history.replaceState(null, '', '#' + panels[i].id); } catch (e) {}
  }
  prev.addEventListener('click', function () { go(i - 1); });
  next.addEventListener('click', function () { go(i + 1); });
  document.querySelectorAll('[data-go]').forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); go(sira(el.dataset.go)); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') go(i + 1);
    else if (e.key === 'ArrowLeft') go(i - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(panels.length - 1);
    else return;
    e.preventDefault();
  });

  var sonCevirme = 0, sonTeker = 0;
  deck.addEventListener('wheel', function (e) {
    if (e.ctrlKey) return; // yakınlaştırma
    var yatay = Math.abs(e.deltaX) > Math.abs(e.deltaY), d = yatay ? e.deltaX : e.deltaY;
    if (yatay && !cevirmeli.matches) return;
    var simdi = performance.now(), ara = simdi - sonTeker;
    sonTeker = simdi;
    // izleme dörtgeninin eylemsizliği ikinci kez çevirmesin
    var bekle = simdi - sonCevirme < 1100 || (ara < 90 && simdi - sonCevirme < 1900);
    var panel = panels[i];
    if (!yatay && !bekle && panel.scrollHeight > panel.clientHeight + 4) {
      var atTop = panel.scrollTop <= 0;
      var atEnd = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 2;
      if (!(atEnd && d > 0) && !(atTop && d < 0)) return;
      if (ara < 90) { e.preventDefault(); return; } // kenara yeni vardı: ayrı bir hareket beklenir
    }
    e.preventDefault();
    if (bekle || Math.abs(d) < 12) return;
    sonCevirme = simdi;
    go(d > 0 ? i + 1 : i - 1);
  }, { passive: false });

  var t;
  deck.addEventListener('scroll', function () {
    clearTimeout(t);
    t = setTimeout(function () {
      if (document.querySelector('.flip')) return;
      var n = Math.round(deck.scrollLeft / deck.clientWidth);
      if (n !== i) { i = n; sync(true); }
    }, 90);
  }, { passive: true });
  var rt;
  window.addEventListener('resize', function () {
    Cevir.bitir();
    sigdir();
    atla(i);
    clearTimeout(rt); rt = setTimeout(draw, 80);
  });
  window.addEventListener('hashchange', function () {
    var n = sira(decodeURIComponent(location.hash.slice(1)));
    if (n > -1 && n !== i) { i = n; atla(n); sync(); }
  });

  sigdir();
  var ilk = sira(decodeURIComponent(location.hash.slice(1)));
  if (ilk > 0) { i = ilk; atla(i); }
  sync();
  draw();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
})();
