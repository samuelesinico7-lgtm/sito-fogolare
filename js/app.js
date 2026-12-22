/* =====================================================================
   AL FOGOLARE, comportamento del sito. Nessuna libreria esterna.
   I contenuti stanno in dati.js: qui non c'è niente da aggiornare.
   ===================================================================== */
(() => {
  'use strict';
  const B = window.FOGOLARE;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const html = document.documentElement;
  const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  html.classList.add('js'); // con una rete molto lenta l'avvio in index.html l'ha già tolta
  html.classList.toggle('vivo', !fermo);
  const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const pulito = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Se una parte ha un dato sbagliato, le altre continuano a funzionare */
  const prova = (nome, f) => { try { f(); } catch (e) { console.error(`Al Fogolare, ${nome}:`, e); } };
  const avvisa = (t) => { const a = $('#avviso'); a.textContent = t; a.classList.add('si'); clearTimeout(avvisa.t); avvisa.t = setTimeout(() => a.classList.remove('si'), 2600); };

  /* ---------- Date e orari, sempre sull'ora italiana ---------- */
  const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const maiuscola = (s) => s[0].toUpperCase() + s.slice(1);
  const minuti = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const breve = (t) => t.replace(/^0/, '').replace(/:00$/, '');
  const roma = (d = new Date()) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]));
    return { iso: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
  };
  const giornoDi = (iso) => { const d = new Date(`${iso}T12:00:00Z`); return { d, sett: d.getUTCDay(), n: d.getUTCDate(), mese: d.getUTCMonth(), anno: d.getUTCFullYear() }; };
  const piuGiorni = (iso, n) => { const { d } = giornoDi(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const estesa = (iso) => { const g = giornoDi(iso); return `${GIORNI[g.sett]} ${g.n} ${MESI[g.mese]}`; };
  const istante = (iso, ora) => {
    const base = Date.parse(`${iso}T${ora}:00Z`), r = roma(new Date(base));
    return new Date(base - (Date.parse(`${r.iso}T00:00:00Z`) + r.min * 6e4 - base));
  };
  const pasqua = (a) => { const x = a % 19, b = Math.floor(a / 100), c = a % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * x + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((x + 11 * h + 19 * l) / 433), n = h + l - 7 * m + 90, me = Math.floor(n / 25); return `${a}-${String(me).padStart(2, '0')}-${String((n + 33 * me + 19) % 32).padStart(2, '0')}`; };
  const festivo = (iso) => ['01-01', '01-06', '04-25', '05-01', '06-02', '08-15', '11-01', '12-08', '12-24', '12-25', '12-26', '12-31'].includes(iso.slice(5)) || pasqua(+iso.slice(0, 4)) === iso;
  const inFerie = (iso) => !!B.ferie && iso.slice(5) >= B.ferie.dal && iso.slice(5) <= B.ferie.al;
  /* I servizi di un giorno, in ordine: [["pranzo", "12:00", "15:00"], ...] */
  const serviziDi = (iso) => (inFerie(iso) || B.chiusure.includes(iso) ? [] : Object.entries(B.orari[giornoDi(iso).sett] || {}).map(([k, [a, c]]) => [k, a, c]).sort((x, y) => x[1].localeCompare(y[1])));
  /* Quelli ancora prenotabili: per oggi, solo se non sono già finiti */
  const liberi = (iso, ora) => serviziDi(iso).filter(([, , c]) => iso > ora.iso || (iso === ora.iso && ora.min < minuti(c) - 60));

  prova('stato', () => {
    const scrivi = () => {
      const ora = roma(), adesso = serviziDi(ora.iso).find(([, a, c]) => ora.min >= minuti(a) && ora.min < minuti(c));
      let testo = '';
      if (adesso) testo = festivo(ora.iso) ? 'Oggi è festivo: chiama per sapere se siamo aperti' : `Siamo aperti, fino alle ${breve(adesso[2])}`;
      for (let i = 0; i < 80 && !testo; i++) {
        const g = piuGiorni(ora.iso, i), s = serviziDi(g).find(([, a]) => i || ora.min < minuti(a));
        if (!s) continue;
        const quando = i === 0 ? (s[0] === 'cena' ? 'stasera' : 'oggi') : i === 1 ? 'domani' : i < 7 ? GIORNI[giornoDi(g).sett] : estesa(g);
        testo = `${inFerie(ora.iso) ? 'Siamo in ferie' : 'Ora chiuso'}, riapre ${quando} alle ${breve(s[1])}${festivo(g) ? ' (festivo: chiama prima)' : ''}`;
      }
      $$('[data-stato]').forEach((e) => { e.textContent = testo; });
    };
    scrivi(); setInterval(scrivi, 60000);
    const o = (s) => (s ? `${s[0]} – ${s[1]}` : '');
    $('#orari').innerHTML = [1, 2, 3, 4, 5, 6, 0].map((g) => {
      const s = B.orari[g], q = g === giornoDi(roma().iso).sett;
      return `<tr${q ? ' class="oggi"' : ''}><th scope="row">${maiuscola(GIORNI[g])}${q ? '<span class="solo-lettori"> (oggi)</span>' : ''}</th>${s ? `<td>${o(s.pranzo)}</td><td>${o(s.cena)}</td>` : '<td colspan="2">chiuso</td>'}</tr>`;
    }).join('');
    const md = (x) => { const [m, g] = x.split('-').map(Number); return `${g} ${MESI[m - 1]}`; };
    if (B.ferie) $('#ferie').textContent = `Ferie dal ${md(B.ferie.dal)} al ${md(B.ferie.al)}.`; else $('#ferie').remove();
    $('#anno').textContent = roma().iso.slice(0, 4);
    if (B.partitaIva) $('#piva').textContent = `, P. IVA ${B.partitaIva}`;
    if (!B.bozza) $$('[data-bozza]').forEach((e) => e.remove());
  });

  /* ---------- La carta ---------- */
  prova('carta', () => {
    const lista = $('#piatti'), indice = $('#indice'), filtri = $('#filtri'), vetrina = $('#vetrina');
    const euro = (p) => `${Number(p).toLocaleString('it-IT', { minimumFractionDigits: p % 1 ? 2 : 0 })} €`;
    const etichette = [...new Set(B.carta.flatMap((c) => c.piatti.flatMap((p) => p.etichette || [])))];
    let scelta = '', attiva = '';
    indice.innerHTML = `<ul>${B.carta.map((c) => `<li><a href="#carta-${c.id}">${pulito(c.nome)}</a></li>`).join('')}</ul>`;
    vetrina.innerHTML = B.carta.filter((c) => c.foto).map((c) => `<img src="${pulito(c.foto)}" alt="" width="800" height="1000" loading="lazy" data-di="carta-${c.id}">`).join('');
    /* Le foto nascoste nell'arco si caricano poco prima di arrivare, tutte insieme: così il cambio non lampeggia */
    new IntersectionObserver((v, io) => { if (v.some((x) => x.isIntersecting) && vetrina.offsetWidth) { $$('img', vetrina).forEach((i) => { i.loading = 'eager'; }); io.disconnect(); } }, { rootMargin: '900px 0px' }).observe(lista);
    const segna = () => {
      const s = $$('.categoria', lista); if (!s.length) return;
      const riga = parseFloat(getComputedStyle(s[0]).scrollMarginTop) + 14;
      const id = s.reduce((x, c) => (c.getBoundingClientRect().top <= riga ? c.id : x), s[0].id);
      if (id === attiva) return; attiva = id;
      $$('img', vetrina).forEach((i) => i.classList.toggle('si', i.dataset.di === id));
      $$('a', indice).forEach((a) => { const si = a.hash === `#${id}`; a.setAttribute('aria-current', si); const u = a.closest('ul'); if (si && u.scrollWidth > u.clientWidth) u.scrollTo({ left: a.offsetLeft - 20, behavior: fermo ? 'auto' : 'smooth' }); });
    };
    const disegna = () => {
      lista.innerHTML = B.carta.map((c) => {
        const piatti = c.piatti.filter((p) => !scelta || (p.etichette || []).includes(scelta));
        if (scelta && !piatti.length) return '';
        return `<section class="categoria" id="carta-${c.id}" aria-labelledby="ct-${c.id}">${c.foto ? `<img class="categoria-foto" src="${pulito(c.foto)}" alt="${pulito(c.alt)}" width="800" height="1000" loading="lazy">` : ''}<h3 id="ct-${c.id}">${pulito(c.nome)}</h3>${c.testo ? `<p class="intro">${pulito(c.testo)}</p>` : ''}<ul>${piatti.map((p) => `<li class="piatto"><span class="piatto-nome">${pulito(p.nome)}</span>${p.prezzo != null ? `<span class="piatto-prezzo">${euro(p.prezzo)}</span>` : ''}${p.testo ? `<p class="piatto-testo">${pulito(p.testo)}</p>` : ''}${p.nota ? `<p class="piatto-nota">${pulito(p.nota)}</p>` : ''}${p.allergeni?.length ? `<p class="piatto-testo">Allergeni: ${p.allergeni.join(', ')}</p>` : ''}</li>`).join('')}</ul></section>`;
      }).join('');
      $$('a', indice).forEach((a) => { a.parentElement.hidden = !$(a.hash); });
      attiva = ''; segna();
    };
    disegna();
    if (etichette.length > 1) {
      filtri.innerHTML = [['', 'Tutto'], ...etichette.map((e) => [e, `Solo ${e}`])].map(([v, t]) => `<button type="button" value="${pulito(v)}" aria-pressed="${!v}">${pulito(t)}</button>`).join('');
      filtri.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; scelta = b.value; $$('button', filtri).forEach((x) => x.setAttribute('aria-pressed', x === b)); disegna(); });
    } else filtri.remove();
    let sotto = '';
    if (B.cartaCompleta) $('#carta-intro').textContent = 'I piatti seguono la stagione: se cerchi qualcosa in particolare, chiedilo quando prenoti.';
    else sotto += `<div class="carta-nota"><p>Vuoi sapere cosa c’è oggi, i prezzi o gli allergeni?</p><a class="tasto tasto-pieno" href="tel:${B.telefono}">Chiama ${B.telefonoLeggibile}</a></div>`;
    if (B.carta.some((c) => c.piatti.some((p) => p.allergeni?.length))) sotto += `<details class="legenda"><summary>Legenda degli allergeni</summary><ol>${Object.entries(B.allergeni).map(([n, a]) => `<li>${n}. ${pulito(a)}</li>`).join('')}</ol></details>`;
    $('#carta-sotto').innerHTML = sotto;
    let attesa = 0;
    addEventListener('scroll', () => { if (!attesa) attesa = requestAnimationFrame(() => { attesa = 0; segna(); }); }, { passive: true });
  });

  /* ---------- Recensioni e foto del locale ---------- */
  prova('recensioni', () => {
    $('#frasi').innerHTML = B.recensioni.map((r) => `<blockquote data-entra><p>${pulito(r.testo)}</p><footer>${pulito(r.autore)}, ${pulito(r.quando)}${r.taglio ? ' (estratto)' : ''}</footer></blockquote>`).join('');
  });
  prova('foto', () => {
    if ((B.foto || []).length < 3) return;
    $('#galleria-riga').innerHTML = B.foto.map((f) => `<li><img src="${pulito(f.foto)}" alt="${pulito(f.alt)}" loading="lazy"></li>`).join('');
    $('#galleria').hidden = false;
  });

  /* ---------- Prenota: un calendario che conosce orari, ferie e chiusure ---------- */
  prova('prenota', () => {
    const ora = roma(), griglia = $('#giorni'), nome = $('#mese-nome'), scelte = $$('#pasto input');
    let giorno = ora.iso;
    for (let i = 0; i < 120 && (!liberi(giorno, ora).length || festivo(giorno)); i++) giorno = piuGiorni(giorno, 1);
    let pasto = liberi(giorno, ora)[0]?.[0] || 'cena', persone = 2;
    const primo = ora.iso.slice(0, 7);
    let mese = giorno.slice(0, 7);
    const sposta = (m, n) => { const d = new Date(`${m}-15T12:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
    const ultimo = sposta(primo, 5);

    const riassumi = () => {
      const s = liberi(giorno, ora), corrente = s.find(([k]) => k === pasto) || s[0];
      pasto = corrente[0];
      scelte.forEach((i) => {
        const x = s.find(([k]) => k === i.value);
        i.disabled = !x; i.checked = i.value === pasto;
        $('small', i.parentElement).textContent = x ? `dalle ${breve(x[1])} alle ${breve(x[2])}` : 'chiuso';
      });
      $('#persone').textContent = persone; $('#meno').disabled = persone <= 1; $('#piu').disabled = persone >= 40;
      const extra = festivo(giorno) ? ' È un giorno festivo: chiedi se sono aperti.' : persone > 12 ? ' Siete in tanti: la sala ha quaranta posti, chiamate per tempo.' : '';
      $('#riepilogo').innerHTML = `<b>${maiuscola(estesa(giorno))} a ${pasto}, ${persone === 1 ? 'una persona' : `${persone} persone`}.</b>${extra}`;
    };
    const disegna = (fuoco) => {
      const [a, m] = mese.split('-').map(Number), quanti = new Date(Date.UTC(a, m, 0)).getUTCDate();
      nome.textContent = `${maiuscola(MESI[m - 1])} ${a}`;
      $('#mese-prima').disabled = mese <= primo; $('#mese-dopo').disabled = mese >= ultimo;
      griglia.innerHTML = Array.from({ length: quanti }, (_, i) => {
        const iso = `${mese}-${String(i + 1).padStart(2, '0')}`, ok = liberi(iso, ora).length > 0;
        const perche = ok ? (festivo(iso) ? ', festivo' : '') : iso < ora.iso ? ', passato' : inFerie(iso) ? ', ferie' : ', chiuso';
        return `<button type="button" class="giorno${ok && festivo(iso) ? ' festa' : ''}" data-iso="${iso}" aria-label="${estesa(iso)}${perche}" aria-pressed="${iso === giorno}"${ok ? '' : ' disabled'}${i ? '' : ` style="grid-column-start: ${(giornoDi(iso).sett + 6) % 7 + 1}"`}>${i + 1}</button>`;
      }).join('');
      $('#festivi').style.visibility = $('.festa', griglia) ? '' : 'hidden';
      if (fuoco) $(`[data-iso="${fuoco}"]`, griglia)?.focus();
    };
    const scegli = (iso) => { giorno = iso; $$('.giorno', griglia).forEach((b) => b.setAttribute('aria-pressed', b.dataset.iso === iso)); riassumi(); };
    griglia.addEventListener('click', (e) => { const b = e.target.closest('.giorno'); if (b) scegli(b.dataset.iso); });
    /* Con le frecce si passa da un giorno aperto all'altro, anche tra un mese e il successivo */
    griglia.addEventListener('keydown', (e) => {
      const passo = { ArrowRight: 1, ArrowDown: 7, ArrowLeft: -1, ArrowUp: -7 }[e.key], da = e.target.dataset?.iso;
      if (!passo || !da) return;
      e.preventDefault();
      let g = piuGiorni(da, passo);
      for (let i = 0; i < 70 && !liberi(g, ora).length; i++) g = piuGiorni(g, passo);
      if (!liberi(g, ora).length || g.slice(0, 7) > ultimo) return;
      if (g.slice(0, 7) !== mese) { mese = g.slice(0, 7); disegna(g); } else $(`[data-iso="${g}"]`, griglia).focus();
    });
    $('#mese-prima').addEventListener('click', () => { mese = sposta(mese, -1); disegna(); });
    $('#mese-dopo').addEventListener('click', () => { mese = sposta(mese, 1); disegna(); });
    scelte.forEach((i) => i.addEventListener('change', () => { pasto = i.value; riassumi(); }));
    $('#meno').addEventListener('click', () => { persone--; riassumi(); });
    $('#piu').addEventListener('click', () => { persone++; riassumi(); });
    disegna(); riassumi();

    $('#copia').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(B.telefonoLeggibile); avvisa('Numero copiato'); } catch { avvisa(`Il numero è ${B.telefonoLeggibile}`); }
    });
    $('#agenda').addEventListener('click', () => {
      const s = liberi(giorno, ora).find(([k]) => k === pasto), z = (d) => d.toISOString().replace(/[-:]|\.\d+/g, ''), t = istante(giorno, s[1]);
      const f = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Al Fogolare//Prenota//IT', 'BEGIN:VEVENT', `UID:${giorno}-${pasto}@alfogolare`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(t)}`, `DTEND:${z(new Date(+t + 72e5))}`,
        `SUMMARY:${maiuscola(pasto)} Al Fogolare`, `DESCRIPTION:${persone} ${persone === 1 ? 'persona' : 'persone'}. Da confermare al telefono: ${B.telefonoLeggibile}.`, 'LOCATION:Trattoria Al Fogolare\\, Via Revese 29\\, 36040 Brendola VI', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([f], { type: 'text/calendar' })); a.download = `al-fogolare-${giorno}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      avvisa('Promemoria pronto. Ricordati di chiamare');
    });
  });

  /* ---------- Mappa: Google si carica solo su richiesta ---------- */
  prova('mappa', () => $('#mostra-mappa').addEventListener('click', (e) => {
    const m = $('#mappa'); m.hidden = false;
    m.innerHTML = '<iframe title="Mappa di Google con la Trattoria Al Fogolare" loading="lazy" referrerpolicy="no-referrer" src="https://www.google.com/maps?q=Trattoria+Al+Fogolare,+Via+Revese+29,+36040+Brendola&hl=it&z=15&output=embed"></iframe>';
    e.currentTarget.remove(); m.scrollIntoView({ block: 'center', behavior: fermo ? 'auto' : 'smooth' });
  }));

  /* ---------- Navigazione ---------- */
  prova('navigazione', () => {
    const t = $('#testata'), apri = $('#apri-menu'), nav = $('#nav'), stretta = matchMedia('(max-width: 899px)');
    const menu = (si, fuoco) => {
      t.classList.toggle('menu-aperto', si); apri.setAttribute('aria-expanded', si); html.style.overflow = si ? 'hidden' : '';
      ['contenuto', 'piede'].forEach((x) => { const e = $(`#${x}, .${x}`); if (e) e.inert = si; });
      if (fuoco) (si ? $('a', nav) : apri).focus();
    };
    apri.addEventListener('click', () => menu(!t.classList.contains('menu-aperto'), true));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && t.classList.contains('menu-aperto')) menu(false, true); });
    t.addEventListener('click', (e) => { if (e.target.closest('a') && t.classList.contains('menu-aperto')) menu(false); });
    stretta.addEventListener('change', () => menu(false));
    let prima = scrollY;
    const guarda = () => {
      const y = scrollY, su = y < prima - 4, giu = y > prima + 4;
      t.classList.toggle('piena', y > 30);
      if (y <= 30 || su) t.classList.remove('via'); else if (giu && !t.contains(document.activeElement)) t.classList.add('via');
      html.classList.toggle('testata-visibile', y > 30 && !t.classList.contains('via'));
      if (su || giu) prima = y;
    };
    addEventListener('scroll', guarda, { passive: true }); guarda();
    const voci = $$('.nav ul a');
    const io = new IntersectionObserver((v) => v.forEach((x) => { const a = voci.find((q) => q.hash === `#${x.target.id}`); if (a) a.setAttribute('aria-current', x.isIntersecting); }), { rootMargin: '-45% 0px -50% 0px' });
    voci.forEach((a) => io.observe($(a.hash)));
    $$('[data-apri]').forEach((b) => b.addEventListener('click', () => $(`#${b.dataset.apri}`).showModal()));
    $$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-chiudi]')) d.close(); }));
    document.addEventListener('pointerover', (e) => { const b = e.target.closest?.('.tasto'); if (!b || b.contains(e.relatedTarget)) return; const r = b.getBoundingClientRect(); b.style.setProperty('--mx', `${e.clientX - r.left}px`); b.style.setProperty('--my', `${e.clientY - r.top}px`); });
  });

  /* ---------- Cruda o alla brace ---------- */
  prova('confronto', () => {
    const c = $('#confronto'), i = $('input', c);
    const scrivi = () => { const v = +i.value; c.style.setProperty('--v', v); i.setAttribute('aria-valuetext', v < 12 ? 'Tutta alla brace' : v > 88 ? 'Tutta cruda' : `Cruda per il ${v} per cento`); };
    i.addEventListener('input', () => { c.classList.remove('mostra'); scrivi(); }); scrivi();
    if (!fermo) { const io = new IntersectionObserver((v) => { if (v[0].isIntersecting) { c.classList.add('mostra'); io.disconnect(); } }, { threshold: .55 }); io.observe(c); }
  });

  /* ---------- Ingressi ---------- */
  prova('ingressi', () => {
    /* Si guarda la posizione, non IntersectionObserver: per lui un titolo ancora ritagliato può non esistere */
    let cose = $$('[data-titolo], [data-entra], [data-foto]'), raf = 0;
    const guarda = () => {
      raf = 0; const riga = innerHeight * .92;
      const pronte = cose.filter((e) => e.getClientRects().length && e.getBoundingClientRect().top < riga);
      if (pronte.length) { pronte.forEach((e) => e.classList.add('visto')); cose = cose.filter((e) => !pronte.includes(e)); }
    };
    const chiedi = () => { if (!raf && cose.length) raf = requestAnimationFrame(guarda); };
    addEventListener('scroll', chiedi, { passive: true }); new ResizeObserver(chiedi).observe(document.body); guarda();
  });

  /* ---------- Movimenti legati allo scorrimento ---------- */
  prova('scorrimento', () => {
    if (fermo) return;
    const f = $('.focolare'), scena = $('.scena'), muro = $('.muro'), vuoto = $('.vuoto'), ceppo = $('.ceppo'), anelli = $$('.anello', ceppo), prato = $('.tarassaco'), foto = $('.tarassaco-foto');
    let zoom = 3, larga = .76, raf = 0;
    /* Quanto ingrandire la parete perché la bocca del focolare riempia lo schermo */
    const misura = () => {
      const s = getComputedStyle(vuoto), w = vuoto.offsetWidth - 2 * parseFloat(s.borderLeftWidth), h = vuoto.offsetHeight - $('.mantovana', vuoto).offsetHeight;
      larga = w / scena.clientWidth;
      zoom = Math.max(scena.clientWidth / w, scena.clientHeight / h) * 1.06;
    };
    const giro = () => {
      raf = 0; const H = innerHeight, r = f.getBoundingClientRect();
      if (r.bottom > 0) {
        const p = limita(-r.top / (r.height - H)), k = limita(p / .72), e = k * k;
        scena.style.setProperty('--p', p.toFixed(4));
        const z = 1 + (zoom - 1) * e;
        muro.style.setProperty('--z', z.toFixed(4));
        scena.style.setProperty('--f', (limita(larga * z * 1.03, .77, 1) + p * .05).toFixed(4)); // la foto cresce con la bocca: i suoi bordi non si vedono mai
        f.classList.toggle('dentro', k >= 1);
      }
      const c = ceppo.getBoundingClientRect();
      if (c.bottom > 0 && c.top < H) { const q = limita((H * .92 - c.top) / (H * .8)); anelli.forEach((a, i) => a.style.setProperty('--a', limita(q * 8 - i).toFixed(3))); }
      const t = prato.getBoundingClientRect();
      if (t.bottom > 0 && t.top < H) foto.style.translate = `0 ${((t.top + t.height / 2 - H / 2) / H * -46).toFixed(1)}px`;
    };
    const chiedi = () => { if (!raf) raf = requestAnimationFrame(giro); };
    addEventListener('scroll', chiedi, { passive: true });
    new ResizeObserver(() => { misura(); chiedi(); }).observe(vuoto);
    misura(); giro();
  });

  /* ---------- Quello che vola: faville sopra il fuoco, semi sopra il prato ---------- */
  prova('volo', () => {
    if (fermo) return;
    const caso = (a, b) => a + Math.random() * (b - a);
    /* Il seme si disegna una volta sola e poi si copia: costa molto meno */
    const seme = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
      x.strokeStyle = '#fff'; x.lineCap = 'round'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(32, 58); x.lineTo(32, 26); x.stroke();
      x.lineWidth = 1; for (let i = -5; i <= 5; i++) { const a = i / 5 * 1.25; x.beginPath(); x.moveTo(32, 27); x.lineTo(32 + Math.sin(a) * 25, 27 - Math.cos(a) * 21); x.stroke(); }
      x.fillStyle = '#E9DDB4'; x.beginPath(); x.ellipse(32, 58, 2, 5, 0, 0, 7); x.fill(); return c;
    })();
    const avvia = (tela, tipo) => {
      const x = tela.getContext('2d'), stretto = innerWidth < 700;
      let w = 0, h = 0, dpr = 1, visibile = false, raf = 0, ultimo = 0, vento = 0; const cose = [];
      const adatta = () => { dpr = Math.min(devicePixelRatio || 1, 1.5); w = tela.clientWidth; h = tela.clientHeight; tela.width = w * dpr; tela.height = h * dpr; };
      const favilla = () => ({ x: w / 2 + caso(-.2, .2) * Math.min(w, 1100), y: h * caso(.86, .98), vx: caso(-14, 14), vy: -caso(70, 190), f: caso(0, 6.3), g: caso(1, 2.6), vita: 0, dura: caso(1.6, 4.4) });
      const volante = (raffica) => ({ x: raffica ? caso(.05, .95) * w : -40, y: raffica ? h * caso(.45, .95) : h * caso(.1, .8), vx: caso(16, 42), vy: raffica ? -caso(30, 120) : -caso(2, 12), f: caso(0, 6.3), g: caso(16, stretto ? 30 : 44), vita: 0, dura: caso(8, 15) });
      const numero = tipo === 'faville' ? (stretto ? 26 : 48) : (stretto ? 9 : 16);
      const passo = (t) => {
        raf = visibile ? requestAnimationFrame(passo) : 0;
        const dt = Math.min((t - ultimo) / 1000, .05); ultimo = t; vento *= Math.pow(.35, dt);
        if (cose.length < numero && Math.random() < dt * (tipo === 'faville' ? 22 : 1.6)) cose.push(tipo === 'faville' ? favilla() : volante());
        x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
        for (let i = cose.length - 1; i >= 0; i--) {
          const c = cose[i]; c.vita += dt; const q = c.vita / c.dura;
          if (q >= 1 || c.y < -50 || c.x > w + 60) { cose.splice(i, 1); continue; }
          if (tipo === 'faville') {
            c.x += (c.vx + Math.sin(c.vita * 3 + c.f) * 26) * dt; c.y += c.vy * dt; c.vy *= 1 - .18 * dt;
            x.globalAlpha = Math.min(1, q * 8) * (1 - q * q); x.fillStyle = q < .35 ? '#FFD98A' : q < .7 ? '#FF8A2B' : '#D8371A';
            x.beginPath(); x.arc(c.x, c.y, c.g * (1 - q * .5), 0, 7); x.fill();
          } else {
            c.x += (c.vx + vento * 260 + Math.sin(c.vita + c.f) * 12) * dt; c.y += (c.vy + Math.sin(c.vita * .8 + c.f) * 10 - vento * 34) * dt; c.vy += (3 - c.vy) * .35 * dt;
            x.globalAlpha = Math.min(1, c.vita * 2) * Math.min(1, (1 - q) * 5) * .92;
            const a = Math.sin(c.vita * .9 + c.f) * .35 + .3 + vento * .5, s = c.g / 64; x.setTransform(dpr * s * Math.cos(a), dpr * s * Math.sin(a), -dpr * s * Math.sin(a), dpr * s * Math.cos(a), c.x * dpr, c.y * dpr);
            x.drawImage(seme, -32, -40); x.setTransform(dpr, 0, 0, dpr, 0, 0);
          }
        }
        x.globalAlpha = 1;
      };
      new ResizeObserver(adatta).observe(tela); adatta();
      new IntersectionObserver((v) => { visibile = v[v.length - 1].isIntersecting; if (visibile && !raf) { ultimo = performance.now(); raf = requestAnimationFrame(passo); } }).observe(tela);
      return () => { vento = 1; for (let i = 0; i < (stretto ? 34 : 70); i++) cose.push(volante(true)); };
    };
    avvia($('.faville'), 'faville');
    const soffia = avvia($('.semi'), 'semi');
    $('#soffia').addEventListener('click', soffia);
  });

  requestAnimationFrame(() => html.classList.add('pronto'));
})();
