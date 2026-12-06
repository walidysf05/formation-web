# Plan de tests : librairie (produits, panier, codes promo)

## Objectif

Vérifier les comportements de la librairie : création et validation des produits, gestion du panier (ajout, retrait et total), héritage des produits périssables et numériques, codes promo et validation de commande (`checkout`).

**Types de cas :** N = normal ; L = limite ; E = erreur.
**Priorités :** haute = bloque une fonction essentielle ; moyenne = comportement important ; basse = présentation ou cas secondaire.

## Notes d'exploration de la librairie

Ce que j'ai constaté en appelant le code avec les valeurs du plan. Les résultats attendus des cas viennent de ce tableau.

| Appel | Ce que fait la librairie |
|---|---|
| `formatEuro(2990)` | Renvoie `"29,90 €"` : **virgule** décimale, et une espace **insécable** (U+00A0) avant `€`. `"29,90 €"` tapé avec une espace normale est **différent** (`===` vaut `false`). `formatEuro(6480)` → `"64,80 €"`, `formatEuro(30)` → `"0,30 €"`, `formatEuro(0)` → `"0,00 €"`. |
| `0.1 + 0.2` | Donne `0.30000000000000004`. `new Product("A", 0.1)` est **refusé** (prix décimal). Avec des centimes entiers : 10 + 20 donne exactement `30`. |
| `cart.add(p)` | La quantité absente vaut `1`. Deux règles, deux messages : « quantity must be a whole number > 0 » (`0`, `-1`, `1.5`, `"2"`, `NaN`, `null`, `Infinity`) et « not enough stock for "Nom" ». Le cumul compte : avec un stock de 5, `3` puis `2` passe, `3` puis `3` est refusé. Ajouter ne baisse **pas** le stock du produit. |
| `cart.remove(p)` | Supprime **toute la ligne** : il n'existe pas de retrait partiel. Retirer un produit absent ne fait rien et ne lance pas d'erreur. Le stock ne change pas. |
| `cart.lines` | Renvoie une **copie** : modifier la copie ne change ni `total` ni `itemCount`. |
| `isAvailable(q)` | Valide la quantité (entier > 0) sur `Product`, `PerishableProduct` et `DigitalProduct`. Bug trouvé par un test : avant la correction, `isAvailable(-1)` renvoyait `true`. |
| `PerishableProduct` | `isExpired(now)` vaut `now > date`. Avec `new Date("2030-06-01")` (minuit UTC) : à l'instant exact `false`, 1 ms plus tard `true`. Le constructeur **accepte** une date passée ; le produit est alors périmé : `isAvailable()` vaut `false`, `cart.add` et `removeFromStock` sont refusés (« not enough stock »). Une date qui n'est pas un `Date` valide est refusée. |
| `DigitalProduct` | Paramètres : `(name, price, sizeMb)`. `sizeMb` est un nombre > 0. Le stock vaut toujours `Infinity` ; `isAvailable()` vaut `true`. |
| `PromoCode.fromText(texte)` | Codes valides : `BIENVENUE10` (10 %) et `SOLDES20` (20 %). La casse et **tous** les espaces sont ignorés (`" soldes 20 "` → `SOLDES20`). `BIENVENUE` seul est **inconnu**. Erreur : « unknown promo code "..." » ; pas une chaîne : « text must be a string ». |
| `new PromoCode(code, pourcentage)` | Le pourcentage est un entier de 1 à 100. `apply(total)` arrondit avec `Math.round` : `1999` à 10 % → `1799`. |
| `cart.applyCode(promo)` | Un seul code à la fois : le 2e remplace le 1er. Un code refusé laisse l'ancien en place. |
| `cart.checkout()` | **Renvoie le montant payé** (après remise). Vérifie d'abord tous les produits, puis retire les stocks, vide le panier et oublie le code promo. Erreur : « "Nom" is no longer available ». Un 2e appel renvoie `0`. |

## Points de vigilance déduits 

- Il y a **deux règles** sur la quantité (entier > 0, puis assez de stock), avec deux messages différents : un cas doit viser chacune.
- Le test de `formatEuro` ne doit **pas** comparer la chaîne entière avec une espace normale.
- Un produit qui expire « aujourd'hui » est **déjà périmé** (la règle compare l'instant, pas le jour).
- `stock` absent est accepté mais `stock: null` est refusé ; `price` absent est refusé.
- La vérification de `checkout` se fait **avant** toute modification : c'est ce qui garantit « rien n'a changé » en cas d'échec.


## Règles documentées dans `techniques.md`

- `new Product(name, price)` : le prix est un entier de centimes supérieur ou égal à zéro. `0` est accepté ; les valeurs négatives, décimales, textuelles, `NaN`, `null`, `undefined` et `Infinity` sont invalides.
- `new Product(name, price, stock)` : le stock est optionnel ; s'il est absent, il vaut `0`. Sinon, c'est un entier supérieur ou égal à zéro.
- `cart.add(product, quantity)` : la quantité doit être un entier strictement positif et ne doit pas dépasser le stock disponible, **en tenant compte de ce qui se trouve déjà dans le panier**.
- `new PromoCode(code, percent)` : le pourcentage est un entier compris entre `1` et `100` inclus. `10.5` est invalide.

## Cas de test

> Dans le tableau, **P0** veut dire « cette préparation est faite ».

### A. Produit

