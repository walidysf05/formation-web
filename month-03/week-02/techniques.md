# Techniques de test

## Les deux techniques

- **Classes d'équivalence :** on regroupe les valeurs que le programme doit traiter de la même façon, valides comme invalides, et on en teste au moins une par groupe.
- **Valeurs limites :** les bugs adorent les bords, donc on teste juste avant, sur, et juste après chaque limite.

Les deux se complètent : les classes disent **quels groupes** tester, et les valeurs limites disent **où se rejoignent** deux groupes (la frontière entre « valide » et « invalide »).

Pour chaque entrée, je me pose trois questions :

- Quelle est la règle exacte ?
- Quels groupes de valeurs sont traités de la même façon (valides et invalides, avec les types : décimal, texte, `NaN`, `null`) ?
- Où sont les bords ?

---

## La quantité à ajouter (`cart.add(product, quantity)`)

**Règle :** un entier > 0, et inférieur ou égal au stock (en comptant ce qui est déjà dans le panier). Les exemples utilisent un stock de 5.

| Classes valides | Classes invalides | Valeurs limites |
|---|---|---|
| un entier de 1 à stock (ex. `3`) | 0 ou négatif (`0`, `-1`) ; non entier (`1.5`) ; texte (`"2"`) ; non-nombre (`NaN`, `null`, `Infinity`) ; entier supérieur au stock (`7`) | `0` refusé, `1` accepté, `stock` (5) accepté, `stock + 1` (6) refusé |

---

## Le prix d'un produit (`new Product(name, price)`)

**Règle :** un entier de centimes supérieur ou égal à 0.

| Classes valides | Classes invalides | Valeurs limites |
|---|---|---|
| un entier >= 0 (ex. `2990`) | négatif (`-1`) ; non entier (`29.9`) ; texte (`"2990"`) ; non-nombre (`NaN`, `null`, `undefined`, `Infinity`) | `-1` refusé, `0` accepté (produit gratuit), `1` accepté |

---

## Le pourcentage d'un code promo (`new PromoCode(code, percent)`)

**Règle :** un entier de 1 à 100 (le choix « entier » vient de moi : `10.5` est refusé).

| Classes valides | Classes invalides | Valeurs limites |
|---|---|---|
| un entier de 1 à 100 (ex. `50`) | 0 ou négatif (`0`, `-1`) ; supérieur à 100 (`101`) ; non entier (`10.5`) ; texte (`"10"`) ; non-nombre (`NaN`, `null`, `undefined`, `Infinity`) | en bas : `0` refusé, `1` accepté, `2` accepté ; en haut : `99` accepté, `100` accepté, `101` refusé |

---

## Le stock (`new Product(name, price, stock)`)

**Règle :** un entier supérieur ou égal à 0. Il est optionnel : s'il manque, il vaut 0.

| Classes valides | Classes invalides | Valeurs limites |
|---|---|---|
| un entier >= 0 (ex. `5`) ; stock absent (devient `0`) | négatif (`-1`) ; non entier (`1.5`) ; texte (`"3"`) ; non-nombre (`NaN`, `null`, `Infinity`) | `-1` refusé, `0` accepté (rupture de stock), `1` accepté |

---

## Comparaison avec mes tests

La plupart des valeurs limites ont déjà un test : quantités `0`, `-1`, `1.5`, `"2"`, `NaN`, `null`, le stock exact et `stock + 1` ; prix `-1`, `29.9`, `"2990"`, `NaN`, `undefined` et `0` ; pourcentages `0`, `-5`, `101`, `10.5`, `1` et `100` ; stocks `-1`, `1.5`, `"3"`, `NaN` et la valeur par défaut `0`.

---

**Source**

- https://www.guru99.com/fr/equivalence-partitioning-boundary-value-analysis.html
