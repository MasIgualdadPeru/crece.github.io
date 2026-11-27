// Botones "Copiar" de los mensajes de WhatsApp
document.addEventListener('click', function (e) {
  var b = e.target.closest('button[data-copy]'); if (!b) return;
  var el = document.getElementById(b.getAttribute('data-copy')); if (!el) return;
  var txt = el.innerText;
  function ok() { var o = b.textContent; b.textContent = '¡Copiado!'; setTimeout(function () { b.textContent = o; }, 1600); }
  try { navigator.clipboard.writeText(txt).then(ok, fallback); } catch (x) { fallback(); }
  function fallback() { var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); try { document.execCommand('copy'); ok(); } catch (y) {} }
});

// Vista previa dentro de Claude: si existen los archivos assets/js/docs-<taller>.js, la descarga se ofrece desde ahí.
// En un sitio normal esos archivos no existen y el enlace descarga el documento directamente.
document.addEventListener('click', function (e) {
  var a = e.target.closest('a.dl'); if (!a) return;
  var href = a.getAttribute('href') || ''; if (!/\.docx$/.test(href)) return;
  var lab = href.split('/')[1]; e.preventDefault();
  var s = document.createElement('script'); s.src = 'assets/js/docs-' + lab + '.js';
  s.onload = function () {
    var b64 = window.__DOCS && window.__DOCS[href]; if (!b64) return;
    window.claude && window.claude.use('downloads').then(function (d) {
      if (!d) return;
      var bin = atob(b64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      d.save({ filename: href.split('/').pop(), data: new Blob([u]) }).catch(function () {});
    });
  };
  s.onerror = function () { window.location.href = href; };
  document.head.appendChild(s);
});

// Ampliar fotos: clic en una foto para verla grande, acercar con + / − o con la rueda, mover arrastrando; flechas para pasar a otra foto.
(function () {
  var imgs = [], idx = 0, zoom = 1, ov, im, cap, box, drag = null;
  function build() {
    if (ov) return;
    ov = document.createElement('div'); ov.className = 'crece lb'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Foto ampliada');
    ov.innerHTML = '<div class="lb-bar"><button type="button" data-a="out" aria-label="Alejar">−</button><button type="button" data-a="in" aria-label="Acercar">+</button><button type="button" data-a="reset" aria-label="Tamaño original">1:1</button><button type="button" data-a="close" aria-label="Cerrar">✕</button></div><button type="button" class="lb-nav lb-prev" data-a="prev" aria-label="Foto anterior">‹</button><button type="button" class="lb-nav lb-next" data-a="next" aria-label="Foto siguiente">›</button><div class="lb-box"><img alt=""></div><div class="lb-cap"></div>';
    document.body.appendChild(ov);
    box = ov.querySelector('.lb-box'); im = box.querySelector('img'); cap = ov.querySelector('.lb-cap');
    ov.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a');
      if (a === 'close' || e.target === ov || e.target === box) return close();
      if (a === 'in') set(zoom * 1.4); else if (a === 'out') set(zoom / 1.4); else if (a === 'reset') set(1);
      else if (a === 'prev') go(-1); else if (a === 'next') go(1);
    });
    im.addEventListener('dblclick', function () { set(zoom > 1 ? 1 : 2.5); });
    ov.addEventListener('wheel', function (e) { e.preventDefault(); set(zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); }, { passive: false });
    box.addEventListener('pointerdown', function (e) { if (zoom > 1) { drag = { x: e.clientX, y: e.clientY, l: box.scrollLeft, t: box.scrollTop }; box.setPointerCapture(e.pointerId); } });
    box.addEventListener('pointermove', function (e) { if (drag) { box.scrollLeft = drag.l - (e.clientX - drag.x); box.scrollTop = drag.t - (e.clientY - drag.y); } });
    box.addEventListener('pointerup', function () { drag = null; });
  }
  function set(z) { zoom = Math.max(1, Math.min(5, z)); im.style.width = (zoom * 100) + '%'; im.style.maxHeight = zoom === 1 ? '100%' : 'none'; box.classList.toggle('zoomed', zoom > 1); if (zoom === 1) { box.scrollLeft = 0; box.scrollTop = 0; } }
  function show() { var el = imgs[idx]; im.src = el.currentSrc || el.src; im.alt = el.alt; cap.textContent = el.alt; set(1); ov.querySelector('.lb-prev').style.display = ov.querySelector('.lb-next').style.display = imgs.length > 1 ? '' : 'none'; }
  function go(d) { idx = (idx + d + imgs.length) % imgs.length; show(); }
  function open(el) { build(); imgs = [].slice.call(document.querySelectorAll('.foto.real img')); idx = Math.max(0, imgs.indexOf(el)); show(); ov.classList.add('on'); document.body.style.overflow = 'hidden'; }
  function close() { if (!ov) return; ov.classList.remove('on'); document.body.style.overflow = ''; }
  document.addEventListener('click', function (e) { var el = e.target.closest && e.target.closest('.foto.real img'); if (el) open(el); });
  document.addEventListener('keydown', function (e) {
    if (!ov || !ov.classList.contains('on')) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'ArrowRight') go(1); else if (e.key === '+' || e.key === '=') set(zoom * 1.4); else if (e.key === '-') set(zoom / 1.4);
  });
})();
