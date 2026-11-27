// Genera index.html y una página por taller a partir de datos.js
const fs = require('fs'), path = require('path');
const { labs, transversal } = require('./datos.js');
const OUT = path.join(__dirname, '..');
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const nl = s => esc(s);
const ext = f => (f.split('.').pop() || '').toUpperCase().replace('DOCX','DOC').replace('HTML','WEB');
const FASEC = { c:'var(--body)', g:'var(--pink)', i:'var(--org)', r:'var(--mint)' };
const CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.4"/></svg>';

const MAN = fs.existsSync(path.join(__dirname,'fotos.json')) ? JSON.parse(fs.readFileSync(path.join(__dirname,'fotos.json'))) : {};
const real = (id, cap) => { const s = MAN[id]; return `<figure class="foto real${s&&s[1]>s[0]?' v':''}"><img src="assets/fotos/${id}.jpg" alt="${nl(cap)}" loading="lazy"><figcaption>${nl(cap)}</figcaption></figure>`; };
const gal = arr => `<div class="gal">${arr.map(([id,cap])=>real(id,cap)).join('')}</div>`;
const foto = (id, cap) => MAN[id] ? real(id, cap) : `<figure class="foto vacia"><div class="ph">${CAM}<b>Espacio para foto</b>${nl(cap)}<br><small>assets/fotos/${id}.jpg</small></div><img src="assets/fotos/${id}.jpg" alt="${nl(cap)}" loading="lazy" onload="this.parentNode.classList.remove('vacia')" onerror="this.remove()"><figcaption>${nl(cap)}</figcaption></figure>`;

const head = (title, desc, fase) => `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="stylesheet" href="assets/css/estilos.css"></head>
<body style="margin:0"><div class="crece fase-${fase}">`;

const top = cur => `<header class="top"><div class="wrap"><a class="brand" href="index.html"><i></i>Laboratorios CRECE+</a>
<nav aria-label="Principal"><a href="index.html"${cur==='home'?' aria-current="page"':''}>Inicio</a><a href="index.html#cronologia">Los talleres</a><a href="index.html#replicar">Cómo replicarlo</a></nav></div></header>`;

const foot = `<footer class="pie"><div class="wrap"><p style="margin:0">Este material ha sido desarrollado por Chakakuna para Más Igualdad Perú.</p></div></footer>
<script src="assets/js/sitio.js"></script></div></body></html>`;

const dl = t => {
  const [name, desc, href, kind] = t;
  const isExt = kind === 'enlace';
  return `<a class="dl${kind==='principal'?' main':''}" href="${esc(href)}"${(isExt||/\.html$/.test(href))?' target="_blank" rel="noopener"':''}${/\.docx$/.test(href)?' download':''}><span class="fi">${isExt?'LINK':ext(href)}</span><span><b>${nl(name)}</b><span class="d">${nl(desc)}</span></span><span class="get">${isExt?'Abrir ↗':(href.endsWith('.html')?'Abrir →':'Descargar ↓')}</span></a>`;
};


