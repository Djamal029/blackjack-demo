# Black Jack · démonstration

Démonstration du futur logiciel de gestion des deux boutiques de vêtements Black Jack, à Abidjan.
Toutes les données sont **fictives** et restent dans le navigateur du visiteur.

| Page | Contenu |
|---|---|
| `index.html` | Présentation : caisse, stock, fournisseurs, tableau de bord |
| `film.html` | Démo animée : une vente du début à la fin, puis la vue du gérant (pause, retour en arrière, étapes, vitesse) |
| `app.html` | Démo cliquable : encaisser (mobile money, espèces, monnaie, remise, crédit, livraison), transférer du stock, payer un fournisseur par tranche, tableau de bord, point de caisse |

Le vrai logiciel tournera sur ordinateur (Windows, Mac ou Linux). Cette démo est un site statique publié avec GitHub Pages.

## Lancer en local

```bash
python -m http.server 8050
# puis ouvrir http://127.0.0.1:8050
```

## Bibliothèques

GSAP, ScrollTrigger et Lenis sont copiées dans `vendor/` (licences dans `vendor/LICENCES.md`). Polices Google Fonts : Instrument Serif, Inter, JetBrains Mono.
