# Session de test exploratoire

**Charte :** explorer la librairie depuis la console de `demo.html` avec un objectif précis : *essayer de faire un total négatif ou incohérent*.
**Date :** 5 décembre 2026 · **Durée prévue :** 30 minutes · **Outil :** console du navigateur (F12), Live Server
**Version testée :** le code après les corrections des Issues #20 à #24.

## Notes en direct

**1. Prix étranges via le constructeur.** J'essaie `-1`, `0.1`, `"100"` : tout est refusé (déjà couvert par le plan). Idée : le zéro négatif.
`new Product("Free", -0, 1)` est **accepté**. `String(p)` donne `"Free : -0,00 €"`. Le total du panier reste `0` (`0 + -0` vaut `0`). → trouvaille T1.

**2. Un total négatif avec de vrais produits ?** Prix négatif, quantité négative, remise supérieure à 100 % : tout est refusé. Avec les classes de la librairie, je n'y arrive pas. Idée : le panier accepte n'importe quel objet qui *ressemble* à un produit (règle « pas de `instanceof` »).

**3. Un produit factice.** `const fake = { name: "Fake", price: 100, isAvailable: () => true, removeFromStock() {} }` puis `cart.add(fake, 2)` : accepté, `total` vaut `200`.
Je change le prix après l'ajout : `fake.price = -500` → `cart.total` vaut **`-1000`** et `formatEuro` affiche `"-10,00 €"`. Avec un code promo, `totalToPay` lance « total must be a whole number of cents >= 0 », un message sans rapport avec mon action. Avec `fake.price = NaN`, `total` vaut `NaN` et `checkout()` renvoie `NaN`. → trouvaille T2 (un total négatif, l'objectif de la session).

**4. Un échec au milieu de `checkout()`.** Un produit réel (stock 5, quantité 2) et un factice **sans** `removeFromStock`. `checkout()` lance « product.removeFromStock is not a function », mais le stock du produit réel est déjà à `3` et le panier n'est pas vidé. Je relance `checkout()` : le stock passe à `1`. **Le stock est baissé deux fois.** → trouvaille T3, la plus grave : la promesse « tout ou rien » n'est tenue que si chaque produit se comporte bien.

**5. Noms bizarres.** `"\u200B"` (espace de largeur nulle) est **accepté** : le produit s'affiche sans nom. `"\u3000"` et `"\uFEFF"` sont refusés, `"\u200E"` est accepté. → trouvaille T4. Un nom en HTML (`<img src=x onerror=alert(1)>`) reste du texte : `demo.js` utilise `textContent`, donc pas de problème.

**6. Dates.** Un produit périmé depuis 2005 : `isExpired()` vaut `true`, mais `isExpired(null)`, `isExpired("2077")` et `isExpired(0)` valent `false`. La valeur par défaut ne s'applique pas à `null`. → trouvaille T5.

**7. Gros totaux et remises.** Je compare `apply(total)` avec un calcul exact (BigInt) sur 4000 totaux proches de 9 000 000 000 000 000 : aucun écart. Rien trouvé.

**8. Petites sommes.** 1 centime à 50 % reste 1 centime ; 5 centimes à 10 % restent 5 ; 3 centimes à 50 % deviennent 2. C'est `Math.round` : une remise peut valoir 0 centime. Pas un bug, mais à savoir.

**9. Stock modifié de l'extérieur.** `cart.lines[0].product.removeFromStock(5)` baisse le vrai stock, car la copie de `lines` partage les produits. `checkout()` refuse ensuite proprement (« "P" is no longer available »). Comportement correct, mais ça montre que le panier partage les vrais produits.

## Trouvailles

| # | Trouvaille | Cas du plan | Gravité | Bug ? |
|---|---|---|---|---|
| T3 | `checkout()` baisse le stock deux fois si un produit échoue pendant le retrait | PAN-057 | haute | oui |
| T2 | Un produit factice dont le prix change donne un total négatif ou `NaN` | PAN-056 | moyenne | oui |
| T1 | Un prix `-0` s'affiche « -0,00 € » | PAN-058 | basse | oui |
| T4 | Un nom invisible (U+200B) est accepté | PAN-059 | basse | oui |
| T5 | `isExpired(null)` vaut `false` pour un produit périmé | PAN-060 | basse | oui |


## Ce que j'ai appris

Les bugs de la veille venaient de valeurs extrêmes ; ceux d'aujourd'hui viennent de la **confiance** : le panier croit les objets qu'on lui donne, au moment de l'ajout et plus après. Une bonne question pour explorer : « qu'est-ce que le code suppose sans le vérifier ? ».