const DIAG = {
 g2: `<div class="dg"><div class="dg-t">El ciclo del dinero</div><ol class="dg-loop"><li>Cómo gestionas<br>el dinero hoy</li><li>Qué tan confiable<br>pareces mañana</li><li>A qué fondos<br>puedes acceder</li><li>Qué puedes hacer<br>con tu comunidad</li><li>Qué tan relevante<br>sigues siendo</li></ol><div class="dg-back">↺ y vuelve al inicio</div></div>`,
 i1: `<div class="dg"><div class="dg-t">La ciudad del poder</div><div class="dg-lv a"><b>Avenidas</b><span>Autoridad formal · decide por muchos<br><i>alcalde, director regional</i></span></div><div class="dg-lv c"><b>Calles</b><span>Quienes implementan · más accesibles<br><i>gerente social, regidora, ventanilla</i></span></div><div class="dg-lv j"><b>Jirones</b><span>Donde vive y trabaja la organización<br><i>confianza, territorio, presencia diaria</i></span></div></div>`,
 i2: `<div class="dg"><div class="dg-t">Las seis construcciones de la propuesta</div><ol class="dg-six"><li>Problema<br>concreto</li><li>Cambio<br>institucional</li><li>Solución<br>mínima</li><li>Viabilidad</li><li>Actores<br>clave</li><li>Ruta e<br>implementación</li></ol><div class="dg-back">Empezadas, no perfectas</div></div>`,
 r1: `<div class="dg"><div class="dg-t">Dos formas de cuidarnos</div><div class="dg-two"><div><b>Individual</b><span>Descansar · pedir ayuda · poner límites</span></div><div class="mid">+</div><div><b>Colectivo</b><span>Repartir tareas · hacer pausas · relevar a quien lo necesita</span></div></div><div class="dg-back">Se escriben juntas en el protocolo de cuidado</div></div>`
};
const ruta = l => { const ps = l.pasos.filter(p=>p.min); const tot = ps.reduce((a,p)=>a+p.min,0); if (ps.length<3) return '';
  return `<div class="dg ruta"><div class="dg-t">Ruta del taller · ${Math.floor(tot/60)} h ${tot%60?tot%60+' min':''}</div><div class="bar">${ps.map((p,k)=>`<span style="flex:${p.min}" class="s${k%2}" title="${esc(p.m)} · ${p.min} min"><i>${p.min}'</i></span>`).join('')}</div><ol class="leg">${ps.map((p,k)=>`<li><b class="s${k%2}"></b>${esc(p.m)} <small>${p.min} min</small></li>`).join('')}</ol></div>`; };

// ---------- página de taller ----------
function labPage(l, i) {
  const prev = labs[i-1], next = labs[i+1];
  const total = l.pasos.reduce((a,p)=>a+(p.min||0),0);
  const SUB = {logro:'Lo que cada organización se lleva de este taller.',ideas:'Conceptos que conviene tener claros antes de facilitar.',preparar:'Lo que debes tener listo antes de empezar.',pasos:'Qué hacer en cada momento.',alertas:'Situaciones que pueden surgir y cómo responder.',despues:'Qué pasa cuando termina la sesión.',herramientas:'Documentos para usar en tu propio taller.'};
  const sec = (id, kick, h, body, alt) => `<section id="${id}"${alt?' class="alt"':''}><div class="wrap"><div class="kicker">${kick}</div><h2>${h}</h2>${SUB[id]?`<p class="muted" style="margin-top:0">${SUB[id]}</p>`:''}${body}</div></section>`;
  let h = head(`${l.code} · ${l.titulo} — Laboratorios CRECE+`, l.resumen, l.fase);
  h += top('lab');
  h += `<div class="lab-hero"><div class="wrap">
  <div class="crumbs"><a href="index.html">Inicio</a> › <a href="index.html#cronologia">Los talleres</a> › ${esc(l.code)}</div>
  <span class="code">${esc(l.code)}</span><div class="kicker">${esc(l.faseNombre)}</div>
  <h1>${esc(l.titulo)}</h1><p class="qbox">${esc(l.q)}</p>
  <p class="lead">${esc(l.resumen)}</p>
  <div class="chips"><span class="chip">⏱ ${esc(l.dur)}</span><span class="chip">👥 ${esc(l.quien)}</span>${l.org?`<span class="chip">🏘 ${esc(l.org)}</span>`:''}<span class="chip">📍 Presencial</span></div>
  <div class="toc"><a href="#logro">Qué se logra</a>${l.ideas&&l.ideas.length?'<a href="#ideas">Ideas clave</a>':''}<a href="#preparar">Antes de llegar</a><a href="#pasos">Paso a paso</a>${(/^Entre este taller/.test(l.tareaTitulo||'')||l.id==='i2'||l.id==='r2'||l.id==='r1')?'':'<a href="#despues">Después</a>'}<a href="#herramientas">Herramientas</a></div>
  </div></div>`;
  const fr=l.fotos.map((c,k)=>[`${l.id}-${k+1}`,c]).filter(([id])=>MAN[id]); if (fr.length) h += `<section style="padding-bottom:0"><div class="wrap"><div class="fotos${fr.length===2?' dos':''}">${fr.map(([id,c])=>real(id,c)).join('')}</div></div></section>`;

  h += sec('logro','Qué se logra','Al terminar este taller, cada organización tendrá…',
    `<ul class="chk">${l.logro.map(x=>`<li>${nl(x)}</li>`).join('')}</ul><div class="out"><div class="kicker">Lo que se lleva</div><b>${nl(l.entregable)}</b></div>${l.intro?l.intro.map(([a,b])=>`<div class="card"><h3>${nl(a)}</h3><p>${nl(b)}</p></div>`).join(''):''}`);

  if (l.ideas && l.ideas.length) {
    let extra = '';
    if (l.espejo) extra += `<figure style="margin:22px 0 0"><img src="assets/img/espejo.jpg" alt="Espejo: organización-persona frente a organización-estructura" style="width:100%;border-radius:14px;border:1px solid var(--line)"><figcaption class="muted" style="margin-top:6px">El espejo que se dibuja en una cartulina para comparar los dos tipos de organización.</figcaption></figure>`;
    if (l.modelos) extra += `<h3 style="margin:26px 0 10px">Los cuatro modelos para conseguir recursos propios</h3><div class="grid g2">${l.modelos.map(m=>`<div class="card"><span class="tag">${nl(m[1])}</span><h3 style="margin-top:8px">${nl(m[0])}</h3><p>${nl(m[2])}</p></div>`).join('')}</div>`;
    if (l.cuerpo) extra += `<h3 style="margin:26px 0 10px">Las seis zonas del cuerpo de una organización</h3><div class="grid g3">${l.cuerpo.map(m=>`<div class="card"><h3>${nl(m[0])}</h3><p>${nl(m[1])}</p></div>`).join('')}</div>`;
    if (l.tipos) extra += `<h3 style="margin:26px 0 10px">Los seis tipos de ayuda (sirven para pedir y para ofrecer)</h3><div style="overflow-x:auto"><table class="t"><tr><th>Tipo</th><th>Qué es</th><th>Ejemplo de ofrecimiento</th></tr>${l.tipos.map(m=>`<tr><td><b>${nl(m[0])}</b></td><td>${nl(m[1])}</td><td>${nl(m[2])}</td></tr>`).join('')}</table></div>`;
    h += sec('ideas','Para entender el taller','Las ideas clave, en palabras simples',
      `${DIAG[l.id]||''}<div class="stack">${l.ideas.map(([a,b])=>`<details class="mas card"><summary>${nl(a)}</summary><p>${nl(b)}</p></details>`).join('')}</div>${extra?`<details class="mas card" style="margin-top:12px"><summary>Más material de apoyo</summary>${extra}</details>`:''}`, true);
  }

  h += sec('preparar','Prepárate', l.prep.titulo,
    `<ul class="prep">${l.prep.cols.map(([a,b])=>`<li><b>${nl(a)}</b><span>${nl(b)}</span></li>`).join('')}</ul><p class="muted">Llega 30 minutos antes para armar el espacio.</p>`, !(l.ideas&&l.ideas.length));

  const brief = t => { const m = String(t).match(/^(.{40,190}?[.?!])(\s|$)/); const r = m ? m[1] : (String(t).length>190 ? String(t).slice(0,187).replace(/\s+\S*$/,'')+'…' : String(t)); return r; };
  const steps = l.pasos.map(p => { const d = p.d||''; const b = brief(d); const rest = p.gal ? p.gal.slice(1) : []; const more = (d.length>b.length) || p.say || p.tip ;
    const det = more ? `<details class="mas"><summary>Ver detalle</summary>${d.length>b.length?`<p>${nl(d)}</p>`:''}${p.say?`<div class="say">«${nl(p.say)}»</div>`:''}${p.tip?`<div class="tip">${nl(p.tip)}</div>`:''}</details>` : '';
    return `<li><div class="when">${esc(p.t)}${p.min?`<small>${p.min} min</small>`:''}</div><div class="what${p.gal?' has-side':''}">${p.gal?`<div class="side">${real(p.gal[0][0],p.gal[0][1])}</div>`:''}<div class="txt"><h3>${esc(p.m)}</h3>${b?`<p>${nl(b)}</p>`:''}${det}</div></div></li>`; }).join('');
  h += sec('pasos','El taller', l.fase==='c'?'Cómo fue, momento a momento':`Paso a paso${total?` (${Math.floor(total/60)} h ${total%60?total%60+' min':''})`:''}`,
    `${ruta(l)}${l.fase!=='c'?'<p class="muted">Las frases en cursiva son ayudas para quien facilita. No es un guion para leer: úsalas con tus propias palabras.</p>':''}<ol class="time">${steps}</ol>`, !(l.ideas&&l.ideas.length)?false:false);

  if (l.fotoFondo) h += `<section style="padding-top:0"><div class="wrap"><div class="fotos dos">${l.fotoFondo.map(([id,cap])=>foto(id,cap)).join('')}</div></div></section>`;

  if (l.galeria) l.galeria.forEach(g => { h += `<section class="alt"><div class="wrap"><div class="kicker">Fotos</div><h2>${nl(g.h)}</h2>${gal(g.f)}</div></section>`; });

  if (false) h += sec('alertas','Imprevistos','Si pasa esto…',`<div class="stack">${l.alertas.map(([a,b])=>`<details class="mas card"><summary>${nl(a)}</summary><p>${nl(b)}</p></details>`).join('')}</div>`, true);

  const wa = l.wa.length ? l.wa.map(([a,b],k)=>`<div class="wa"><span class="l">${nl(a)}</span><button type="button" data-copy="wa-${l.id}-${k}">Copiar</button><span id="wa-${l.id}-${k}">${nl(b)}</span></div>`).join('') : '';
  if (!(/^Entre este taller/.test(l.tareaTitulo||'')||l.id==='i2'||l.id==='r2'||l.id==='r1')) h += sec('despues','Después del taller', l.tareaTitulo, `<p>${nl(l.tarea)}</p>${wa?'<p class="muted">Mensaje de WhatsApp listo para enviar:</p>'+wa:''}`, !l.alertas.length ? false : false);

  if (l.tools.length) h += sec('herramientas','Para replicar', 'Herramientas para descargar y editar', `<p>Son documentos de Word: puedes agregar tu logo, imprimirlos y adaptarlos a tu territorio.</p><div class="stack">${l.tools.map(dl).join('')}</div>`, true);

  h += `<section><div class="wrap nav2">${prev?`<a href="${prev.id}.html"><small>← Taller anterior</small><b>${esc(prev.code)} · ${esc(prev.titulo)}</b></a>`:'<span></span>'}${next?`<a class="r" href="${next.id}.html"><small>Siguiente taller →</small><b>${esc(next.code)} · ${esc(next.titulo)}</b></a>`:'<a class="r" href="index.html"><small>Volver →</small><b>Inicio</b></a>'}</div></section>`;
  h += foot;
  return h;
}

// ---------- portada ----------
function home() {
  const byFase = [
    ['c','Fase 1','Co-creación: preguntamos antes de diseñar',['cocreacion']],
    ['g','Fase 2','Gobernanza y cuidado del dinero',['g1','g2','g3']],
    ['i','Fase 3','Incidencia política',['i1','i2']],
    ['r','Fase 4','Redes y cuidado',['r1','r2']]];
  const L = id => labs.find(x=>x.id===id);
  const stop = l => `<li style="--dot:${FASEC[l.fase]}"><a class="stop" href="${l.id}.html"><span class="code">${esc(l.code)}</span><span><span class="tt">${esc(l.titulo)}</span><br><span class="qq">${esc(l.q)}</span></span><span class="go">Ver metodología →</span></a></li>`;
  let tl = '';
  byFase.forEach(([f,n,t,ids]) => { tl += `<div class="fase ${f}"><span class="n">${n}</span><h3>${t}</h3></div><ul class="tl">${ids.map(id=>stop(L(id))).join('')}</ul>`; });
  tl += `<div class="fase f"><span class="n">Cierre</span><h3>Producto final</h3></div><ul class="tl"><li style="--dot:var(--body)"><div class="stop" style="display:block;background:#fff;border:1px solid var(--line);border-left:6px solid var(--body);border-radius:14px;padding:16px 18px"><span class="tt">Entrega del producto final</span><br><span class="qq">A cada organización le enviamos un producto final que reúne lo que construyó a lo largo de los talleres.</span></div></li></ul>`;
  const nTools = labs.reduce((a,l)=>a+l.tools.length,0)+transversal.length;

  let h = head('Laboratorios CRECE+ — Metodología para replicar talleres con organizaciones', 'La metodología de los Laboratorios CRECE+ con 25 organizaciones de base comunitaria: guiones, herramientas y consejos para replicarla.', 'g');
  h += top('home');
  h += `<div class="hero"><div class="wrap hero-grid"><div>
    <div class="kicker">Laboratorios CRECE+</div>
    <h1>Así trabajamos los Laboratorios. <em>Y puedes hacerlo tú también.</em></h1>
    <p class="lead">Esta es la metodología de los talleres CRECE+ con organizaciones de base comunitaria: cómo se hicieron, qué herramientas usamos y cómo replicarlos con tu equipo o con otras organizaciones de tu región.</p>
    <div class="cta"><a class="btn" href="#cronologia">Ver los talleres</a><a class="btn sec" href="#replicar">Cómo replicarlos</a></div>
    </div>${foto('portada-1','Participantes de un laboratorio CRECE+')}</div>
    <div class="wrap"><div class="stats"><div class="stat"><b>25</b><span>organizaciones de base</span></div><div class="stat"><b>5</b><span>territorios: Tumbes, Callao y 3 zonas de Lima</span></div><div class="stat"><b>7</b><span>talleres, más la co-creación</span></div><div class="stat"><b>${nTools}</b><span>herramientas para descargar y editar</span></div></div></div></div>`;

  h += `<section class="alt" id="origen"><div class="wrap"><div class="kicker">Por qué compartimos esto</div><h2>Para que otras organizaciones puedan hacer sus propios talleres</h2>
   <div class="grid g2"><div><p class="lead">Durante los talleres, varias organizaciones nos dijeron: «quisiera replicar esto con mi equipo o con otras organizaciones de mi zona». Por eso reunimos aquí todo lo que usamos.</p><p>Para cada taller encuentras el paso a paso, qué preparar y los documentos para imprimir, editar y usar por tu cuenta.</p></div>
   <div class="card"><h3>Un enfoque distinto a un manual</h3><p>En un manual el conocimiento va de quien enseña hacia quien aprende. Aquí, cada taller está diseñado para que las organizaciones conviertan <b>su experiencia en herramientas, su dolor en propuestas y su historia en fuerza colectiva</b>. Quien facilita no enseña: acompaña el proceso con el que cada organización se enseña a sí misma.</p></div></div>
   <div class="fotos dos">${foto('portada-2','Organizaciones trabajando con tarjetas')}${foto('portada-3','Bingo organizacional en la co-creación')}</div></div></section>`;

  h += `<section id="metodologia"><div class="wrap"><div class="kicker">La metodología</div><h2>Seis ideas que se repiten en todos los talleres</h2>
   <div class="grid g3">
   <div class="card"><span class="ico">🗣️</span><h3>Partimos de lo que dijeron ellas</h3><p>Antes de diseñar, hicimos cinco sesiones de co-creación, una por territorio. Cada decisión tiene sustento en lo que las organizaciones pidieron.</p></div>
   <div class="card"><span class="ico">✂️</span><h3>Todo se toca</h3><p>No hay proyector. Se trabaja con cartulinas, tarjetas, hilo y plantillas en papel. Lo abstracto se vuelve algo que se mueve y se ordena.</p></div>
   <div class="card"><span class="ico">🔁</span><h3>Pedimos y damos</h3><p>Cada taller combina una idea corta, trabajo propio de cada organización y una ronda para compartir lo aprendido.</p></div>
   <div class="card"><span class="ico">📄</span><h3>Un producto por taller</h3><p>Nadie sale solo con ideas: sale con un mapa, un flujograma, una propuesta o un protocolo que ya es suyo.</p></div>
   <div class="card"><span class="ico">💬</span><h3>Acompañamos entre talleres</h3><p>Tres mensajes de WhatsApp entre un taller y otro. Quien facilita no enseña entre sesiones: verifica y destraba.</p></div>
   <div class="card"><span class="ico">🌱</span><h3>El cuidado es parte del método</h3><p>Cada taller abre y cierra con una pregunta pensada para cuidar el ánimo del grupo, y hay un taller completo sobre cuidado colectivo.</p></div>
   </div></div></section>`;

  h += `<section class="alt" id="cronologia"><div class="wrap"><div class="kicker">La cronología</div><h2>Los talleres, en el orden en que los hicimos</h2><p class="lead">Las mismas organizaciones participaron en todo el recorrido. Elige un taller para ver su metodología completa.</p>${tl}</div></section>`;


  const REC = [
   ['Fase 1 · Escuchar','Antes de diseñar nada, se pregunta a las organizaciones qué necesitan.',[
    ['cocreacion','Define los temas y las condiciones desde las propias organizaciones.','vas a empezar un proceso y aún no has preguntado qué necesita cada grupo.','quieres decidir con otras organizaciones qué trabajar y bajo qué condiciones.']]],
   ['Fase 2 · Ordenar la casa','Una organización firme puede sostener lo que viene después.',[
    ['g1','Aclara quién hace qué, para que la organización no dependa de una sola persona.','cuando una persona falta, todo se detiene.','tu organización ya reparte roles por escrito y puede mostrar cómo.'],
    ['g2','Ordena el dinero y la rendición de cuentas, que da confianza para acceder a más fondos.','te cuesta justificar gastos o contar lo que ponen las integrantes de su bolsillo.','ya llevas tus gastos con orden y rindes cuentas.'],
    ['g3','Reconoce lo que la organización sabe hacer y abre fuentes propias de recursos.','dependes de una sola fuente de financiamiento.','ya generas recursos propios o tienes una propuesta de valor clara.']]],
   ['Fase 3 · Incidir','Con la casa ordenada, se busca cambiar una decisión concreta.',[
    ['i1','Muestra quién decide lo que te afecta y por dónde acercarte.','no tienes claro a quién dirigirte ni por dónde empezar.','ya lograste entrar a un espacio donde se decide.'],
    ['i2','Convierte tu problema en una propuesta que una institución pueda aprobar y comprobar.','tus pedidos suenan generales y no logran respuesta.','ya presentaste una propuesta concreta y puedes contar qué aprendiste.']]],
   ['Fase 4 · Sostenerse y tejer red','Incidir cansa: este tramo cuida al grupo y busca aliadas.',[
    ['r1','Deja un acuerdo escrito para cuidarse como grupo y poder seguir.','el cansancio ya afecta al equipo o a la convivencia.','ya tienen acuerdos de cuidado que funcionan.'],
    ['r2','Aclara qué necesitas de otras organizaciones y qué puedes ofrecer.','trabajas sola un tema que otras también trabajan.','ya articulas con otras organizaciones y quieres ayudar a que otras lo hagan.']]]];
  const byId = Object.fromEntries(labs.map(l=>[l.id,l]));
  h += `<section id="recorrido"><div class="wrap"><div class="kicker">La lógica del recorrido</div><h2>Cómo se conectan los talleres</h2><p class="lead">Cada taller deja algo que el siguiente usa. Mira cuál suma a tu organización: puedes repasar uno que te falte o facilitar uno que ya domines para acompañar a otras.</p>${REC.map(([f,intro,rows])=>`<div class="rec"><div class="rec-h"><b>${f}</b><span>${intro}</span></div>${rows.map(([id,suma,rep,fac])=>{const l=byId[id];return `<div class="rec-r"><a class="rec-t" href="${id}.html"><i>${esc(l.code)}</i><span>${esc(l.titulo)}</span></a><p><b>Suma:</b> ${suma}</p><p class="rec-u"><b>Repásalo si</b> ${rep}</p><p class="rec-u"><b>Facilítalo si</b> ${fac}</p></div>`}).join('')}</div>`).join('')}</div></section>`;

  const band = [['Llegada','Se firma asistencia y cada organización se ubica en su mesa.','var(--gray)'],['Pregunta de apertura','Una pregunta para el propio ánimo y para conectar con el tema.','var(--mint)'],['Acuerdos','Cómo queremos tratarnos hoy.','var(--mint)'],['Idea central','Una idea corta, con un dibujo o un caso.','var(--pink)'],['Trabajo propio','Cada organización construye su herramienta.','var(--org)'],['Plenaria','Se comparte lo que se descubrió.','var(--org)'],['Cierre y tarea','Pregunta de cierre, compromiso y tarea por WhatsApp.','var(--body)']];
  h += `<section id="como-es"><div class="wrap"><div class="kicker">Un taller por dentro</div><h2>Casi todos siguen la misma estructura</h2><p>Dura entre 2 y 2 horas y media. La ruta cambia en cada taller, pero el ritmo se repite, y eso facilita preparar y conducir uno nuevo.</p>
   <div class="band">${band.map(([a,b,c])=>`<div style="--b:${c}"><b>${esc(a)}</b>${esc(b)}</div>`).join('')}</div>
   <div style="margin-top:22px"><div class="card"><h3>Dos personas, dos roles</h3><p>Una conduce: habla al grupo y hace las preguntas. La otra acompaña: lleva el tiempo, escribe en las cartulinas, observa quién necesita más apoyo. Algunos talleres se hicieron con una sola persona.</p></div></div></div></section>`;

  h += `<section class="alt" id="replicar"><div class="wrap"><div class="kicker">Cómo replicarlo</div><h2>Para hacer un taller con tu equipo u otras organizaciones</h2>
   <ol class="steps">
   <li><div><h3>Elige el taller</h3><p>Mira la cronología y elige el que responde a lo que tu grupo necesita ahora. Cada uno se entiende por separado, aunque ganan fuerza en conjunto.</p></div></li>
   <li><div><h3>Lee la página del taller</h3><p>En 10 minutos entiendes qué se logra, cómo es cada momento y qué puede salir mal.</p></div></li>
   <li><div><h3>Descarga y adapta las herramientas</h3><p>Imprime las plantillas, cámbiales el logo, ajusta los ejemplos a tu territorio.</p></div></li>
   <li><div><h3>Prepara el espacio</h3><p>Una sala con mesas, cartulinas, plumones, cinta y tarjetas. Llega 30 minutos antes. Alguien que conduce y, si se puede, otra persona que acompaña.</p></div></li>
   <li><div><h3>Facilita y acompaña después</h3><p>Sigue el paso a paso. Después, escribe a las organizaciones para ver cómo van con la tarea. Si alguna organización se quedó atrás, se la acompaña.</p></div></li></ol>
   <div class="grid g3" style="margin-top:22px"><div class="card"><h3>Cuántas personas</h3><p>Pensado para 4 a 7 organizaciones y 12 a 15 personas por sesión.</p></div><div class="card"><h3>Cuánto tiempo</h3><p>2 a 2 horas y media por taller, más el acompañamiento entre sesiones.</p></div><div class="card"><h3>Qué se usa</h3><p>Papel, cartulinas y tarjetas. No hace falta proyector, internet ni conocimientos técnicos previos.</p></div></div></div></section>`;


  h += `<section class="alt" id="glosario"><div class="wrap"><div class="kicker">Glosario rápido</div><h2>Palabras que verás en esta página</h2><dl class="glos">
   <dt>OBC</dt><dd>Organización de base comunitaria: grupos de personas que se organizan desde su propio barrio o comunidad.</dd>
   <dt>Facilitar</dt><dd>Conducir un taller sin dar clases: hacer preguntas, ordenar la conversación y cuidar el tiempo.</dd>
   <dt>Incidencia</dt><dd>Lo que hacemos para que quienes toman decisiones (una municipalidad, un centro de salud) cambien algo que nos afecta.</dd>
   <dt>Cartulina</dt><dd>Papel grande pegado en la pared donde se dibuja o escribe para que todas vean.</dd>
   <dt>Entregable</dt><dd>Lo concreto con lo que sale cada organización de un taller: un mapa, un flujograma, un protocolo.</dd>
   <dt>Plenaria</dt><dd>El momento en que todas las organizaciones comparten lo que trabajaron.</dd></dl></div></section>`;
  h += foot;
  return h;
}

fs.writeFileSync(path.join(OUT, 'index.html'), home());
labs.forEach((l, i) => fs.writeFileSync(path.join(OUT, l.id + '.html'), labPage(l, i)));
console.log('OK', labs.length + 1, 'páginas');
