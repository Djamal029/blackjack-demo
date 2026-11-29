/* Démo animée de Black Jack : un seul timeline GSAP joue la vente, puis la vue du gérant.
   Tout ce qui change de texte (sous-titres, compteurs, saisie) est recalculé à partir du temps,
   donc on peut revenir en arrière, sauter à une étape ou changer de vitesse sans rien casser. */
(() => {
  const $ = (s) => document.querySelector(s);
  const stage = $("#stage"), vp = $("#viewport");
  const fmt = (n) => Math.round(n).toLocaleString("fr-FR").replace(/ | /g, " ");

  // ---------- mise à l'échelle de la scène ----------
  let scale = 1;
  function fit() { scale = vp.clientWidth / 1600; stage.style.transform = `scale(${scale})`; }
  fit(); window.addEventListener("resize", fit);

  if (!window.gsap) { $("#cap").textContent = "La démo animée n'a pas pu se charger. Ouvrez la démo cliquable."; return; }
  const gsap = window.gsap;

  // position du centre d'un élément, en coordonnées de la scène
  function pos(el, dx = 0, dy = 0) {
    const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    return { x: (r.left - s.left + r.width / 2) / scale + dx, y: (r.top - s.top + r.height / 2) / scale + dy };
  }

  // ---------- états dépendant du temps ----------
  const caps = [];   // [temps, étape, texte]
  const states = new Map();   // élément -> [{t, text, cls}]
  const counters = [];   // {el, t0, d, from, to, pre}
  const typings = [];   // {el, t0, d, text, empty}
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
  const cur = $("#cursor"), ring = $("#ring");
  gsap.set(cur, { x: 820, y: 760 });
  const move = (el, t, d = 0.8, dx = 0, dy = 0) => { const p = pos(el, dx, dy); tl.to(cur, { x: p.x, y: p.y, duration: d, ease: "power2.inOut" }, t); };
  function click(el, t) {
    tl.fromTo(ring, { scale: 0.4, opacity: 1 }, { scale: 1.6, opacity: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, t);
    tl.to(el, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 }, t);
  }
  const show = (el, t, d = 0.45) => tl.fromTo(el, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: d, ease: "power2.out", immediateRender: false }, t);
  const hide = (el, t, d = 0.35) => tl.to(el, { autoAlpha: 0, duration: d }, t);

  const E = (id) => document.getElementById(id);
  const picker = E("picker");

  // ===== 1. Pourquoi =====
  cap(0, "Pourquoi un logiciel ?", "Trois raisons d'équiper les boutiques Black Jack.");
  show(E("ct-intro"), 0.2, 0.7);
  tl.from(["#why1", "#why2", "#why3"], { autoAlpha: 0, x: -30, stagger: 0.7, duration: 0.6 }, 1);
  cap(4.6, "Pourquoi un logiciel ?", "Voici une vente complète, puis ce que voit le gérant le soir.");
  hide(E("ct-intro"), 7.3, 0.5);

  // ===== 2. Choix des articles =====
  cap(8, "Choix des articles", "14 h 12, Boutique 1 à Cocody. Mme Kouassi choisit une robe wax pour elle et une chemise en lin pour son mari.");
  move(E("t-robe"), 8.4, 1); click(E("t-robe"), 9.5);
  state(E("pk-title"), 9.7, { text: "Robe wax évasée" }); state(E("pk-stock"), 9.7, { html: "Stock ici : <b>4</b> · Boutique 2 : <b>1</b>" });
  show(picker, 9.8, 0.35);
  move(E("pk-m"), 10.5, 0.7); click(E("pk-m"), 11.3); state(E("pk-m"), 11.35, { cls: "sel" });
  move(E("pk-bleu"), 11.8, 0.6); click(E("pk-bleu"), 12.5); state(E("pk-bleu"), 12.55, { cls: "sel" });
  cap(12.6, "Choix des articles", "Le logiciel affiche le stock des deux boutiques : si la taille manque ici, on sait tout de suite si l'autre l'a.");
  move(E("pk-add"), 13.4, 0.7); click(E("pk-add"), 14.2);
  hide(picker, 14.4, 0.25); state(E("pk-m"), 14.6, { cls: "" }); state(E("pk-bleu"), 14.6, { cls: "" });
  show(E("l1"), 14.5);
  count(E("subtotal"), 14.6, 0.6, 0, 18000); count(E("total"), 14.6, 0.6, 0, 18000); count(E("rest"), 14.6, 0.6, 0, 18000);

  move(E("t-chemise"), 15.2, 0.9); click(E("t-chemise"), 16.1);
  state(E("pk-title"), 16.3, { text: "Chemise lin manches courtes" }); state(E("pk-stock"), 16.3, { html: "Stock ici : <b>2</b> · Boutique 2 : <b>3</b>" });
  show(picker, 16.3, 0.35);
  move(E("pk-l"), 16.9, 0.6); click(E("pk-l"), 17.6); state(E("pk-l"), 17.65, { cls: "sel" });
  move(E("pk-blanc"), 18, 0.6); click(E("pk-blanc"), 18.7); state(E("pk-blanc"), 18.75, { cls: "sel" });
  move(E("pk-add"), 19.1, 0.6); click(E("pk-add"), 19.8);
  hide(picker, 20, 0.25); state(E("pk-l"), 20.2, { cls: "" }); state(E("pk-blanc"), 20.2, { cls: "" });
  show(E("l2"), 20.1);
  count(E("subtotal"), 20.2, 0.6, 18000, 30000); count(E("total"), 20.2, 0.6, 18000, 30000); count(E("rest"), 20.2, 0.6, 18000, 30000);

  // ===== 3. Remise =====
  cap(21, "Remise", "Elle discute le prix. Le vendeur accorde une remise de 3 500 FCFA.");
  move(E("rem-btn"), 21.4, 0.8); click(E("rem-btn"), 22.3);
  count(E("rem"), 22.5, 0.8, 0, 3500, "−"); count(E("total"), 22.5, 0.8, 30000, 26500); count(E("rest"), 22.5, 0.8, 30000, 26500);
  show(E("minok"), 23.4);
  cap(23.5, "Remise", "Le logiciel vérifie que le prix reste au-dessus du prix minimum fixé par le gérant : 25 000 FCFA. En dessous, il faudrait son accord.");

  // ===== 4. Paiement mixte =====
  cap(27, "Paiement", "Elle paie 20 000 FCFA avec MTN MoMo. Le vendeur note la référence de la transaction, pour vérifier le soir.");
  move(E("m-mtn"), 27.3, 0.8); click(E("m-mtn"), 28.2); state(E("m-mtn"), 28.25, { cls: "mode sel" });
  show(E("p1"), 28.4);
  type(E("ref"), 28.8, 1.6, "MP261130.1414.K7");
  count(E("rest"), 30.6, 0.6, 26500, 6500);
  cap(31.6, "Paiement", "Pour le reste, elle tend un billet de 10 000 FCFA. Le vendeur tape le montant reçu.");
  move(E("m-esp"), 31.8, 0.7); click(E("m-esp"), 32.6); state(E("m-esp"), 32.65, { cls: "mode sel" });
  show(E("p2"), 32.8);
  count(E("cash"), 33, 0.7, 0, 10000);
  state(E("rest-l"), 33.8, { text: "Payé" }); count(E("rest"), 33.8, 0.4, 6500, 0);
  show(E("change"), 34.2);
  count(E("chg"), 34.3, 0.8, 0, 3500);
  cap(34.4, "Paiement", "Le logiciel calcule la monnaie à rendre : 3 500 FCFA. Plus d'erreur de calcul au comptoir.");
  move(E("validate"), 36.2, 0.8); click(E("validate"), 37.1);

  // ===== 5. Ticket =====
  cap(37.4, "Ticket", "La vente est validée et le ticket s'imprime, avec le détail du paiement.");
  show(E("printer"), 37.5, 0.3);
  tl.fromTo(E("ticket"), { clipPath: "inset(0 0 100% 0)", y: -40 }, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 3.2, ease: "steps(26)", immediateRender: false }, 37.9);
  hide(E("printer"), 43);

  // ===== 6. Enregistrement =====
  cap(43.2, "Enregistrement", "La vente est enregistrée. Le stock de la boutique baisse tout seul, et le tableau de bord du gérant est mis à jour.");
  show(E("saved"), 43.3, 0.5);
  tl.from("#saved span", { autoAlpha: 0, y: 10, stagger: 0.6, duration: 0.4 }, 43.9);
  hide(E("saved"), 48);

  // ===== 7. Le gérant =====
  cap(48.4, "Tableau de bord", "Le soir, le gérant ouvre le tableau de bord sur son ordinateur.");
  move(E("nav-dash"), 48.4, 0.9); click(E("nav-dash"), 49.4);
  state(E("nav-caisse"), 49.5, { cls: "nav" }); state(E("nav-dash"), 49.5, { cls: "nav on" });
  state(E("win-title"), 49.5, { text: "Black Jack · Tableau de bord · Gérant" }); state(E("side-user"), 49.5, { text: "Gérant · administrateur" });
  hide(E("scr-caisse"), 49.5, 0.3); show(E("scr-dash"), 49.7, 0.5);
  tl.from("#scr-dash .kpi", { autoAlpha: 0, y: 30, stagger: 0.1, duration: 0.5 }, 49.9);
  tl.from("#scr-dash .hb i", { width: 0, stagger: 0.05, duration: 0.6, ease: "power3.out" }, 50.2);
  tl.from("#week i", { scaleY: 0, transformOrigin: "50% 100%", stagger: 0.02, duration: 0.5 }, 50.4);
  cap(52, "Tableau de bord", "La vente de Mme Kouassi arrive : les ventes du jour, la marge, la part d'Awa et celle de MTN MoMo augmentent.");
  const kp = document.querySelectorAll("#scr-dash .kpi");
  [0, 1, 2].forEach((i) => { state(kp[i], 52.4, { cls: "kpi bump" }); state(kp[i], 55, { cls: "kpi" }); });
  count(E("k-ca"), 52.5, 1.4, 460000, 486500); count(E("k-marge"), 52.5, 1.4, 199200, 210700); count(E("k-b1"), 52.5, 1.4, 264500, 291000);
  count(E("v-awa-n"), 52.6, 1.2, 148000, 174500); count(E("mo-esp-n"), 52.6, 1.2, 164500, 171000); count(E("mo-mtn-n"), 52.6, 1.2, 54000, 74000);
  tl.fromTo(E("v-awa"), { width: "85%" }, { width: "99.7%", duration: 1.2, immediateRender: false }, 52.6);
  tl.fromTo(E("mo-esp"), { width: "96%" }, { width: "100%", duration: 1.2, immediateRender: false }, 52.6);
  tl.fromTo(E("mo-mtn"), { width: "31.6%" }, { width: "43.3%", duration: 1.2, immediateRender: false }, 52.6);
  tl.fromTo(E("today-b1"), { height: "72%" }, { height: "79%", duration: 1.2, immediateRender: false }, 52.6);
  cap(55.2, "Tableau de bord", "Il voit les ventes de chaque caissier, compare ses deux boutiques et sait sur quel compte est arrivé chaque franc.");

  // ===== 8. Point de caisse =====
  cap(59.5, "Point de caisse", "Au point de caisse, on compte l'argent réel, mode par mode. Le logiciel compare avec ce qui est attendu.");
  move(E("nav-point"), 59.4, 0.8); click(E("nav-point"), 60.3);
  state(E("nav-dash"), 60.4, { cls: "nav" }); state(E("nav-point"), 60.4, { cls: "nav on" });
  hide(E("scr-dash"), 60.4, 0.3); show(E("scr-point"), 60.6, 0.5);
  const rows = [["c1", "102 000", "e1", "−500", "bad"], ["c2", "61 000", "e2", "0", "ok"], ["c3", "52 000", "e3", "0", "ok"], ["c4", "13 500", "e4", "0", "ok"], ["c5", "62 000", "e5", "0", "ok"], ["ctot", "290 500", "etot", "−500", "bad"]];
  rows.forEach(([c, v, e, d, k], i) => { const t = 61.4 + i * 0.55; state(E(c), t, { text: v }); state(E(e), t + 0.2, { text: d, cls: "num " + k }); });
  show(E("pt-note"), 65);
  cap(65.1, "Point de caisse", "Il manque 500 FCFA en espèces : le gérant le voit tout de suite et demande une explication.");

  // ===== 9. Résumé =====
  show(E("ct-outro"), 69.5, 0.7);
  cap(69.6, "En résumé", "Une vente en une minute, et tout est tracé. Essayez vous-même avec la démo cliquable.");
  tl.to({}, { duration: 5 }, 70.5);

  const CH = [["Pourquoi", 0], ["Choix des articles", 8], ["Remise", 21], ["Paiement", 27], ["Ticket", 37.4], ["Enregistrement", 43.2], ["Tableau de bord", 48.4], ["Point de caisse", 59.5], ["Résumé", 69.5]];

  // ---------- rendu des états qui dépendent du temps ----------
  const capEl = $("#cap"), capK = $("#cap-k"), seek = $("#seek");
  const ease = (p) => 1 - Math.pow(1 - p, 3);
  let lastCap = -1;
  function render() {
    const t = tl.time();
    let c = 0; for (let i = 0; i < caps.length; i++) if (caps[i][0] <= t) c = i;
    if (c !== lastCap) { lastCap = c; capK.textContent = caps[c][1]; capEl.textContent = caps[c][2]; }
    states.forEach((s, el) => {
      // contenu : seulement pour les éléments dont le texte change (jamais ceux qui contiennent des compteurs)
      if (s.content) {
        let c = null; for (const e of s.list) if (e.t <= t && ("text" in e || "html" in e)) c = e;
        const html = c ? ("html" in c ? c.html : null) : s.base.html;
        if (html !== null) { if (el.innerHTML !== html) el.innerHTML = html; }
        else if (el.textContent !== c.text) el.textContent = c.text;
      }
      // classe : « a b » remplace tout, « x » s'ajoute à la classe de départ, « » revient au départ
      let k = null; for (const e of s.list) if (e.t <= t && "cls" in e) k = e;
      const cls = !k || k.cls === "" ? s.base.cls : (k.cls.includes(" ") ? k.cls : s.base.cls + " " + k.cls);
      if (el.className !== cls) el.className = cls;
    });
    const byEl = new Map();
    counters.forEach((k) => { if (k.t0 <= t) byEl.set(k.el, k); else if (!byEl.has(k.el)) byEl.set(k.el, Object.assign({}, k, { before: true })); });
    byEl.forEach((k, el) => {
      const v = k.before ? k.from : k.from + (k.to - k.from) * ease(Math.min(1, (t - k.t0) / k.d));
      const txt = (v > 0 && k.pre ? k.pre : "") + fmt(v);
      if (el.textContent !== txt) el.textContent = txt;
    });
    typings.forEach((k) => {
      const n = t < k.t0 ? -1 : Math.floor(k.text.length * Math.min(1, (t - k.t0) / k.d));
      const txt = n < 0 ? k.empty : k.text.slice(0, n) + (n < k.text.length ? "▏" : "");
      if (k.el.textContent !== txt) k.el.textContent = txt;
    });
    if (!dragging) seek.value = String(Math.round(1000 * tl.progress()));
    let ch = 0; CH.forEach(([, s], i) => { if (s <= t + 0.01) ch = i; });
    chBtns.forEach((b, i) => b.toggleAttribute("aria-current", i === ch));
  }

  // ---------- contrôles ----------
  const playB = $("#play");
  function setPlay(on) {
    if (on) { if (tl.progress() >= 1) tl.restart(); else tl.play(); } else tl.pause();
    playB.textContent = on ? "❚❚ Pause" : (tl.progress() >= 1 ? "▶ Revoir" : "▶ Lecture");
    playB.setAttribute("aria-pressed", String(on));
  }
  playB.addEventListener("click", () => setPlay(tl.paused() || tl.progress() >= 1));
  $("#restart").addEventListener("click", () => { tl.restart(); setPlay(true); });
  const speeds = [1, 1.5, 0.75]; let sp = 0;
  $("#speed").addEventListener("click", (e) => { sp = (sp + 1) % speeds.length; tl.timeScale(speeds[sp]); e.currentTarget.textContent = speeds[sp] + "×"; });
  let dragging = false, wasPlaying = false;
  seek.addEventListener("pointerdown", () => { dragging = true; wasPlaying = !tl.paused(); tl.pause(); });
  seek.addEventListener("input", () => { tl.progress(+seek.value / 1000); render(); });
  const endDrag = () => { if (!dragging) return; dragging = false; if (wasPlaying) setPlay(true); else setPlay(false); };
  seek.addEventListener("pointerup", endDrag); seek.addEventListener("change", endDrag);
  const chNav = $("#chapters");
  const chBtns = CH.map(([label, t]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = label;
    b.addEventListener("click", () => { tl.seek(t + 0.01); setPlay(true); });
    chNav.appendChild(b); return b;
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, button")) return;
    if (e.key === " ") { e.preventDefault(); setPlay(tl.paused()); }
    if (e.key === "ArrowRight") tl.seek(Math.min(tl.duration(), tl.time() + 5));
    if (e.key === "ArrowLeft") tl.seek(Math.max(0, tl.time() - 5));
  });

  render();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const start = () => { if (reduce) setPlay(false); else setPlay(true); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(start, 400));
})();
