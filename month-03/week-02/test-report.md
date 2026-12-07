# Rapport de tests : librairie boutique

**Date :** 5 décembre 2026 · **Code testé :** `week-01` après les corrections des Issues #20 à #24

## Périmètre

**Testé :** `Product`, `PerishableProduct`, `DigitalProduct`, `Cart` (ajout, retrait, total, `checkout`), `PromoCode` et `formatEuro`, avec 127 tests automatiques, 60 cas du plan exécutés dans la console de `demo.html` et une session exploratoire de 30 minutes.

## Résultats

| Mesure | Résultat |
|---|---|
| Tests automatiques | 127 sur 127 réussis |
| Cas du plan exécutés | 60 |
| Réussis / échoués / bloqués | 54 / 5 / 1 |
| Avant les corrections (55 premiers cas) | 49 réussis, 5 échecs, 1 bloqué |

## Bugs

| Issue | Bug | Gravité | État |
|---|---|---|---|
| #20 | `formatEuro` affiche « NaN € » | moyenne | corrigé |
| #21 | Quantité gigantesque : total `Infinity` | moyenne | corrigé |
| #22 | `cart.add(null)` : message technique | basse | corrigé |
| #23 | Total arrondi au-delà de 9007199254740991 | basse | corrigé |
| #24 | Lettres exotiques acceptées dans un code promo | basse | corrigé |
| #25 | Code `PIRATE` à 100 % accepté (question de règle) | à décider | non décidé |
| à ouvrir | `checkout` baisse le stock deux fois (PAN-057) | haute | non corrigé |
| à ouvrir | Prix d'un produit factice modifiable : total négatif (PAN-056) | moyenne | non corrigé |
| à ouvrir | Prix `-0`, nom invisible, `isExpired(null)` (PAN-058 à 060) | basse | non corrigé |

## Risques restants

1. `checkout` n'est « tout ou rien » que si chaque produit se comporte bien.
2. Le panier fait confiance à tout objet qui ressemble à un produit : son prix peut changer après l'ajout.
3. Une remise de 100 % peut être créée à la main (#25).
4. Le stock n'existe qu'en mémoire : aucune protection si deux utilisateurs achètent en même temps.

## Mon avis : mettrais-je ce panier en production ?

**Non, pas en l'état.** Il manipule de l'argent et des stocks, et le défaut le plus grave (PAN-057) peut baisser un stock deux fois sans prévenir. Cinq bugs corrigés puis cinq autres trouvés en 30 minutes d'exploration : il en reste sans doute d'autres. Ce qui me rassure : les produits réels sont bien protégés et chaque bug corrigé a son test de non-régression.
**Conditions pour y aller :** corriger PAN-057 et PAN-056, décider #25, ajouter les tests correspondants, puis refaire une session exploratoire.