| ID | Titre | Prérequis | Etapes | Données de test | Résultat attendu | Priorité | Résultat obtenu | Statut |
|---|---|---|---|---|---|---|---|---|
| PAN-001 (N) | Créer un produit valide | P0 | 1. `const p = new Product(name, price, stock)`<br>2. lire `p.name`, `p.price`, `p.stock` | `name="Keyboard"`, `price=2990`, `stock=5` | Le produit est créé ; `p.name` vaut `"Keyboard"`, `p.price` vaut `2990` (centimes) et `p.stock` vaut `5`. | haute | Conforme au résultat attendu | réussi |
| PAN-002 (L) | Accepter les prix aux bornes 0 et 1 | P0 | 1. Créer un produit avec chaque prix<br>2. lire `price` | `price=0` (`stock=1`), puis `price=1` | Les deux créations réussissent ; `0` (produit gratuit) n'est pas confondu avec une valeur absente ; `1` est le plus petit prix payant. | moyenne | Conforme au résultat attendu | réussi |
| PAN-003 (E) | Refuser un prix négatif | P0 | 1. `err(() => new Product("A", -1))` | `price=-1` | Erreur : « price must be a whole number of cents >= 0 ». Aucun produit n'est créé. | haute | Conforme au résultat attendu | réussi |
| PAN-004 (E) | Refuser un prix non entier ou d'un mauvais type | P0 | 1. Répéter `err(() => new Product("A", valeur))` pour chaque valeur | `29.9`, `"2990"`, `NaN`, `null`, `undefined`, `Infinity` | Chaque valeur est refusée avec le même message que PAN-003. Aucune conversion silencieuse. Le prix est **obligatoire** (`undefined` est refusé). | haute | Conforme au résultat attendu | réussi |
| PAN-005 (L) | Stock absent : valeur par défaut | P0 | 1. `const p = new Product("Mouse", 500)`<br>2. lire `p.stock` et `p.isAvailable()` | `name="Mouse"`, `price=500`, stock omis | `p.stock` vaut `0` et `p.isAvailable()` vaut `false` (produit en rupture). | moyenne | Conforme au résultat attendu | réussi |
| PAN-006 (L) | Accepter les stocks 0 et 1 | P0 | 1. Créer deux produits<br>2. appeler `isAvailable()` sur chacun | stock `0`, puis stock `1` | Les deux créations réussissent ; `isAvailable()` vaut `false` pour le stock 0 et `true` pour le stock 1. | moyenne | Conforme au résultat attendu | réussi |
| PAN-007 (E) | Refuser un stock invalide | P0 | 1. Répéter `err(() => new Product("A", 100, valeur))` | `-1`, `1.5`, `"3"`, `NaN`, `null`, `Infinity` | Chaque valeur est refusée : « stock must be a whole number >= 0 ». Attention : `undefined` est **accepté** (il devient `0`, voir PAN-005), alors que `null` est refusé. | haute | Conforme au résultat attendu | réussi |
| PAN-008 (E) | Refuser un nom invalide | P0 | 1. Répéter `err(() => new Product(valeur, 100))` | `""`, `"   "`, `42`, `undefined` | Chaque valeur est refusée : « name must be a non-empty string ». | moyenne | Conforme au résultat attendu | réussi |
| PAN-009 (N) | Créer un produit avec `Product.fromObject` | P0 | 1. `Product.fromObject({ name, price, stock })`<br>2. relire les valeurs<br>3. répéter sans `stock` | `{ name: "Mouse", price: 1550, stock: 3, color: "red" }`, puis `{ name: "Mouse", price: 1550 }` | Un vrai `Product` est créé avec le stock `3` ; la propriété `color` est ignorée ; sans `stock`, le stock vaut `0`. Les règles du constructeur s'appliquent. | moyenne | Conforme au résultat attendu | réussi |
| PAN-010 (E) | Refuser une quantité invalide dans `isAvailable()` — régression du bug trouvé | P0 ; un `Product`, un `PerishableProduct` (même périmé) et un `DigitalProduct` | 1. Répéter `err(() => produit.isAvailable(valeur))` sur les trois produits | `0`, `-1`, `1.5`, `"2"`, `NaN` | Chaque appel lance « quantity must be a whole number > 0 » sur les trois types de produit (avant la correction, `isAvailable(-1)` renvoyait `true`). | haute | Conforme au résultat attendu | réussi |

### B. Panier - ajout

