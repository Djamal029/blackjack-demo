/* Données de démonstration de Black Jack : toutes fictives, gardées dans le navigateur du visiteur.
   « Réinitialiser » recrée le même jeu de départ. */
(function () {
  "use strict";
  const KEY = "bj-demo-v1";
  const DAY = 86400000;

  const BOUTIQUES = [
    { id: "b1", nom: "Boutique 1", lieu: "Cocody" },
    { id: "b2", nom: "Boutique 2", lieu: "Yopougon" },
  ];
  const MODES = [
    { id: "esp", nom: "Espèces", hue: "#7bd88f" },
    { id: "om", nom: "Orange Money", hue: "#ff9f43" },
    { id: "mtn", nom: "MTN MoMo", hue: "#f2d04b" },
    { id: "moov", nom: "Moov Money", hue: "#5fa8ff" },
    { id: "wave", nom: "Wave", hue: "#5fd4c4" },
  ];
  const COMMUNES = [
    ["Cocody", 1500], ["Plateau", 2000], ["Marcory", 2000], ["Treichville", 2000], ["Yopougon", 2000],
    ["Adjamé", 1500], ["Abobo", 2500], ["Koumassi", 2500], ["Port-Bouët", 3000], ["Bingerville", 3000],
  ];
  const LIVREURS = ["Ibrahim", "Koffi", "Seydou"];
  const VENDEURS = { b1: ["Awa", "Junior"], b2: ["Mariam", "Yao"] };

  // modèle, catégorie, couleurs, tailles, prix, prix minimum, prix de revient
  const MODELES = [
    ["Robe wax évasée", "Femme", ["Bleu", "Orange"], ["S", "M", "L"], 18000, 15000, 9500],
    ["Ensemble pagne deux pièces", "Femme", ["Vert", "Jaune"], ["M", "L", "XL"], 25000, 21000, 13000],
    ["Chemise lin manches courtes", "Homme", ["Blanc", "Beige"], ["M", "L", "XL"], 12000, 10000, 5500],
    ["Jean slim", "Homme", ["Bleu brut", "Noir"], ["30", "32", "34"], 15000, 12500, 7000],
    ["Boubou brodé", "Homme", ["Blanc", "Bleu nuit"], ["L", "XL"], 35000, 30000, 18000],
    ["T-shirt oversize", "Mixte", ["Noir", "Blanc"], ["M", "L", "XL"], 6000, 5000, 2500],
    ["Jupe plissée", "Femme", ["Noir", "Bordeaux"], ["S", "M"], 10000, 8500, 4500],
    ["Veste en jean", "Mixte", ["Bleu"], ["M", "L"], 22000, 18500, 11000],
    ["Robe de soirée satin", "Femme", ["Noir", "Rouge"], ["S", "M", "L"], 30000, 26000, 15500],
    ["Polo piqué", "Homme", ["Marine", "Vert"], ["M", "L", "XL"], 9000, 7500, 4000],
    ["Ensemble enfant", "Enfant", ["Rose", "Bleu"], ["4 ans", "6 ans", "8 ans"], 8000, 6500, 3500],
    ["Sac à main cuir", "Accessoires", ["Camel", "Noir"], ["Unique"], 20000, 17000, 10000],
  ];

  // générateur pseudo-aléatoire fixe : la démo repart toujours du même état
  function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }

  function seed() {
    const r = rng(42);
    const now = Date.now();
    const articles = [];
    MODELES.forEach(([modele, cat, couleurs, tailles, prix, prixMin, revient], m) => {
      couleurs.forEach((c) => tailles.forEach((t) => {
        const sku = "BJ-" + String(m + 1).padStart(2, "0") + "-" + c.slice(0, 2).toUpperCase() + "-" + t.replace(/\s/g, "");
        articles.push({
          sku, modele, cat, couleur: c, taille: t, prix, prixMin, revient,
          arrivage: m % 3 === 0 ? "Arrivage Istanbul, oct. 2026" : m % 3 === 1 ? "Arrivage Dubaï, sept. 2026" : "Atelier Treichville",
          stock: { b1: Math.floor(r() * 7), b2: Math.floor(r() * 7) },
          derniereVente: now - Math.floor(r() * 80) * DAY,
        });
      }));
    });
    // ventes des 13 derniers jours, et d'aujourd'hui jusqu'à maintenant
    const BJ0 = (() => { const x = new Date(now); x.setHours(0, 0, 0, 0); return x.getTime(); })();
    const ventes = [];
    for (let d = 13; d >= 0; d--) {
      BOUTIQUES.forEach((b) => {
        const n = 3 + Math.floor(r() * (b.id === "b1" ? 7 : 5));
        for (let k = 0; k < n; k++) {
          const a = articles[Math.floor(r() * articles.length)];
          const q = r() < 0.15 ? 2 : 1;
          const remise = r() < 0.25 ? Math.round(a.prix * 0.1 / 500) * 500 : 0;
          const total = a.prix * q - remise;
          const mode = MODES[Math.floor(Math.pow(r(), 1.4) * MODES.length)].id;
          const credit = r() < 0.07;
          const paye = credit ? Math.round(total * 0.5 / 500) * 500 : total;
          ventes.push({
            id: "V" + (ventes.length + 1001), date: d === 0 ? BJ0 + Math.floor(r() * Math.max(1, now - BJ0)) : BJ0 - d * DAY + (9 + r() * 10) * 3600000, boutique: b.id,
            vendeur: VENDEURS[b.id][Math.floor(r() * 2)],
            lignes: [{ sku: a.sku, modele: a.modele, taille: a.taille, couleur: a.couleur, q, prix: a.prix, revient: a.revient }],
            remise, total, paiements: [{ mode, montant: paye }],
            client: credit ? ["Mme Koné", "M. Bamba", "Mlle Traoré"][Math.floor(r() * 3)] : "", resteDu: total - paye,
            livraison: null,
          });
        }
      });
    }
    // une livraison payée à la livraison, pas encore reversée
    ventes.push({
      id: "V" + (ventes.length + 1001), date: now - 2 * 3600000, boutique: "b1", vendeur: "Awa",
      lignes: [{ sku: articles[3].sku, modele: articles[3].modele, taille: articles[3].taille, couleur: articles[3].couleur, q: 1, prix: articles[3].prix, revient: articles[3].revient }],
      remise: 0, total: articles[3].prix, paiements: [], client: "Mme Diallo", resteDu: 0,
      livraison: { commune: "Marcory", frais: 2000, payePar: "livreur", livreur: "Koffi", cod: true, aReverser: articles[3].prix, statut: "En route" },
    });
    const fournisseurs = [
      { id: "f1", nom: "Atelier Laleli (exemple)", pays: "Turquie, Istanbul", devise: "TRY",
        achats: [{ id: "A-311", date: now - 40 * DAY, libelle: "Arrivage d'octobre : robes, jeans, boubous", total: 2850000, echeance: now + 6 * DAY,
          paiements: [{ date: now - 40 * DAY, montant: 1000000, mode: "Virement" }, { date: now - 12 * DAY, montant: 700000, mode: "Wave" }] }] },
      { id: "f2", nom: "Grossiste Deira (exemple)", pays: "Émirats, Dubaï", devise: "AED",
        achats: [{ id: "A-298", date: now - 70 * DAY, libelle: "Arrivage de septembre : chemises, polos", total: 1640000, echeance: now - 3 * DAY,
          paiements: [{ date: now - 70 * DAY, montant: 800000, mode: "Virement" }, { date: now - 30 * DAY, montant: 500000, mode: "Orange Money" }] }] },
      { id: "f3", nom: "Atelier couture Treichville (exemple)", pays: "Côte d'Ivoire, Abidjan", devise: "XOF",
        achats: [{ id: "A-320", date: now - 8 * DAY, libelle: "Ensembles pagne sur commande", total: 520000, echeance: now + 22 * DAY,
          paiements: [{ date: now - 8 * DAY, montant: 200000, mode: "Espèces" }] }] },
    ];
    return { v: 1, boutique: "b1", enLigne: true, enAttente: 0, articles, ventes, fournisseurs, transferts: [] };
  }

  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) {}
    return seed();
  }
  let state = load();
  const listeners = new Set();
  const BJ = {
    BOUTIQUES, MODES, COMMUNES, LIVREURS, VENDEURS, DAY,
    get s() { return state; },
    save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} listeners.forEach((f) => f(state)); },
    reset() { state = seed(); BJ.save(); },
    on(f) { listeners.add(f); },
    fcfa(n) { return Math.round(n).toLocaleString("fr-FR").replace(/ | /g, " ") + " FCFA"; },
    num(n) { return Math.round(n).toLocaleString("fr-FR").replace(/ | /g, " "); },
    mode(id) { return MODES.find((m) => m.id === id) || { nom: id, hue: "#8e97a3" }; },
    btq(id) { return BOUTIQUES.find((b) => b.id === id); },
    // ---------- calculs du tableau de bord ----------
    jour(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); },
    ventesDepuis(t, b) { return state.ventes.filter((v) => v.date >= t && (!b || v.boutique === b)); },
    ca(list) { return list.reduce((s, v) => s + v.total, 0); },
    encaisse(list) { return list.reduce((s, v) => s + v.paiements.reduce((a, p) => a + p.montant, 0), 0); },
    marge(list) { return list.reduce((s, v) => s + v.total - v.lignes.reduce((a, l) => a + l.revient * l.q, 0), 0); },
    duFournisseur(a) { return a.total - a.paiements.reduce((s, p) => s + p.montant, 0); },
  };
  window.BJ = BJ;
})();
