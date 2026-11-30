# Black Jack · démo animée

Démo animée du futur logiciel de gestion des deux boutiques de vêtements Black Jack, à Abidjan.
Les données sont **fictives**. Le vrai logiciel tournera sur ordinateur (Windows, Mac ou Linux).

Le film (environ 1 min 30, avec pause, retour en arrière, étapes et vitesse) montre :

1. pourquoi un logiciel ;
2. le scan du code-barres d'une étiquette à la douchette ;
3. la recherche par catégorie puis par marque, avec de vraies photos ;
4. la disponibilité dans les deux boutiques et le transfert ;
5. la remise contrôlée par le prix minimum ;
6. le paiement mixte MTN MoMo + espèces, et la monnaie rendue ;
7. le ticket ;
8. l'enregistrement de la vente et la mise à jour du stock ;
9. le tableau de bord du gérant (ventes par caissier, marge, modes de paiement) ;
10. le point de caisse.

## Lancer en local

```bash
python -m http.server 8050
# puis ouvrir http://127.0.0.1:8050
```

## Crédits

Photos sous licence Creative Commons (auteurs et licences dans `img/credits.json` et en bas de la page).
GSAP est copié dans `vendor/` (licence dans `vendor/LICENCES.md`).