| ID | Titre | Prérequis | Etapes | Données de test | Résultat attendu | Priorité | Résultat obtenu | Statut |
|---|---|---|---|---|---|---|---|---|
| PAN-011 (N) | Ajouter une quantité valide | P0 ; panier vide | 1. `cart.add(p, 3)`<br>2. lire `cart.lines.length`, `cart.itemCount` et `p.stock` | `p` = produit avec stock `5` ; quantité `3` | Une ligne, `itemCount` vaut `3`. Le stock du produit reste `5` : le panier ne réserve pas le stock. | haute | Conforme au résultat attendu | réussi |
| PAN-012 (L) | Quantité 1 et quantité absente | P0 ; panier vide | 1. `cart.add(p, 1)`<br>2. dans un autre panier, `cart.add(p)` sans quantité | `p` = produit avec stock `5` | Dans les deux cas, `itemCount` vaut `1` (la quantité par défaut est 1). | moyenne | Conforme au résultat attendu | réussi |
| PAN-013 (L) | Ajouter exactement tout le stock | P0 ; panier vide | 1. `cart.add(p, 5)` | stock `5`, quantité `5` | L'ajout réussit ; `itemCount` vaut `5` ; `p.stock` reste `5`. | haute | Conforme au résultat attendu | réussi |
| PAN-014 (E) | Refuser 0, une quantité négative ou décimale | P0 ; panier vide, produit avec stock `5` | 1. Répéter `err(() => cart.add(p, valeur))`<br>2. lire `itemCount` et `p.stock` | `0`, `-1`, `1.5` | Chaque ajout lance « quantity must be a whole number > 0 ». Le panier reste vide (`itemCount` vaut `0`) et le stock reste `5`. | haute | Conforme au résultat attendu | réussi |
| PAN-015 (E) | Refuser une quantité d'un mauvais type ou non numérique | P0 ; panier vide, produit avec stock `5` | 1. Répéter `err(() => cart.add(p, valeur))` | `"2"`, `"abc"`, `NaN`, `null`, `Infinity` | Chaque ajout lance « quantity must be a whole number > 0 ». Le panier reste vide. | haute | Conforme au résultat attendu | réussi |
| PAN-016 (L) | Refuser stock + 1 en un seul ajout | P0 ; panier vide, produit `"Keyboard"` avec stock `5` | 1. `err(() => cart.add(p, 6))` | quantité `6` | Erreur : « not enough stock for "Keyboard" ». Le panier reste vide. (Autre message que pour `0` : ce sont deux règles différentes.) | haute | Conforme au résultat attendu | réussi |
| PAN-017 (L) | Piège : deux ajouts du même produit qui dépassent le stock ensemble | P0 ; panier vide, produit `"Keyboard"` avec stock `5` | 1. `cart.add(p, 3)`<br>2. `err(() => cart.add(p, 3))`<br>3. `cart.add(p, 2)`<br>4. `err(() => cart.add(p, 1))` | quantités `3`, puis `3`, puis `2`, puis `1` | `3` accepté. Le 2e ajout (3 + 3 = 6) est refusé (« not enough stock ») et le panier reste à `3`. `2` est accepté (3 + 2 = 5, le bord exact) : `itemCount` vaut `5`. `1` de plus est refusé. Le stock du produit reste `5`. | haute | Conforme au résultat attendu | réussi |

### C. Panier - retrait et total

