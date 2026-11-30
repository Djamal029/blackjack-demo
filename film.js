/* Démo animée de Black Jack : un seul timeline GSAP joue la vente, puis la vue du gérant.
   Tout ce qui change de texte (sous-titres, compteurs, saisie, classes) est recalculé à partir du temps,
   donc on peut revenir en arrière, sauter à une étape ou changer de vitesse sans rien casser. */
(() => {
  const $ = (s) => document.querySelector(s);
  const E = (id) => document.getElementById(id);
  const stage = $("#stage"), vp = $("#viewport");
  const fmt = (n) => Math.round(n).toLocaleString("fr-FR").replace(/ | /g, " ");

  let scale = 1;
  function fit() { scale = vp.clientWidth / 1600; stage.style.transform = `scale(${scale})`; }
  fit(); window.addEventListener("resize", fit);
  if (!window.gsap) { $("#cap").textContent = "La démo animée n'a pas pu se charger."; return; }
  const gsap = window.gsap;
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(build);
  function build() {

  function pos(el, dx = 0, dy = 0) {
    const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    return { x: (r.left - s.left + r.width / 2) / scale + dx, y: (r.top - s.top + r.height / 2) / scale + dy };
  }

  // ---------- états qui dépendent du temps ----------
  const caps = [], states = new Map(), counters = [], typings = [];
  const cap = (t, k, text) => caps.push([t, k, text]);
  function state(el, t, props) {
    if (!states.has(el)) states.set(el, { base: { html: el.innerHTML, cls: el.className }, list: [], content: false });
    const s = states.get(el);
    if ("text" in props || "html" in props) s.content = true;
    s.list.push(Object.assign({ t }, props));
  }
  const count = (el, t0, d, from, to, pre = "") => counters.push({ el, t0, d, from, to, pre });
  const type = (el, t0, d, text, empty = "…") => typings.push({ el, t0, d, text, empty });

  const tl = gsap.timeline({ paused: true, onUpdate: render, onComplete: () => setPlay(false) });
  const cur = E("cursor"), ring = E("ring");
  gsap.set(cur, { x: 820, y: 760 });
  const move = (el, t, d = 0.8) => { const p = pos(el); tl.to(cur, { x: p.x, y: p.y, duration: d, ease: "power2.inOut" }, t); };
  function click(el, t) {
    tl.fromTo(ring, { scale: 0.4, opacity: 1 }, { scale: 1.6, opacity: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, t);
    tl.to(el, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 }, t);
  }
  // déplacer puis cliquer : renvoie le temps après le clic
  const tap = (el, t, d = 0.8) => { move(el, t, d); click(el, t + d + 0.1); return t + d + 0.25; };
  const show = (el, t, d = 0.45) => tl.fromTo(el, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: d, ease: "power2.out", immediateRender: false }, t);
  const hide = (el, t, d = 0.35) => tl.to(el, { autoAlpha: 0, duration: d }, t);
  const swap = (from, to, t) => { hide(from, t, 0.25); show(to, t + 0.15, 0.4); };
  const CH = [];
  const chapter = (label, t) => CH.push([label, t]);
  let t;

  // ===== 1. Pourquoi =====
  t = 0; chapter("Pourquoi", t);
  cap(t, "Pourquoi un logiciel ?", "Quatre raisons d'équiper les boutiques Black Jack.");
  show(E("ct-intro"), t + 0.2, 0.7);
  tl.from(["#why1", "#why2", "#why3", "#why4"], { autoAlpha: 0, x: -30, stagger: 0.7, duration: 0.6 }, t + 1);
  cap(t + 5, "Pourquoi un logiciel ?", "Voici une vente complète, puis ce que voit le gérant le soir.");
  hide(E("ct-intro"), t + 8, 0.5);

  // ===== 2. Scan du code-barres =====
  t = 8.6; chapter("Code-barres", t);
  cap(t, "Code-barres", "14 h 12, Boutique 1 à Cocody. Mme Kouassi apporte une robe wax. Awa passe la douchette sur le code-barres de l'étiquette.");
  t = tap(E("qr-btn"), t + 0.3, 1);
  show(E("scanner"), t, 0.4);
  tl.fromTo(E("laser"), { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.35, ease: "power2.out", immediateRender: false }, t + 0.5);
  tl.to(E("laser"), { opacity: 0.25, duration: 0.12, repeat: 7, yoyo: true }, t + 0.9);
  state(E("scan-msg"), t + 2.3, { text: "Bip ! ✓ Robe wax évasée, M, violet · 2001001000011", cls: "ok" });
  cap(t + 2.3, "Code-barres", "Bip : l'article est trouvé en une seconde, avec sa taille et sa couleur, sans rien taper.");
  hide(E("scanner"), t + 3.6);
  show(E("pk-robe"), t + 3.8, 0.4);
  t += 4.3;
  t = tap(E("pr-m"), t, 0.6); state(E("pr-m"), t, { cls: "sel" });
  t = tap(E("pr-vio"), t + 0.1, 0.5); state(E("pr-vio"), t, { cls: "sel" });
  cap(t, "Code-barres", "La fiche montre le stock des deux boutiques : 4 ici, 1 à Yopougon.");
  t = tap(E("pr-add"), t + 0.6, 0.6);
  hide(E("pk-robe"), t + 0.1, 0.25);
  show(E("l1"), t + 0.2);
  count(E("subtotal"), t + 0.3, 0.6, 0, 18000); count(E("total"), t + 0.3, 0.6, 0, 18000); count(E("rest"), t + 0.3, 0.6, 0, 18000);

  // ===== 3. Par catégorie, puis par marque =====
  t += 1.2; chapter("Catégorie et marque", t);
  cap(t, "Catégorie et marque", "Elle veut aussi une chemise pour son mari. Awa ouvre la catégorie Chemises et polos.");
  t = tap(E("tab-chem"), t + 0.2, 0.9);
  state(E("tab-all"), t, { cls: "tab " }); state(E("tab-chem"), t, { cls: "tab on" });
  swap(E("g-all"), E("g-chem"), t); swap(E("br-all"), E("br-chem"), t);
  cap(t + 0.6, "Catégorie et marque", "Puis la marque qu'il aime : Zara.");
  t = tap(E("bc-zara"), t + 1.2, 0.8);
  state(E("bc-all"), t, { cls: "brand " }); state(E("bc-zara"), t, { cls: "brand on" });
  swap(E("g-chem"), E("g-chem-zara"), t);
  state(E("c-chem"), t + 0.5, { cls: "hl" });
  cap(t + 0.5, "Catégorie et marque", "Chemise en lin Zara : 2 ici, 3 à Yopougon. Elle prend un L beige.");
  t = tap(E("c-chem"), t + 1.6, 0.6);
  show(E("pk-chem"), t, 0.4);
  t = tap(E("pc-l"), t + 0.5, 0.6); state(E("pc-l"), t, { cls: "sel" });
  t = tap(E("pc-beige"), t + 0.1, 0.5); state(E("pc-beige"), t, { cls: "sel" });
  t = tap(E("pc-add"), t + 0.2, 0.6);
  hide(E("pk-chem"), t + 0.1, 0.25);
  show(E("l2"), t + 0.2);
  count(E("subtotal"), t + 0.3, 0.6, 18000, 30000); count(E("total"), t + 0.3, 0.6, 18000, 30000); count(E("rest"), t + 0.3, 0.6, 18000, 30000);

  // ===== 4. Disponibilité dans l'autre boutique =====
  t += 1.2; chapter("Disponibilité", t);
  cap(t, "Disponibilité", "« Vous avez des baskets Nike en 42 ? » Awa ouvre Chaussures, puis Nike.");
  t = tap(E("tab-shoes"), t + 0.2, 0.9);
  state(E("tab-chem"), t, { cls: "tab " }); state(E("tab-shoes"), t, { cls: "tab on" });
  swap(E("g-chem-zara"), E("g-shoes"), t); swap(E("br-chem"), E("br-shoes"), t);
  t = tap(E("bs-nike"), t + 1.3, 0.8);
  state(E("bs-all"), t, { cls: "brand " }); state(E("bs-nike"), t, { cls: "brand on" });
  swap(E("g-shoes"), E("g-shoes-nike"), t);
  state(E("c-nike"), t + 0.5, { cls: "hl" });
  cap(t + 0.5, "Disponibilité", "Plus de stock ici, mais 2 paires à Yopougon : la cliente ne repart pas les mains vides.");
  show(E("transfer"), t + 2.6, 0.45);
  cap(t + 2.6, "Disponibilité", "Awa demande un transfert entre les deux boutiques. Les baskets arrivent demain.");
  hide(E("transfer"), t + 5.6);
  t += 6;

  // ===== 5. Remise =====
  chapter("Remise", t);
  cap(t, "Remise", "Elle discute le prix. Awa accorde une remise de 3 500 FCFA.");
  t = tap(E("rem-btn"), t + 0.3, 0.8);
  count(E("rem"), t, 0.8, 0, 3500, "−"); count(E("total"), t, 0.8, 30000, 26500); count(E("rest"), t, 0.8, 30000, 26500);
  show(E("minok"), t + 1);
  cap(t + 1.1, "Remise", "Le logiciel vérifie que le prix reste au-dessus du minimum fixé par le gérant : 25 000 FCFA. En dessous, il faudrait son accord.");
  t += 4.2;

  // ===== 6. Paiement mixte =====
  chapter("Paiement", t);
  cap(t, "Paiement", "Elle paie 20 000 FCFA avec MTN MoMo. Awa note la référence de la transaction, pour vérifier le soir.");
  t = tap(E("m-mtn"), t + 0.3, 0.8); state(E("m-mtn"), t, { cls: "mode sel" });
  show(E("p1"), t + 0.1);
  type(E("ref"), t + 0.5, 1.6, "MP261130.1414.K7");
  count(E("rest"), t + 2.3, 0.6, 26500, 6500);
  t += 3.3;
  cap(t, "Paiement", "Pour le reste, elle tend un billet de 10 000 FCFA. Awa tape le montant reçu.");
  t = tap(E("m-esp"), t + 0.2, 0.7); state(E("m-esp"), t, { cls: "mode sel" });
  show(E("p2"), t + 0.1);
  count(E("cash"), t + 0.3, 0.7, 0, 10000);
  state(E("rest-l"), t + 1.1, { text: "Payé" }); count(E("rest"), t + 1.1, 0.4, 6500, 0);
  show(E("change"), t + 1.5);
  count(E("chg"), t + 1.6, 0.8, 0, 3500);
  cap(t + 1.7, "Paiement", "Le logiciel calcule la monnaie à rendre : 3 500 FCFA. Plus d'erreur de calcul au comptoir.");
  t = tap(E("validate"), t + 3.4, 0.8);

  // ===== 7. Ticket =====
  chapter("Ticket", t);
  cap(t, "Ticket", "La vente est validée et le ticket s'imprime, avec le détail du paiement.");
  show(E("printer"), t + 0.1, 0.3);
  tl.fromTo(E("ticket"), { clipPath: "inset(0 0 100% 0)", y: -40 }, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 3.2, ease: "steps(26)", immediateRender: false }, t + 0.5);
  hide(E("printer"), t + 5.6);
  t += 5.8;

  // ===== 8. Enregistrement =====
  chapter("Enregistrement", t);
  cap(t, "Enregistrement", "La vente est enregistrée. Le stock de la boutique baisse tout seul, et le tableau de bord du gérant est mis à jour.");
  show(E("saved"), t + 0.1, 0.5);
  tl.from("#saved span", { autoAlpha: 0, y: 10, stagger: 0.6, duration: 0.4 }, t + 0.7);
  hide(E("saved"), t + 4.8);
  t += 5.2;

  // ===== 9. Tableau de bord du gérant =====
  chapter("Tableau de bord", t);
  cap(t, "Tableau de bord", "Le soir, le gérant ouvre le tableau de bord sur son ordinateur.");
  const t9 = tap(E("nav-dash"), t, 0.9);
  state(E("nav-caisse"), t9, { cls: "nav " }); state(E("nav-dash"), t9, { cls: "nav on" });
  state(E("win-title"), t9, { text: "Black Jack · Tableau de bord · Gérant" }); state(E("side-user"), t9, { text: "Gérant · administrateur" });
  hide(E("scr-caisse"), t9, 0.3); show(E("scr-dash"), t9 + 0.2, 0.5);
  tl.from("#scr-dash .kpi", { autoAlpha: 0, y: 30, stagger: 0.1, duration: 0.5 }, t9 + 0.4);
  tl.from("#scr-dash .hb i", { width: 0, stagger: 0.05, duration: 0.6, ease: "power3.out" }, t9 + 0.7);
  tl.from("#scr-dash .tops > div", { autoAlpha: 0, x: -20, stagger: 0.12, duration: 0.4 }, t9 + 0.8);
  tl.from("#week i", { scaleY: 0, transformOrigin: "50% 100%", stagger: 0.02, duration: 0.5 }, t9 + 0.9);
  t = t9 + 2.4;
  cap(t, "Tableau de bord", "La vente de Mme Kouassi arrive : les ventes du jour, la marge, la part d'Awa et celle de MTN MoMo augmentent.");
  const kp = document.querySelectorAll("#scr-dash .kpi");
  [0, 1, 2].forEach((i) => { state(kp[i], t + 0.3, { cls: "kpi bump" }); state(kp[i], t + 3, { cls: "kpi " }); });
  count(E("k-ca"), t + 0.4, 1.4, 460000, 486500); count(E("k-marge"), t + 0.4, 1.4, 199200, 210700); count(E("k-b1"), t + 0.4, 1.4, 264500, 291000);
  count(E("v-awa-n"), t + 0.5, 1.2, 148000, 174500); count(E("mo-esp-n"), t + 0.5, 1.2, 164500, 171000); count(E("mo-mtn-n"), t + 0.5, 1.2, 54000, 74000);
  count(E("top-robe"), t + 0.5, 0.6, 6, 7);
  tl.fromTo(E("v-awa"), { width: "85%" }, { width: "99.7%", duration: 1.2, immediateRender: false }, t + 0.5);
  tl.fromTo(E("mo-esp"), { width: "96%" }, { width: "100%", duration: 1.2, immediateRender: false }, t + 0.5);
  tl.fromTo(E("mo-mtn"), { width: "31.6%" }, { width: "43.3%", duration: 1.2, immediateRender: false }, t + 0.5);
  tl.fromTo(E("today-b1"), { height: "72%" }, { height: "79%", duration: 1.2, immediateRender: false }, t + 0.5);
  cap(t + 3.2, "Tableau de bord", "Il voit les ventes de chaque caissier, les articles qui marchent, et sur quel compte est arrivé chaque franc.");
  t += 7;

  // ===== 10. Point de caisse =====
  chapter("Point de caisse", t);
  cap(t, "Point de caisse", "Au point de caisse, on compte l'argent réel, mode par mode. Le logiciel compare avec ce qui est attendu.");
  const t10 = tap(E("nav-point"), t, 0.8);
  state(E("nav-dash"), t10, { cls: "nav " }); state(E("nav-point"), t10, { cls: "nav on" });
  hide(E("scr-dash"), t10, 0.3); show(E("scr-point"), t10 + 0.2, 0.5);
  const rows = [["c1", "102 000", "e1", "−500", "bad"], ["c2", "61 000", "e2", "0", "ok"], ["c3", "52 000", "e3", "0", "ok"], ["c4", "13 500", "e4", "0", "ok"], ["c5", "62 000", "e5", "0", "ok"], ["ctot", "290 500", "etot", "−500", "bad"]];
  rows.forEach(([c, v, e, d, k], i) => { const ti = t10 + 1 + i * 0.55; state(E(c), ti, { text: v }); state(E(e), ti + 0.2, { text: d, cls: "num " + k }); });
  show(E("pt-note"), t10 + 4.6);
  cap(t10 + 4.7, "Point de caisse", "Il manque 500 FCFA en espèces : le gérant le voit tout de suite et demande une explication.");
  t = t10 + 9;

  // ===== 11. Résumé =====
  chapter("Résumé", t);
  show(E("ct-outro"), t, 0.7);
  cap(t + 0.1, "En résumé", "Une vente en une minute, et tout est tracé.");
  tl.to({}, { duration: 6 }, t + 0.8);

  // ---------- rendu ----------
  caps.sort((a, b) => a[0] - b[0]);
  const capEl = E("cap"), capK = E("cap-k"), seek = E("seek");
  const ease = (p) => 1 - Math.pow(1 - p, 3);
  let lastCap = -1;
  function render() {
    const now = tl.time();
    let c = 0; for (let i = 0; i < caps.length; i++) if (caps[i][0] <= now) c = i;
    if (c !== lastCap) { lastCap = c; capK.textContent = caps[c][1]; capEl.textContent = caps[c][2]; }
    states.forEach((s, el) => {
      if (s.content) {
        let x = null; for (const e of s.list) if (e.t <= now && ("text" in e || "html" in e)) x = e;
        const html = x ? ("html" in x ? x.html : null) : s.base.html;
        if (html !== null) { if (el.innerHTML !== html) el.innerHTML = html; }
        else if (el.textContent !== x.text) el.textContent = x.text;
      }
      let k = null; for (const e of s.list) if (e.t <= now && "cls" in e) k = e;
      const cls = !k || k.cls === "" ? s.base.cls : (k.cls.includes(" ") ? k.cls : s.base.cls + " " + k.cls);
      if (el.className !== cls) el.className = cls;
    });
    const byEl = new Map();
    counters.forEach((k) => { if (k.t0 <= now) byEl.set(k.el, k); else if (!byEl.has(k.el)) byEl.set(k.el, Object.assign({}, k, { before: true })); });
    byEl.forEach((k, el) => {
      const v = k.before ? k.from : k.from + (k.to - k.from) * ease(Math.min(1, (now - k.t0) / k.d));
      const txt = (v > 0 && k.pre ? k.pre : "") + fmt(v);
      if (el.textContent !== txt) el.textContent = txt;
    });
    typings.forEach((k) => {
      const n = now < k.t0 ? -1 : Math.floor(k.text.length * Math.min(1, (now - k.t0) / k.d));
      const txt = n < 0 ? k.empty : k.text.slice(0, n) + (n < k.text.length ? "▏" : "");
      if (k.el.textContent !== txt) k.el.textContent = txt;
    });
    if (!dragging) seek.value = String(Math.round(1000 * tl.progress()));
    let ch = 0; CH.forEach(([, s], i) => { if (s <= now + 0.01) ch = i; });
    chBtns.forEach((b, i) => b.toggleAttribute("aria-current", i === ch));
  }

  // ---------- contrôles ----------
  const playB = E("play");
  function setPlay(on) {
    if (on) { if (tl.progress() >= 1) tl.restart(); else tl.play(); } else tl.pause();
    playB.textContent = on ? "❚❚ Pause" : (tl.progress() >= 1 ? "▶ Revoir" : "▶ Lecture");
    playB.setAttribute("aria-pressed", String(on));
  }
  playB.addEventListener("click", () => setPlay(tl.paused() || tl.progress() >= 1));
  E("restart").addEventListener("click", () => { tl.restart(); setPlay(true); });
  const speeds = [1, 1.5, 0.75]; let sp = 0;
  E("speed").addEventListener("click", (e) => { sp = (sp + 1) % speeds.length; tl.timeScale(speeds[sp]); e.currentTarget.textContent = speeds[sp] + "×"; });
  let dragging = false, wasPlaying = false;
  seek.addEventListener("pointerdown", () => { dragging = true; wasPlaying = !tl.paused(); tl.pause(); });
  seek.addEventListener("input", () => { tl.progress(+seek.value / 1000); render(); });
  const endDrag = () => { if (!dragging) return; dragging = false; setPlay(wasPlaying); };
  seek.addEventListener("pointerup", endDrag); seek.addEventListener("change", endDrag);
  const chBtns = CH.map(([label, at]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = label;
    b.addEventListener("click", () => { tl.seek(at + 0.01); render(); setPlay(true); });
    E("chapters").appendChild(b); return b;
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, button, summary")) return;
    if (e.key === " ") { e.preventDefault(); setPlay(tl.paused()); }
    if (e.key === "ArrowRight") { tl.seek(Math.min(tl.duration(), tl.time() + 5)); render(); }
    if (e.key === "ArrowLeft") { tl.seek(Math.max(0, tl.time() - 5)); render(); }
  });
  window.__film = { tl, CH, render };

  render();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  setTimeout(() => setPlay(!reduce), 400);
  }
})();
