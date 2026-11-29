/* Démo cliquable de Black Jack : caisse, stock, fournisseurs, tableau de bord, point de caisse.
   Les données viennent de data.js (fictives) et restent dans le navigateur du visiteur. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const B = window.BJ, S = () => B.s;
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const F = (n) => B.fcfa(n), N = (n) => B.num(n);
  const COL = { Bleu: "#3b6fd8", Orange: "#e07b2a", Vert: "#3f8f5a", Jaune: "#d9b52a", Blanc: "#ecebe6", Beige: "#cdb89a", "Bleu brut": "#2b3a55", Noir: "#1a1a1a",
    "Bleu nuit": "#1d2b4f", Bordeaux: "#7a1f2b", Rouge: "#c0392b", Marine: "#22325a", Rose: "#e48fb0", Camel: "#a0522d" };

  // ---------- toast ----------
  let tt;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => { t.hidden = true; }, 4200); }

  // ---------- navigation ----------
  let view = "caisse";
  try { const v = localStorage.getItem("bj-view"); if (v) view = v; } catch (e) {}
  function go(v) {
    view = v;
    $$(".view").forEach((s) => s.classList.toggle("on", s.id === "v-" + v));
    $$(".vbtn[data-view]").forEach((b) => b.toggleAttribute("aria-current", b.dataset.view === v));
    try { localStorage.setItem("bj-view", v); } catch (e) {}
    renderView();
  }
  $$(".vbtn[data-view]").forEach((b) => b.addEventListener("click", () => go(b.dataset.view)));

  // ---------- barre du haut ----------
  function renderBar() {
    $$("[data-btq]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.btq === S().boutique)));
    const vs = B.VENDEURS[S().boutique];
    $("#vendeur").innerHTML = vs.map((v) => `<option>${esc(v)}</option>`).join("") + "<option>Gérant</option>";
    const net = $("#net"), on = S().enLigne;
    net.classList.toggle("off", !on); net.setAttribute("aria-pressed", String(on));
    net.textContent = on ? "● En ligne" : `● Hors ligne · ${S().enAttente} vente(s) en attente`;
  }
  $$("[data-btq]").forEach((b) => b.addEventListener("click", () => { S().boutique = b.dataset.btq; cart = []; B.save(); renderBar(); renderView(); }));
  $("#net").addEventListener("click", () => {
    const s = S();
    if (s.enLigne) { s.enLigne = false; toast("Coupure simulée : la caisse continue, les ventes sont gardées sur cet ordinateur."); }
    else { const n = s.enAttente; s.enLigne = true; s.enAttente = 0; toast(n ? `Internet revenu : ${n} vente(s) envoyée(s) au tableau de bord.` : "De nouveau en ligne."); }
    B.save(); renderBar();
  });
  $("#reset").addEventListener("click", () => { B.reset(); cart = []; pays = []; counted = {}; renderBar(); renderView(); toast("Démo remise à zéro."); });

  // =================== CAISSE ===================
  let cart = [], pays = [];
  const art = (sku) => S().articles.find((a) => a.sku === sku);
  const other = () => (S().boutique === "b1" ? "b2" : "b1");
  function renderProds() {
    const q = $("#q").value.trim().toLowerCase();
    const seen = new Map();
    S().articles.forEach((a) => { if (!seen.has(a.modele)) seen.set(a.modele, []); seen.get(a.modele).push(a); });
    $("#prods").innerHTML = [...seen].filter(([m, l]) => !q || (m + " " + l[0].cat).toLowerCase().includes(q)).map(([m, l]) => {
      const here = l.reduce((s, a) => s + a.stock[S().boutique], 0);
      return `<button type="button" class="prod" data-m="${esc(m)}"><i style="--c:${COL[l[0].couleur] || "#777"}"></i><b>${esc(m)}</b><span>${esc(l[0].cat)} · ${here} en stock ici</span><em>${N(l[0].prix)} FCFA</em></button>`;
    }).join("") || `<p class="muted">Aucun article ne correspond.</p>`;
  }
  $("#q").addEventListener("input", renderProds);
  $("#prods").addEventListener("click", (e) => { const b = e.target.closest(".prod"); if (b) openVariants(b.dataset.m); });

  function openVariants(m) {
    const list = S().articles.filter((a) => a.modele === m);
    const tailles = [...new Set(list.map((a) => a.taille))], couleurs = [...new Set(list.map((a) => a.couleur))];
    const b = S().boutique, o = other();
    $("#mv-t").textContent = m;
    $("#mv-g").innerHTML = `<div class="vgrid" style="--n:${tailles.length}"><span></span>${tailles.map((t) => `<b class="small">${esc(t)}</b>`).join("")}` +
      couleurs.map((c) => `<span class="small">${esc(c)}</span>` + tailles.map((t) => {
        const a = list.find((x) => x.taille === t && x.couleur === c);
        if (!a) return "<span></span>";
        const inCart = cart.filter((l) => l.sku === a.sku).reduce((s, l) => s + l.q, 0);
        const left = a.stock[b] - inCart;
        return `<button type="button" data-sku="${a.sku}" ${left <= 0 ? "disabled" : ""} title="${left <= 0 ? (a.stock[o] > 0 ? "Épuisé ici, disponible dans l'autre boutique : faites un transfert" : "Épuisé dans les deux boutiques") : "Ajouter au panier"}">${left}<small>(${a.stock[o]})</small></button>`;
      }).join("")).join("") + `</div>`;
    openModal("#m-var");
  }
  $("#mv-g").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-sku]"); if (!b || b.disabled) return;
    const a = art(b.dataset.sku), l = cart.find((x) => x.sku === a.sku);
    if (l) l.q++; else cart.push({ sku: a.sku, q: 1, prix: a.prix });
    closeModal("#m-var"); renderCart(); toast(`${a.modele}, ${a.taille}, ${a.couleur} ajouté.`);
  });

  function calc() {
    const lines = cart.map((l) => ({ l, a: art(l.sku) }));
    const sub = lines.reduce((s, x) => s + x.l.prix * x.l.q, 0);
    const floor = lines.reduce((s, x) => s + x.a.prixMin * x.l.q, 0);
    const rv = Math.max(0, +$("#rem").value || 0);
    const remise = Math.min(sub, $("#remt").value === "p" ? Math.round(sub * Math.min(rv, 100) / 100) : rv);
    const liv = $("#liv-on").checked;
    const com = B.COMMUNES.find((c) => c[0] === $("#liv-c").value) || B.COMMUNES[0];
    const payePar = ($("input[name=fp]:checked") || {}).value || "livreur";
    const frais = liv ? com[1] : 0;
    const cod = liv && $("#liv-cod").checked;
    const net = sub - remise;
    const total = net + (liv && payePar === "boutique" ? frais : 0);
    const nonCash = pays.filter((p) => p.mode !== "esp").reduce((s, p) => s + (+p.montant || 0), 0);
    const cash = pays.filter((p) => p.mode === "esp").reduce((s, p) => s + (+p.montant || 0), 0);
    const dueCash = Math.max(0, total - nonCash);
    const cashUsed = Math.min(cash, dueCash);
    const change = cash - cashUsed;
    const paid = nonCash + cashUsed;
    const reste = total - paid;
    return { lines, sub, floor, remise, net, total, liv, com, payePar, frais, cod, nonCash, cash, cashUsed, change, paid, reste };
  }

  function renderCart() {
    const c = calc();
    $("#cart-n").textContent = cart.length ? `${cart.reduce((s, l) => s + l.q, 0)} article(s)` : "vide";
    $("#lines").innerHTML = cart.length ? c.lines.map(({ l, a }, i) => `
      <div class="cline"><div><b>${esc(a.modele)}</b><br><small>${esc(a.taille)} · ${esc(a.couleur)} · prix minimum ${N(a.prixMin)}</small></div><b class="num">${N(l.prix * l.q)}</b>
        <div class="ctl"><span class="qty"><button type="button" data-dq="${i}" data-d="-1" aria-label="Retirer un">−</button><span class="num">${l.q}</span><button type="button" data-dq="${i}" data-d="1" aria-label="Ajouter un">+</button></span>
          <label class="small muted">Prix discuté <input type="number" step="500" min="0" value="${l.prix}" data-px="${i}" aria-label="Prix discuté pour ${esc(a.modele)}"></label>
          ${l.prix < a.prixMin ? `<span class="warn">Sous le prix minimum</span>` : ""}
          <button type="button" class="x" data-del="${i}" aria-label="Retirer du panier">×</button></div></div>`).join("")
      : `<p class="muted small">Aucun article. Cliquez sur un article à gauche.</p>`;
    renderTotals();
  }
  function renderTotals() {
    const c = calc();
    $("#st").textContent = F(c.sub);
    $("#tot").textContent = F(c.total);
    const below = cart.length && c.net < c.floor;
    $("#minmsg").innerHTML = !cart.length ? "" : below
      ? `<p class="warn" style="margin:0">Le prix passe sous le minimum fixé par le gérant (${N(c.floor)} FCFA).</p><label class="chk"><input type="checkbox" id="accord"> Le gérant a donné son accord</label>`
      : `<p class="okm" style="margin:0">✓ Au-dessus du prix minimum (${N(c.floor)} FCFA)</p>`;
    if (below && window._accord) { const a = $("#accord"); if (a) a.checked = true; }
    $("#pays").innerHTML = pays.map((p, i) => {
      const m = B.mode(p.mode);
      return p.mode === "esp"
        ? `<div class="prow" style="--h:${m.hue}"><span class="lab">Espèces reçues</span><input type="number" step="500" min="0" value="${p.montant}" data-pm="${i}" aria-label="Montant reçu en espèces"><button type="button" class="x" data-pdel="${i}" aria-label="Retirer ce paiement">×</button></div>`
        : `<div class="prow" style="--h:${m.hue}"><span class="lab">${esc(m.nom)}</span><input type="number" step="500" min="0" value="${p.montant}" data-pm="${i}" aria-label="Montant ${esc(m.nom)}"><button type="button" class="x" data-pdel="${i}" aria-label="Retirer ce paiement">×</button><input type="text" class="ref" value="${esc(p.ref || "")}" data-pr="${i}" placeholder="Référence de la transaction"></div>`;
    }).join("");
    $("#reste-l").textContent = c.cod ? "Encaissé par le livreur à la livraison" : c.reste > 0 ? "Reste à payer" : "Payé";
    $("#reste").textContent = F(c.cod ? c.total - c.paid : Math.max(0, c.reste));
    $("#chg").hidden = !(c.change > 0); $("#chg-v").textContent = N(c.change) + " FCFA";
    const accordOk = !below || ($("#accord") && $("#accord").checked);
    let why = "";
    if (!cart.length) why = "Ajoutez au moins un article.";
    else if (!accordOk) why = "Prix sous le minimum : il faut l'accord du gérant.";
    else if (c.nonCash > c.total) why = "Le paiement mobile dépasse le total.";
    else if (!c.cod && c.reste > 0 && !$("#client").value.trim()) why = `Il manque ${F(c.reste)}. Ajoutez un paiement, ou le nom du client pour une vente à crédit.`;
    else if (!c.cod && c.reste > 0) why = `Vente à crédit : ${F(c.reste)} restera dû par le client.`;
    $("#why").textContent = why;
    $("#valider").disabled = !cart.length || !accordOk || c.nonCash > c.total || (!c.cod && c.reste > 0 && !$("#client").value.trim());
  }
  $("#modes").innerHTML = B.MODES.map((m) => `<button type="button" class="mbtn" style="--h:${m.hue}" data-mode="${m.id}">${esc(m.nom)}</button>`).join("");
  $("#modes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mode]"); if (!b) return;
    const c = calc();
    const left = Math.max(0, c.total - c.paid);
    pays.push({ mode: b.dataset.mode, montant: b.dataset.mode === "esp" ? Math.ceil(left / 1000) * 1000 : left, ref: "" });
    renderTotals();
    const inputs = $$("#pays input[data-pm]"); if (inputs.length) { inputs[inputs.length - 1].focus(); inputs[inputs.length - 1].select(); }
  });
  $("#lines").addEventListener("click", (e) => {
    const q = e.target.closest("[data-dq]"), d = e.target.closest("[data-del]");
    if (q) {
      const l = cart[+q.dataset.dq], a = art(l.sku), n = l.q + +q.dataset.d;
      if (n > a.stock[S().boutique]) { toast("Plus de stock dans cette boutique pour cet article."); return; }
      if (n <= 0) cart.splice(+q.dataset.dq, 1); else l.q = n;
      renderCart();
    } else if (d) { cart.splice(+d.dataset.del, 1); renderCart(); }
  });
  $("#lines").addEventListener("change", (e) => { const p = e.target.closest("[data-px]"); if (p) { cart[+p.dataset.px].prix = Math.max(0, +p.value || 0); renderCart(); } });
  $("#pays").addEventListener("input", (e) => {
    const m = e.target.closest("[data-pm]"), r = e.target.closest("[data-pr]");
    if (m) { pays[+m.dataset.pm].montant = Math.max(0, +m.value || 0); const c = calc(); $("#reste").textContent = F(Math.max(0, c.reste)); $("#chg").hidden = !(c.change > 0); $("#chg-v").textContent = N(c.change) + " FCFA"; }
    if (r) pays[+r.dataset.pr].ref = r.value;
  });
  // reconstruit après la perte de focus, pas pendant (sinon le navigateur retire un champ en cours d'usage)
  $("#pays").addEventListener("change", (e) => { if (e.target.closest("[data-pm]")) setTimeout(renderTotals, 0); });
  $("#pays").addEventListener("click", (e) => { const d = e.target.closest("[data-pdel]"); if (d) { pays.splice(+d.dataset.pdel, 1); renderTotals(); } });
  ["#rem", "#remt", "#liv-on", "#liv-c", "#liv-l", "#liv-cod", "#client"].forEach((s) => $(s).addEventListener("input", renderTotals));
  $$("input[name=fp]").forEach((r) => r.addEventListener("change", renderTotals));
  $("#minmsg").addEventListener("change", (e) => { if (e.target.id === "accord") { window._accord = e.target.checked; renderTotals(); } });
  $("#liv-c").innerHTML = B.COMMUNES.map(([c, f]) => `<option value="${esc(c)}">${esc(c)} · ${N(f)} FCFA</option>`).join("");
  $("#liv-l").innerHTML = B.LIVREURS.map((l) => `<option>${esc(l)}</option>`).join("");

  $("#valider").addEventListener("click", () => {
    const c = calc(), s = S(), b = s.boutique;
    for (const { l, a } of c.lines) if (l.q > a.stock[b]) { toast("Stock insuffisant pour " + a.modele); return; }
    const id = "V" + (s.ventes.length + 1001);
    const paiements = pays.filter((p) => p.mode !== "esp" && +p.montant > 0).map((p) => ({ mode: p.mode, montant: +p.montant, ref: p.ref }));
    if (c.cashUsed > 0) paiements.push({ mode: "esp", montant: c.cashUsed, recu: c.cash, rendu: c.change });
    const v = {
      id, date: Date.now(), boutique: b, vendeur: $("#vendeur").value,
      lignes: c.lines.map(({ l, a }) => ({ sku: a.sku, modele: a.modele, taille: a.taille, couleur: a.couleur, q: l.q, prix: l.prix, revient: a.revient })),
      remise: c.remise, total: c.total, paiements, client: $("#client").value.trim(), resteDu: c.cod ? 0 : Math.max(0, c.reste),
      livraison: c.liv ? { commune: c.com[0], frais: c.frais, payePar: c.payePar, livreur: $("#liv-l").value, cod: c.cod, aReverser: c.cod ? c.total - c.paid : 0, statut: "À livrer" } : null,
    };
    c.lines.forEach(({ l, a }) => { a.stock[b] -= l.q; a.derniereVente = v.date; });
    s.ventes.push(v);
    if (!s.enLigne) s.enAttente++;
    B.save();
    showTicket(v, c);
    cart = []; pays = []; window._accord = false;
    $("#rem").value = 0; $("#client").value = ""; $("#liv-on").checked = false; $("#liv-cod").checked = false; $("#liv").open = false;
    renderBar(); renderProds(); renderCart();
  });
  function showTicket(v, c) {
    const btq = B.btq(v.boutique), d = new Date(v.date);
    const when = d.toLocaleDateString("fr-FR") + " " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    const p = (a, b, cls = "") => `<p class="${cls}"><span>${esc(a)}</span><span>${esc(b)}</span></p>`;
    $("#ticket").innerHTML = `<b>BLACK JACK</b><small>${esc(btq.nom)} · ${esc(btq.lieu)}</small><small>${esc(when)} · ${esc(v.id)} · ${esc(v.vendeur)}</small><hr>` +
      v.lignes.map((l) => p(`${l.q > 1 ? l.q + " × " : ""}${l.modele} ${l.taille} ${l.couleur}`, N(l.prix * l.q))).join("") +
      (v.remise ? p("Remise", "−" + N(v.remise)) : "") + (v.livraison && v.livraison.payePar === "boutique" ? p("Livraison " + v.livraison.commune, N(v.livraison.frais)) : "") +
      `<hr>` + p("TOTAL", N(v.total), "tt") +
      v.paiements.map((x) => x.mode === "esp" ? p("Espèces reçues", N(x.recu)) + (x.rendu ? p("Monnaie rendue", N(x.rendu)) : "") : p(B.mode(x.mode).nom, N(x.montant))).join("") +
      (v.resteDu ? p("Reste dû", N(v.resteDu)) : "") + (v.livraison && v.livraison.cod ? p("À payer au livreur", N(v.livraison.aReverser)) : "") +
      (v.livraison && v.livraison.payePar === "livreur" ? p("Frais de livraison", "au livreur") : "") + `<hr><small>Merci de votre visite</small>`;
    $("#mt-msg").textContent = S().enLigne ? "Le stock a baissé et la vente apparaît déjà dans le tableau de bord." : "Hors ligne : la vente est gardée sur cet ordinateur et sera envoyée au retour d'internet.";
    const t = $("#ticket"); t.style.animation = "none"; void t.offsetWidth; t.style.animation = "";
    openModal("#m-tic");
  }

  // =================== STOCK ===================
  function renderStock() {
    const q = $("#sq").value.trim().toLowerCase(), f = $("#sf").value, now = Date.now();
    const rows = S().articles.filter((a) => {
      if (q && !(a.modele + " " + a.couleur + " " + a.taille).toLowerCase().includes(q)) return false;
      if (f === "low") return a.stock.b1 <= 1 || a.stock.b2 <= 1;
      if (f === "sleep") return now - a.derniereVente > 60 * B.DAY;
      return true;
    });
    const tag = (n) => n === 0 ? `<span class="tag zero">0</span>` : n <= 1 ? `<span class="tag low">${n}</span>` : n;
    $("#stk").innerHTML = `<thead><tr><th>Article</th><th>Taille</th><th>Couleur</th><th class="n">Boutique 1</th><th class="n">Boutique 2</th><th class="n">Prix</th><th class="n">Prix min.</th><th class="n">Revient</th><th>Arrivage</th><th>État</th></tr></thead><tbody>` +
      rows.map((a) => {
        const days = Math.floor((now - a.derniereVente) / B.DAY);
        return `<tr><td>${esc(a.modele)}</td><td>${esc(a.taille)}</td><td>${esc(a.couleur)}</td><td class="n">${tag(a.stock.b1)}</td><td class="n">${tag(a.stock.b2)}</td><td class="n">${N(a.prix)}</td><td class="n">${N(a.prixMin)}</td><td class="n">${N(a.revient)}</td><td class="small muted">${esc(a.arrivage)}</td><td>${days > 60 ? `<span class="tag sleep">sans vente depuis ${days} j</span>` : ""}</td></tr>`;
      }).join("") + `</tbody>`;
    const sel = $("#tr-sku"), keep = sel.value;
    sel.innerHTML = S().articles.map((a) => `<option value="${a.sku}">${esc(a.modele)} · ${esc(a.taille)} · ${esc(a.couleur)} (B1 ${a.stock.b1} · B2 ${a.stock.b2})</option>`).join("");
    if (keep) sel.value = keep;
  }
  $("#sq").addEventListener("input", renderStock); $("#sf").addEventListener("change", renderStock);
  $("#tr-go").addEventListener("click", () => {
    const a = art($("#tr-sku").value), q = Math.max(1, +$("#tr-q").value || 1), [from, to] = $("#tr-dir").value.split(">");
    if (a.stock[from] < q) { $("#tr-msg").textContent = `Impossible : il n'y a que ${a.stock[from]} pièce(s) dans la ${B.btq(from).nom}.`; return; }
    a.stock[from] -= q; a.stock[to] += q;
    S().transferts.push({ date: Date.now(), sku: a.sku, q, from, to });
    B.save(); renderStock();
    $("#tr-msg").textContent = `✓ Bon de transfert créé : ${q} × ${a.modele} ${a.taille} ${a.couleur}, ${B.btq(from).nom} → ${B.btq(to).nom}.`;
  });

  // =================== FOURNISSEURS ===================
  function renderFour() {
    const now = Date.now();
    let total = 0;
    $("#fcards").innerHTML = S().fournisseurs.map((f) => f.achats.map((a) => {
      const paye = a.paiements.reduce((s, p) => s + p.montant, 0), du = a.total - paye; total += du;
      const days = Math.ceil((a.echeance - now) / B.DAY);
      const dueTxt = du <= 0 ? `<span class="due" style="color:var(--ok)">Soldé</span>` : days < 0 ? `<span class="due late">En retard de ${-days} jour(s)</span>` : `<span class="due ${days <= 7 ? "soon" : ""}">Échéance dans ${days} jour(s)</span>`;
      return `<article class="card fcard"><div>
          <p class="eyebrow" style="margin:0 0 6px">${esc(f.pays)} · ${esc(a.id)}</p><h3>${esc(f.nom)}</h3><p class="muted small" style="margin:0">${esc(a.libelle)}</p>
          <div class="prog" role="img" aria-label="${Math.round(100 * paye / a.total)} % payé"><i style="width:${(100 * paye / a.total).toFixed(1)}%"></i></div>
          <div class="fstats"><div><small>Montant</small><b class="num">${N(a.total)}</b></div><div><small>Déjà payé</small><b class="num">${N(paye)}</b></div><div><small>Reste dû</small><b class="num" style="color:var(--accent)">${N(du)}</b></div></div>
          <ul class="plist">${a.paiements.map((p, i) => `<li>Tranche ${i + 1} · ${new Date(p.date).toLocaleDateString("fr-FR")} · ${esc(p.mode)} · <b>${N(p.montant)} FCFA</b></li>`).join("")}</ul>
        </div><div style="display:grid;gap:10px;align-content:start">${dueTxt}
          ${du > 0 ? `<label class="small muted" style="display:grid;gap:4px">Nouvelle tranche (FCFA) <input type="number" step="10000" min="0" max="${du}" value="${Math.min(du, 250000)}" data-amt="${f.id}|${a.id}"></label>
          <label class="small muted" style="display:grid;gap:4px">Payée par <select data-mod="${f.id}|${a.id}"><option>Virement</option><option>Espèces</option><option>Orange Money</option><option>MTN MoMo</option><option>Moov Money</option><option>Wave</option></select></label>
          <button type="button" class="btn primary" data-pay="${f.id}|${a.id}">Enregistrer la tranche</button>` : ""}</div></article>`;
    }).join("")).join("");
    $("#f-total").innerHTML = `<p class="muted small" style="margin:0">Total dû aux fournisseurs</p><b style="font:400 36px var(--serif);color:var(--accent)" class="num">${F(total)}</b>`;
  }
  $("#fcards").addEventListener("click", (e) => {
    const b = e.target.closest("[data-pay]"); if (!b) return;
    const [fid, aid] = b.dataset.pay.split("|");
    const a = S().fournisseurs.find((f) => f.id === fid).achats.find((x) => x.id === aid);
    const du = B.duFournisseur(a);
    const m = Math.min(du, Math.max(0, +$(`[data-amt="${b.dataset.pay}"]`).value || 0));
    if (!m) { toast("Indiquez un montant."); return; }
    a.paiements.push({ date: Date.now(), montant: m, mode: $(`[data-mod="${b.dataset.pay}"]`).value });
    B.save(); renderFour();
    toast(m === du ? "Arrivage soldé." : `Tranche de ${F(m)} enregistrée. Reste ${F(du - m)}.`);
  });

  // =================== TABLEAU DE BORD ===================
  let per = 0;
  $$("[data-per]").forEach((b) => b.addEventListener("click", () => { per = +b.dataset.per; renderDash(); }));
  function tween(el, to, suffix = "") {
    const from = el._v ?? 0; el._v = to;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || from === to) { el.textContent = N(to) + suffix; return; }
    const t0 = performance.now(), D = 900;
    (function f(t) { const p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3); el.textContent = N(from + (to - from) * e) + suffix; if (p < 1) requestAnimationFrame(f); })(t0);
  }
  function hbars(box, rows, max) {
    const key = rows.map((r) => r.k).join("|");
    if (box._key !== key) {
      box.innerHTML = rows.map((r) => `<div class="hbar"><span>${r.label}</span><div class="t"><i style="width:0;--h:${r.hue || "var(--accent)"}"></i></div><b class="num">0</b></div>`).join("");
      box._key = key;
    }
    const els = $$(".hbar", box);
    rows.forEach((r, i) => { const el = els[i]; requestAnimationFrame(() => { $("i", el).style.width = (max ? 100 * r.v / max : 0).toFixed(1) + "%"; }); tween($("b", el), r.v); });
  }
  function renderDash() {
    $$("[data-per]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.per === per)));
    const since = B.jour(Date.now()) - per * B.DAY;
    const all = B.ventesDepuis(since), b1 = B.ventesDepuis(since, "b1"), b2 = B.ventesDepuis(since, "b2");
    const ca = B.ca(all), n = all.length;
    const K = [["Ventes", ca, `${n} vente(s) · panier moyen ${N(n ? ca / n : 0)} FCFA`], ["Boutique 1 · Cocody", B.ca(b1), `${b1.length} vente(s)`], ["Boutique 2 · Yopougon", B.ca(b2), `${b2.length} vente(s)`],
      ["Marge sur les ventes", B.marge(all), "prix de vente − prix de revient"], ["Encaissé", B.encaisse(all), "le reste : crédits et livreurs"]];
    const kp = $("#kp");
    if (!kp.children.length) kp.innerHTML = K.map(() => `<div><small></small><b class="num">0</b><em></em></div>`).join("");
    K.forEach(([l, v, sub], i) => { const d = kp.children[i]; d.querySelector("small").textContent = l; d.querySelector("em").textContent = sub; tween(d.querySelector("b"), v); });

    const byV = new Map();
    all.forEach((v) => { const k = v.vendeur + "|" + v.boutique; byV.set(k, (byV.get(k) || 0) + v.total); });
    const vr = [...byV].sort((a, b) => b[1] - a[1]).map(([k, v]) => { const [nm, bq] = k.split("|"); return { k, v, label: `${esc(nm)} <small>${bq === "b1" ? "B1" : "B2"}</small>` }; });
    hbars($("#d-vend"), vr, Math.max(1, ...vr.map((r) => r.v)));
    const byM = new Map(B.MODES.map((m) => [m.id, 0]));
    all.forEach((v) => v.paiements.forEach((p) => byM.set(p.mode, (byM.get(p.mode) || 0) + p.montant)));
    const mr = B.MODES.map((m) => ({ k: m.id, v: byM.get(m.id), label: esc(m.nom), hue: m.hue }));
    hbars($("#d-modes"), mr, Math.max(1, ...mr.map((r) => r.v)));

    // 14 jours, deux barres par jour
    const days = [], today = B.jour(Date.now());
    for (let d = 13; d >= 0; d--) { const t = today - d * B.DAY; days.push({ t, b1: B.ca(S().ventes.filter((v) => v.boutique === "b1" && B.jour(v.date) === t)), b2: B.ca(S().ventes.filter((v) => v.boutique === "b2" && B.jour(v.date) === t)) }); }
    const max = Math.max(1, ...days.map((d) => Math.max(d.b1, d.b2)));
    const W = 900, H = 220, pad = 22, gw = (W - 20) / 14, bw = gw * 0.34;
    $("#d-chart").innerHTML = `<line x1="10" y1="${H - pad}" x2="${W - 10}" y2="${H - pad}" stroke="var(--rule)"/>` + days.map((d, i) => {
      const x = 10 + i * gw + gw * 0.14, h1 = (H - pad - 12) * d.b1 / max, h2 = (H - pad - 12) * d.b2 / max;
      const lab = new Date(d.t).toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "");
      return `<rect x="${x.toFixed(1)}" y="${(H - pad - h1).toFixed(1)}" width="${bw.toFixed(1)}" height="${h1.toFixed(1)}" rx="4" fill="var(--accent)"><title>Boutique 1 : ${N(d.b1)} FCFA</title></rect>` +
        `<rect x="${(x + bw + 3).toFixed(1)}" y="${(H - pad - h2).toFixed(1)}" width="${bw.toFixed(1)}" height="${h2.toFixed(1)}" rx="4" fill="color-mix(in srgb, var(--accent) 45%, var(--sheet))"><title>Boutique 2 : ${N(d.b2)} FCFA</title></rect>` +
        `<text x="${(x + bw).toFixed(1)}" y="${H - 6}" text-anchor="middle">${i === 13 ? "auj." : esc(lab)}</text>`;
    }).join("");

    const byA = new Map();
    all.forEach((v) => v.lignes.forEach((l) => { const o = byA.get(l.modele) || { q: 0, ca: 0 }; o.q += l.q; o.ca += l.prix * l.q; byA.set(l.modele, o); }));
    const top = [...byA].sort((a, b) => b[1].q - a[1].q).slice(0, 5);
    $("#d-top").innerHTML = top.length ? `<table class="tbl"><tbody>${top.map(([m, o]) => `<tr><td>${esc(m)}</td><td class="n">${o.q} pièce(s)</td><td class="n">${N(o.ca)} FCFA</td></tr>`).join("")}</tbody></table>` : `<p class="muted small">Pas encore de vente sur la période.</p>`;

    const credits = S().ventes.reduce((s, v) => s + (v.resteDu || 0), 0);
    const livreurs = S().ventes.reduce((s, v) => s + (v.livraison && v.livraison.cod ? v.livraison.aReverser : 0), 0);
    const dettes = S().fournisseurs.reduce((s, f) => s + f.achats.reduce((a, x) => a + B.duFournisseur(x), 0), 0);
    $("#d-money").innerHTML = `<div><small>Crédits des clients</small><b class="num">${N(credits)}</b></div><div><small>À reverser par les livreurs</small><b class="num">${N(livreurs)}</b></div><div><small>Dû aux fournisseurs</small><b class="num">${N(dettes)}</b></div>`;
  }

  // =================== POINT DE CAISSE ===================
  let counted = {};
  function renderPoint() {
    const b = S().boutique, today = B.jour(Date.now());
    $("#pc-sub").textContent = `${B.btq(b).nom} · ${B.btq(b).lieu}, aujourd'hui. Tapez ce que vous avez compté : l'écart se calcule tout seul.`;
    const exp = new Map(B.MODES.map((m) => [m.id, 0]));
    B.ventesDepuis(today, b).forEach((v) => v.paiements.forEach((p) => exp.set(p.mode, exp.get(p.mode) + p.montant)));
    const rows = B.MODES.map((m) => ({ m, e: exp.get(m.id), c: counted[b + m.id] }));
    const te = rows.reduce((s, r) => s + r.e, 0), tc = rows.reduce((s, r) => s + (r.c ?? r.e), 0);
    const ec = (d) => d === 0 ? `<span class="ok">0</span>` : `<span class="bad">${d > 0 ? "+" : "−"}${N(Math.abs(d))}</span>`;
    $("#pc").innerHTML = `<thead><tr><th>Mode de paiement</th><th class="n">Attendu</th><th class="n">Compté</th><th class="n">Écart</th></tr></thead><tbody>` +
      rows.map((r) => `<tr><td><span class="tag" style="--h:${r.m.hue}">${esc(r.m.nom)}</span></td><td class="n">${N(r.e)}</td><td class="n"><input type="number" step="500" min="0" value="${r.c ?? r.e}" data-cnt="${r.m.id}" aria-label="Compté en ${esc(r.m.nom)}"></td><td class="n">${ec((r.c ?? r.e) - r.e)}</td></tr>`).join("") +
      `</tbody><tfoot><tr><td><b>Total</b></td><td class="n"><b>${N(te)}</b></td><td class="n"><b>${N(tc)}</b></td><td class="n">${ec(tc - te)}</td></tr></tfoot>`;
  }
  $("#pc").addEventListener("change", (e) => { const i = e.target.closest("[data-cnt]"); if (i) { counted[S().boutique + i.dataset.cnt] = Math.max(0, +i.value || 0); renderPoint(); } });

  // ---------- fenêtres ----------
  let lastFocus = null;
  function openModal(sel) { lastFocus = document.activeElement; const m = $(sel); m.hidden = false; const f = $("button", m); if (f) f.focus(); }
  function closeModal(sel) { $(sel).hidden = true; if (lastFocus) lastFocus.focus(); }
  $$(".modal").forEach((m) => {
    m.addEventListener("click", (e) => { if (e.target === m || e.target.closest("[data-close]")) closeModal("#" + m.id); });
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $$(".modal").forEach((m) => { if (!m.hidden) closeModal("#" + m.id); }); });

  function renderView() {
    if (view === "caisse") { renderProds(); renderCart(); }
    if (view === "stock") renderStock();
    if (view === "fournisseurs") renderFour();
    if (view === "tableau") renderDash();
    if (view === "point") renderPoint();
  }
  renderBar(); go(view);
})();