| ID | Titre | Prérequis | Etapes | Données de test | Résultat attendu | Priorité | Résultat obtenu | Statut |
|---|---|---|---|---|---|---|---|---|
| PAN-018 (N) | Retirer un produit présent | P0 ; panier avec `P` (2990) × 2 et `Q` (500) × 1 | 1. `cart.remove(P)`<br>2. lire `lines`, `itemCount`, `total`, `P.stock` | produits `P` et `Q` | Il reste une ligne (`Q`) : `itemCount` vaut `1` et `total` vaut `500`. Le stock de `P` ne change pas. | haute | Conforme au résultat attendu | réussi |
| PAN-019 (L) | Le retrait supprime toute la ligne (pas de retrait partiel) | P0 ; panier avec `P` × 5 | 1. `cart.remove(P, 2)` (le 2e argument n'existe pas)<br>2. lire `lines`, `itemCount`, `total` | `P` × 5, `remove(P, 2)` | La ligne disparaît **entièrement** (ce n'est pas « 3 restants ») : 0 ligne, `itemCount` `0`, `total` `0`. Le stock de `P` ne change pas. | moyenne | Conforme au résultat attendu | réussi |
| PAN-020 (L) | Retirer un produit absent du panier | P0 ; panier avec `P` × 2 ; produit `Q` jamais ajouté | 1. `cart.remove(Q)`<br>2. répéter sur un panier vide | produit `Q` absent | Aucune erreur (« pas d'erreur »), aucun changement : toujours 1 ligne et `total` `200`. Sur un panier vide, rien ne se passe non plus. | moyenne | Conforme au résultat attendu | réussi |
| PAN-021 (N) | Calculer le total de plusieurs lignes | P0 ; panier avec deux produits | 1. Ajouter `P` × 2 et `Q` × 1<br>2. lire `total`, `itemCount` et `formatEuro(total)` | `P` : `2990` centimes × `2` ; `Q` : `500` centimes × `1` | `total` vaut `6480` centimes, `itemCount` vaut `3`, et `formatEuro(6480)` contient `64,80` (virgule, pas de point). | haute | Conforme au résultat attendu | réussi |
| PAN-022 (L) | Total d'un panier vide | P0 ; nouveau panier | 1. Lire `total`, `itemCount`, `lines.length` et `formatEuro(total)` | aucune ligne | `total` vaut `0`, `itemCount` vaut `0`, `lines.length` vaut `0` ; jamais `undefined` ni `NaN`. `formatEuro(0)` contient `0,00`. | moyenne | Conforme au résultat attendu | réussi |
| PAN-023 (L) | Piège : `0.1 + 0.2` | P0 | 1. Dans la console, calculer `0.1 + 0.2`<br>2. `err(() => new Product("A", 0.1))`<br>3. ajouter au panier un produit à `10` centimes et un à `20` centimes, lire `total` et `formatEuro(total)` | `0.1 + 0.2` ; prix `0.1` ; prix `10` et `20` centimes | `0.1 + 0.2` donne `0.30000000000000004` (pas `0.3`). Le prix décimal `0.1` est **refusé** (« price must be a whole number of cents >= 0 »). Avec des centimes entiers, `total` vaut exactement `30` et `formatEuro(30)` contient `0,30`. | haute | Conforme au résultat attendu | réussi |
| PAN-024 (L) | Piège : l'espace avant le symbole € | P0 | 1. `const s = formatEuro(2990)`<br>2. comparer `s` avec `"29,90 €"` tapé au clavier<br>3. lire le caractère avant `€` | `2990` centimes | `s` contient `29,90` (virgule) et finit par `€`. Le caractère avant `€` est une espace **insécable** (U+00A0), pas une espace normale : `s === "29,90 €"` (espace normale) vaut `false`. Un test doit donc vérifier `includes("29,90")`, pas la chaîne entière. | basse | Conforme au résultat attendu | réussi |
| PAN-025 (E) | Modifier la copie `lines` ne change pas le panier | P0 ; panier avec un produit à 100 centimes × 2 | 1. `const l = cart.lines`<br>2. `l[0].quantity = 99`, `l.push({})`, `l.length = 0`<br>3. relire `total`, `itemCount`, `cart.lines.length` | copie de `lines` modifiée de trois façons | `total` reste `200`, `itemCount` reste `2`, `cart.lines.length` reste `1` : la propriété  `lines` renvoie une copie, donc le panier ne peut pas être corrompu de l'extérieur. | haute | Conforme au résultat attendu | réussi |

### D. Héritage - produits périssables

| ID | Titre | Prérequis | Etapes | Données de test | Résultat attendu | Priorité | Résultat obtenu | Statut |
|---|---|---|---|---|---|---|---|---|
| PAN-026 (N) | Créer un produit périssable valide | P0 | 1. `new PerishableProduct(name, price, stock, expirationDate)`<br>2. lire les propriétés et appeler `isExpired()`, `isAvailable()` | `"Yogurt"`, `650`, `4`, `new Date("2077-07-07")` | C'est aussi un `Product` (`instanceof`) ; `name`, `price`, `stock` et `expirationDate` sont accessibles ; `isExpired()` vaut `false` et `isAvailable()` vaut `true`. | moyenne | Conforme au résultat attendu | réussi |
| PAN-027 (L) | Limite de péremption : l'instant exact | P0 ; produit avec la date `new Date("2030-06-01")` (minuit UTC) | 1. Appeler `isExpired(now)` avec une date de référence à chaque instant | `2030-05-31T23:59:59.999Z`, `2030-06-01T00:00:00.000Z`, `2030-06-01T00:00:00.001Z`, `2030-06-01T12:00:00Z` | `false`, `false`, `true`, `true` : la règle est `now > date`. À l'instant exact le produit n'est pas périmé, 1 ms plus tard il l'est. Un produit dont la date est « aujourd'hui » est donc déjà périmé toute la journée. | haute | Conforme au résultat attendu | réussi |
| PAN-028 (E) | Produit déjà périmé | P0 | 1. Créer le produit avec une date passée (le constructeur l'accepte)<br>2. lire `isExpired()`, `isAvailable()`<br>3. `err(() => cart.add(y))` et `err(() => y.removeFromStock(1))` | `"Yogurt"`, `650`, `4`, `new Date("2005-05-05")` | `isExpired()` vaut `true` ; `isAvailable()` vaut `false` même avec du stock ; l'ajout au panier et `removeFromStock(1)` lancent « not enough stock for "Yogurt" » ; `y.stock` reste `4`. | haute | Conforme au résultat attendu | réussi |
| PAN-029 (E) | Refuser une date de péremption invalide | P0 | 1. Répéter `err(() => new PerishableProduct("Y", 100, 4, valeur))` | `"2077-07-07"` (texte), `new Date("nope")`, `undefined` | Chaque valeur est refusée : « expirationDate must be a valid Date ». | moyenne | Conforme au résultat attendu | réussi |

### E. Héritage - produits numériques

| ID | Titre | Prérequis | Etapes | Données de test | Résultat attendu | Priorité | Résultat obtenu | Statut |
|---|---|---|---|---|---|---|---|---|
| PAN-030 (N) | Créer un produit numérique valide | P0 | 1. `new DigitalProduct(name, price, sizeMb)`<br>2. lire les propriétés | `"E-book"`, `1200`, `4.5` | C'est aussi un `Product` ; `name`, `price` (`1200`) et `sizeMb` (`4.5`) sont accessibles ; `stock` vaut `Infinity` ; `isAvailable()` vaut `true`. (Il n'y a ni URL ni fichier : seulement `sizeMb`.) | moyenne | Conforme au résultat attendu | réussi |
| PAN-031 (L) | Stock illimité et taille minimale | P0 ; panier vide | 1. Créer `new DigitalProduct("E-book", 1200, 0.1)`<br>2. `cart.add(book, 1000000)`<br>3. `cart.checkout()`<br>4. lire `book.stock` | `sizeMb=0.1` ; quantité `1000000` | La taille `0.1` est acceptée ; l'ajout de 1 000 000 d'exemplaires réussit ; après `checkout()`, `book.stock` vaut toujours `Infinity`. | moyenne | Conforme au résultat attendu | réussi |
| PAN-032 (E) | Refuser une taille invalide ou un prix invalide | P0 | 1. Répéter `err(() => new DigitalProduct("E", 1200, valeur))`<br>2. `err(() => new DigitalProduct("E", -1, 4.5))` | `sizeMb` : `0`, `-2`, `"4"`, `NaN`, `null` ; puis `price=-1` | La taille invalide lance « sizeMb must be a number > 0 » ; le prix `-1` lance « price must be a whole number of cents >= 0 » (les règles de `Product` s'appliquent toujours). | moyenne | Conforme au résultat attendu | réussi |

### F. Codes promo

| ID | Titre | Prérequis | Etapes | Données de test | Résultat attendu | Priorité | Résultat obtenu | Statut |
|---|---|---|---|---|---|---|---|---|
| PAN-033 (N) | Créer et appliquer un code promo valide | P0 ; panier avec un produit à 5000 centimes × 2 (sous-total `10000`) | 1. `const promo = PromoCode.fromText("BIENVENUE10")`<br>2. `cart.applyCode(promo)`<br>3. lire `promo.code`, `promo.percent`, `cart.total`, `cart.totalToPay` | code `BIENVENUE10` ; sous-total `10000` centimes | `promo.code` vaut `"BIENVENUE10"` et `promo.percent` vaut `10`. `cart.total` reste `10000` (avant remise) et `cart.totalToPay` vaut `9000`. | haute | Conforme au résultat attendu | réussi |
| PAN-034 (L) | Pourcentages aux bornes : 1 et 100 | P0 | 1. Créer `new PromoCode(code, pourcentage)` et appeler `apply(10000)` pour chaque pourcentage<br>2. appliquer le code à 100 % à un panier | `1`, `2`, `99`, `100` | `apply(10000)` donne `9900`, `9800`, `100` et `0`. Avec `100`, `cart.totalToPay` vaut `0` : le panier est gratuit, ce qui est autorisé. | moyenne | Conforme au résultat attendu | réussi |
| PAN-035 (E) | Refuser les pourcentages invalides | P0 | 1. Répéter `err(() => new PromoCode("A", valeur))` | `0`, `-1`, `101`, `10.5`, `"10"`, `NaN`, `null`, `undefined`, `Infinity` | Chaque valeur est refusée : « percent must be a whole number from 1 to 100 ». | haute | Conforme au résultat attendu | réussi |
| PAN-036 (L) | Piège : code en minuscules avec des espaces | P0 | 1. `PromoCode.fromText(texte)` pour chaque texte<br>2. lire `code` et `percent` | `"  bienvenue10  "`, `" soldes 20 "`, et `"  bienvenue  "` (sans le 10) | Les deux premiers sont reconnus : `BIENVENUE10` (10 %) et `SOLDES20` (20 %). Les espaces (même au milieu) et la casse sont ignorés. Le troisième est refusé : « unknown promo code "bienvenue" », car le code de la liste est `BIENVENUE10`. | moyenne | Conforme au résultat attendu | réussi |
| PAN-037 (E) | Refuser un code promo inconnu | P0 ; panier avec 10000 centimes et un code `BIENVENUE10` déjà appliqué | 1. `err(() => PromoCode.fromText(texte))`<br>2. `err(() => cart.applyCode(PromoCode.fromText("INCONNU2026")))`<br>3. relire `totalToPay` et `itemCount` | `"INCONNU2026"`, `""`, `undefined` | `"INCONNU2026"` : « unknown promo code "INCONNU2026" » ; `""` : « unknown promo code "" » ; `undefined` : « text must be a string ». Le code déjà appliqué est conservé : `totalToPay` reste `9000` et le panier est inchangé. | moyenne | Conforme au résultat attendu | réussi |
| PAN-038 (L) | Arrondi de la remise | P0 | 1. `new PromoCode("A", 10).apply(1999)`<br>2. `new PromoCode("A", 50).apply(5)`<br>3. appliquer 10 % à un panier de 1999 centimes | `1999` centimes à 10 % ; `5` centimes à 50 % | `1799` (1799,1 arrondi, soit une remise de 200 centimes) et `3` (2,5 arrondi vers le haut). La règle est `Math.round` : le centime le plus proche. `cart.totalToPay` vaut `1799`. | haute | Conforme au résultat attendu | réussi |
| PAN-039 (L) | Un seul code à la fois | P0 ; panier de `7530` centimes | 1. `cart.applyCode(code10)` puis `cart.applyCode(code20)`<br>2. sur un autre panier, `applyCode(code10)` deux fois avec le même objet | codes 10 % et 20 % | Le 2e code **remplace** le 1er : `totalToPay` vaut `6024` (20 % de 7530), pas `5422`. Le même code appliqué deux fois ne se cumule pas : `totalToPay` vaut `6777`. | haute | Conforme au résultat attendu | réussi |

### G. Validation de commande (`checkout`)

| ID | Titre | Prérequis | Etapes | Données de test | Résultat attendu | Priorité | Résultat obtenu | Statut |
|---|---|---|---|---|---|---|---|---|
| PAN-040 (N) | Valider une commande valide | P0 ; panier avec `P` (2990, stock 5) × 2 et `Q` (500, stock 5) × 1 | 1. `const paid = cart.checkout()`<br>2. lire `P.stock`, `Q.stock`, `cart.itemCount`, `cart.total` | `P` × 2, `Q` × 1 | `paid` vaut `6480` (le montant payé). Les stocks baissent : `P.stock` `3`, `Q.stock` `4`. Le panier est vide : `itemCount` `0`, `lines.length` `0`, `total` `0`. | haute | Conforme au résultat attendu | réussi |
| PAN-041 (N) | Valider avec un code promo | P0 ; panier de `7530` centimes (2 claviers + 1 souris) avec un code à 10 % | 1. `const paid = cart.checkout()`<br>2. lire les stocks | code 10 % | `paid` vaut `6777` (le montant après remise) ; les stocks des deux produits baissent de la quantité achetée. | haute | Conforme au résultat attendu | réussi |
| PAN-042 (L) | Total nul et panier vide | P0 | 1. Ajouter un produit à `0` centime × 1, puis `cart.checkout()`<br>2. `new Cart().checkout()` | produit gratuit (stock `3`) × 1 ; panier vide | Le produit gratuit : `checkout()` renvoie `0` et le stock passe de `3` à `2`. Le panier vide : `checkout()` renvoie `0` sans erreur et sans effet. | moyenne | Conforme au résultat attendu | réussi |
| PAN-043 (E) | Piège : validation qui échoue au milieu, rien ne doit avoir changé | P0 ; panier avec `Keyboard` (stock 5) × 2 et `Mouse` (stock 3) × 3, un code à 10 % appliqué | 1. Noter les stocks, le panier et `totalToPay`<br>2. `Mouse.removeFromStock(1)` (quelqu'un d'autre en achète une : il en reste 2)<br>3. `err(() => cart.checkout())`<br>4. relire stocks, panier et `totalToPay` | ligne 1 valide (`Keyboard` × 2) ; ligne 2 devenue invalide (`Mouse` × 3 pour un stock de 2) | Erreur : « "Mouse" is no longer available ». **Rien n'a changé** : `Keyboard.stock` reste `5` (pas de décrément partiel), `Mouse.stock` reste `2`, 2 lignes, `itemCount` `5`, `totalToPay` `9567`, code promo conservé. | haute | Conforme au résultat attendu | réussi |
| PAN-044 (E) | Stock devenu insuffisant avant la validation | P0 ; `Keyboard` avec stock `3` | 1. `cart.add(Keyboard, 2)`<br>2. `Keyboard.removeFromStock(2)` (le stock passe à 1)<br>3. `err(() => cart.checkout())`<br>4. relire le stock et le panier | ajout de `2`, stock ensuite ramené à `1` | Erreur : « "Keyboard" is no longer available ». `Keyboard.stock` reste `1` (jamais négatif) et le panier garde ses `2` articles. | haute | Conforme au résultat attendu | réussi |
| PAN-045 (L) | Valider deux fois de suite | P0 ; panier avec `Keyboard` (stock 5) × 2 | 1. `cart.checkout()` une première fois<br>2. `cart.checkout()` une deuxième fois<br>3. lire `Keyboard.stock` | même panier, deux appels | Le 1er appel renvoie `5980`. Le 2e renvoie `0` : le panier est déjà vide. Pas de double décrément : `Keyboard.stock` reste `3`. (Il n'y a pas d'identifiant de commande.) | haute | Conforme au résultat attendu | réussi |
| PAN-046 (L) | Le code promo est oublié après l'achat | P0 ; panier de `7530` centimes avec un code à 10 % | 1. `cart.checkout()`<br>2. `cart.add(Keyboard, 1)` (2990)<br>3. lire `cart.totalToPay` | code 10 % appliqué, achat, puis un nouvel ajout | `totalToPay` vaut `2990` : le prix plein, sans remise. L'achat remet le panier à neuf, code promo compris. | moyenne | Conforme au résultat attendu | réussi |

### H. Cas plus méchants 

Ces cas ont été ajoutés après une première exécution où tout passait : un plan écrit à partir du comportement du code ne peut pas trouver de bug. Le résultat attendu est donc le comportement qu'une librairie **robuste** doit avoir. Un écart est un bug à signaler, ou un cas **bloqué** si la règle n'est pas décidée.

| ID | Titre | Prérequis | Etapes | Données de test | Résultat attendu | Priorité | Résultat obtenu | Statut |
|---|---|---|---|---|---|---|---|---|
| PAN-047 (E) | Prix énorme : le total doit rester exact | P0 ; panier vide | 1. `const a = new Product("A", Number.MAX_SAFE_INTEGER, 5), b = new Product("B", 2, 5)`<br>2. `const cart = new Cart(); cart.add(a); cart.add(b)`<br>3. lire `cart.total` et `Number.isSafeInteger(cart.total)` | prix `9007199254740991` et `2` centimes | Soit la création ou l'ajout est refusé avec un message clair (limite de prix), soit le total est exact (`9007199254740993`). Jamais un total arrondi en silence. | moyenne | Total obtenu `9007199254740992`, total exact attendu `9007199254740993` : le total est arrondi en silence. | échec |
| PAN-048 (E) | Quantité gigantesque sur un produit à stock illimité | P0 ; panier vide | 1. `const book = new DigitalProduct("E-book", 1200, 4.5), cart = new Cart()`<br>2. `cart.add(book, 1e308)`<br>3. lire `cart.total` et `formatEuro(cart.total)`<br>4. `cart.applyCode(new PromoCode("A", 10))`, lire `cart.totalToPay`<br>5. `err(() => cart.checkout())` | quantité `1e308` | L'ajout est refusé (quantité maximale) ou les montants restent finis. Jamais `Infinity` ni « ∞ € », et `totalToPay` et `checkout` ne lancent pas un message sans rapport avec la quantité. | haute | Total obtenu `Infinity` (attendu : un montant fini, ou un ajout refusé). | échec |
| PAN-049 (E) | `formatEuro` avec une valeur qui n'est pas un montant en centimes | P0 | 1. Répéter `err(() => formatEuro(valeur))`, ou lire le résultat de `formatEuro(valeur)` | `"abc"`, `undefined`, `NaN`, `null`, `29.9`, `Infinity` | Une erreur claire pour toute valeur qui n'est pas un entier de centimes fini (comme les autres fonctions de la librairie). Jamais `"NaN €"`, `"∞ €"` ni un arrondi silencieux (`29.9` ne doit pas devenir `0,30 €`). | haute | `formatEuro("abc")` renvoie `"NaN €"` ; `formatEuro(undefined)` et `formatEuro(NaN)` aussi ; `formatEuro(null)` renvoie `"0,00 €"` ; `formatEuro(29.9)` renvoie `"0,30 €"` ; `formatEuro(Infinity)` renvoie `"∞ €"`. | échec |
| PAN-050 (E) | Ajouter `null` ou rien au panier | P0 ; panier avec un produit × 1 | 1. `err(() => cart.add(null))`<br>2. `err(() => cart.add())`<br>3. lire `cart.itemCount` | `null` ; aucun argument | Une erreur avec un message clair sur le produit (pas un message technique du genre « Cannot read properties of null »). Le panier reste inchangé : `itemCount` vaut `1`. | moyenne | Message technique : « Cannot read properties of null (reading 'isAvailable') » (et `undefined` pour `add()`). | échec |
| PAN-051 (L) | Code promo avec des lettres exotiques | P0 | 1. `PromoCode.fromText(texte)` pour chaque texte | `"ſoldes20"` (s long, U+017F), `"bıenvenue10"` (i sans point, U+0131) | Les deux textes sont refusés : « unknown promo code ... ». Ce ne sont pas les codes de la liste. | basse | `"ſoldes20"` accepté comme `SOLDES20` ; `"bıenvenue10"` accepté comme `BIENVENUE10`. | échec |
| PAN-052 (L) | Code promo fabriqué à la main | P0 ; panier de `10000` centimes | 1. `cart.applyCode(new PromoCode("PIRATE", 100))`<br>2. lire `cart.totalToPay`<br>3. `cart.checkout()` | code `PIRATE` à 100 %, absent de la liste officielle | Un code qui n'est pas dans la liste officielle est refusé, ou la règle (« n'importe quel `PromoCode` est accepté ») est écrite dans le plan. Si la règle n'est pas décidée, noter le cas **bloqué**. | moyenne | Code `PIRATE` à 100 % accepté : `totalToPay` obtenu `0`. La règle n'est pas décidée : à clarifier. | bloqué |
| PAN-053 (E) | Produit qui expire entre l'ajout et l'achat | P0 ; panier vide | 1. `const y = new PerishableProduct("Yogurt", 120, 5, new Date(Date.now() + 300))`<br>2. `cart.add(y, 2)`<br>3. attendre une demi-seconde : `await new Promise(r => setTimeout(r, 450))`<br>4. `err(() => cart.checkout())`<br>5. lire `y.stock` et `cart.itemCount` | date de péremption dans 300 ms | Erreur : « "Yogurt" is no longer available ». `y.stock` reste `5` et le panier garde ses `2` articles. | haute | Conforme au résultat attendu | réussi |
| PAN-054 (L) | Le même produit dans deux paniers | P0 | 1. `const p = new Product("Keyboard", 2990, 5)` ; deux paniers `a` et `b`<br>2. `a.add(p, 5)` et `b.add(p, 5)` (acceptés : chaque panier vérifie seul)<br>3. `a.checkout()`<br>4. `err(() => b.checkout())`<br>5. lire `p.stock` et `b.itemCount` | stock `5`, deux paniers de `5` | `a.checkout()` renvoie `14950` et `p.stock` vaut `0`. `b.checkout()` lance « "Keyboard" is no longer available » ; `p.stock` reste `0` et `b` garde ses 5 articles. | moyenne | Conforme au résultat attendu | réussi |
| PAN-055 (L) | Remise sur un très gros total | P0 | 1. `new PromoCode("A", 10).apply(Number.MAX_SAFE_INTEGER)` | total `9007199254740991` à 10 % | `8106479329266892` : la valeur exacte, sans perte de précision. | basse | Conforme au résultat attendu | réussi |

### I. Cas issus de la session exploratoire

Ces cas viennent de la session exploratoire du 5 décembre 2026 (voir `exploratoire.md`, charte : « essayer de faire un total négatif ou incohérent »). Ils ont été exécutés avec `plan-runner.js` sur le code **après** les corrections des Issues #20 à #24.

| ID | Titre | Prérequis | Étapes | Données de test | Résultat attendu | Priorité | Résultat obtenu | Statut |
|---|---|---|---|---|---|---|---|---|
| PAN-056 (E) | Produit factice dont le prix change après l'ajout : total négatif | P0 ; panier vide | 1. `const fake = { name: "Fake", price: 100, isAvailable: () => true, removeFromStock() {} }`<br>2. `const cart = new Cart(); cart.add(fake, 2)`<br>3. `fake.price = -500`<br>4. lire `cart.total` et `formatEuro(cart.total)`<br>5. `cart.applyCode(new PromoCode("A", 10))` puis `err(() => cart.totalToPay)` | objet factice dont le prix est modifiable : `-500`, puis `NaN` | Le total n'est jamais négatif ni `NaN` : le panier ne se fie pas à un prix modifiable après l'ajout (il le copie, ou refuse ces objets). Aucune erreur sans rapport avec l'action n'apparaît. | moyenne | `cart.total` vaut `-1000` et `formatEuro` renvoie `"-10,00 €"` ; avec un code promo, `totalToPay` lance « total must be a whole number of cents >= 0 » ; avec `fake.price = NaN`, `total` vaut `NaN` et `checkout()` renvoie `NaN`. Issue à ouvrir. | échec |
| PAN-057 (E) | Piège : la validation échoue pendant le retrait des stocks, rien ne doit avoir changé | P0 ; panier vide | 1. `const real = new Product("Real", 2990, 5); const fake = { name: "Fake", price: 100, isAvailable: () => true };`<br>2. `cart.add(real, 2); cart.add(fake, 1)`<br>3. `err(() => cart.checkout())`<br>4. lire `real.stock` et `cart.itemCount`<br>5. `err(() => cart.checkout())` une 2e fois, relire `real.stock` | un produit réel et un produit factice sans `removeFromStock` | Après l'erreur, `real.stock` reste `5` et le panier garde ses `3` articles ; un 2e essai ne baisse pas encore le stock. (Ou `add` refuse le produit factice.) | haute | Erreur « product.removeFromStock is not a function », mais `real.stock` est déjà à `3` et le panier n'est pas vidé ; au 2e essai, `real.stock` passe à `1` : le stock est baissé deux fois. Issue à ouvrir. | échec |
| PAN-058 (L) | Un prix `-0` s'affiche « -0,00 € » | P0 | 1. `const p = new Product("Free", -0, 1)`<br>2. `String(p)`<br>3. `formatEuro(-0)` | prix `-0` | Le prix `-0` est refusé ou normalisé en `0` : l'affichage est « Free : 0,00 € », jamais « -0,00 € ». | basse | `-0` est accepté ; `String(p)` renvoie `"Free : -0,00 €"` et `formatEuro(-0)` renvoie `"-0,00 €"` (le total du panier, lui, reste `0`). Issue à ouvrir. | échec |
| PAN-059 (L) | Un nom invisible est accepté | P0 | 1. `const p = new Product("\u200B", 100, 1)`<br>2. `String(p)`<br>3. lire `p.name.length` | nom `"\u200B"` (espace de largeur nulle, U+200B) | Le nom est refusé comme un nom vide : « name must be a non-empty string ». | basse | Le nom est accepté : `p.name.length` vaut `1` et le produit s'affiche sans nom visible. U+3000 et U+FEFF sont bien refusés ; U+200E est accepté aussi. Issue à ouvrir. | échec |
| PAN-060 (L) | `isExpired(null)` sur un produit périmé | P0 | 1. `const y = new PerishableProduct("Y", 100, 1, new Date("2005-05-05"))`<br>2. `y.isExpired()`<br>3. `y.isExpired(null)` | date passée ; `now = null` | `isExpired(null)` lance une erreur ou traite `null` comme « maintenant » : `true`, car le produit est périmé depuis 2005. | basse | `isExpired()` vaut `true`, mais `isExpired(null)` vaut `false` (la valeur par défaut ne s'applique pas à `null`) ; `isExpired("2077")` et `isExpired(0)` valent aussi `false`. Issue à ouvrir. | échec |

## Récapitulatif

| Indicateur | Nombre |
|---|---:|
| Nombre total de cas | 60 |
| Cas normaux (N) | 10 |
| Cas limites (L) | 28 |
| Cas d'erreur (E) | 22 |
| Priorité haute | 30 |
| Priorité moyenne | 24 |
| Priorité basse | 6 |

Les 5 cas « pièges de testeur » sont : PAN-017 (deux ajouts qui dépassent le stock ensemble), PAN-023 (`0.1 + 0.2`), PAN-024 (l'espace avant `€`), PAN-036 (code promo en minuscules avec des espaces) et PAN-043 (validation qui échoue au milieu).

## Méthode de conception

Les cas couvrent les classes d'équivalence valides et invalides et leurs frontières, d'après `techniques.md` : prix `-1 / 0 / 1`, stock `-1 / 0 / 1`, quantité `0 / 1 / stock / stock + 1`, et pourcentage `0 / 1 / 2 / 99 / 100 / 101`. Les cas d'erreur vérifient aussi l'absence d'effet de bord : un ajout ou une commande refusé ne doit laisser ni panier ni stock partiellement modifié.

## Exécution et statuts

- **réussi** : le résultat obtenu est conforme au résultat attendu.
- **échec** : le résultat obtenu est différent. Une Issue GitHub est ouverte (une Issue = un bug).
- **bloqué** : le cas ne peut pas être jugé (règle non décidée ou cas impossible à exécuter).


### Bilan d'exécution

| Indicateur | Avant corrections | Après corrections |
|---|---:|---:|
| Cas réussis | 49 | 54 |
| Cas en échec | 5 | 1 |
| Cas bloqués | 1 | 1 |
| Issues ouvertes | 6 (5 bugs + 1 question) | 1 (Q) |

Après corrections (les 55 premiers cas rejoués le 5 décembre 2026) : 54 réussis, 0 échec, 1 bloqué (PAN-052, la règle n'est pas décidée). Les 5 cas de la session exploratoire (groupe I, PAN-056 à PAN-060) ont tous échoué : en tout **60 cas** exécutés, 54 réussis, 5 échoués, 1 bloqué.

### Issues liées

| Issue | Cas | Titre | Gravité |
|---|---|---|---|
| #20 | PAN-049 | `formatEuro` accepte n'importe quelle valeur et affiche "NaN €" | moyenne |
| #21 | PAN-048 | Une quantité gigantesque sur un produit numérique donne un total `Infinity` et un message d'erreur trompeur | moyenne |
| #22 | PAN-050 | `cart.add(null)` et `cart.add()` lancent un message technique incompréhensible | basse |
| #23 | PAN-047 | Le total du panier est arrondi en silence au-delà de 9007199254740991 centimes | basse |
| #24 | PAN-051 | `PromoCode.fromText` accepte des lettres d'autres alphabets (`ſoldes20`, `bıenvenue10`) | basse |
| #25 | PAN-052 | Question : un `PromoCode` fabriqué à la main (`PIRATE`, 100 %) est accepté par le panier | à décider |
| à ouvrir | PAN-057 | `checkout()` baisse les stocks deux fois si un produit échoue pendant le retrait | haute | non corrigé |
| à ouvrir | PAN-056 | Un produit factice dont le prix change après l'ajout donne un total négatif ou `NaN` | moyenne | non corrigé |
| à ouvrir | PAN-058 | Un prix `-0` s'affiche « -0,00 € » | basse | non corrigé |
| à ouvrir | PAN-059 | Un nom invisible (U+200B) est accepté | basse | non corrigé |
| à ouvrir | PAN-060 | `isExpired(null)` vaut `false` pour un produit périmé | basse | non corrigé |
