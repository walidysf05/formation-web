# Vocabulaire du test

## Cas de test

**L'idée :** une situation précise qu'on veut vérifier : une préparation, une action, et ce qu'on attend. Un cas de test répond à la question « que doit-il se passer dans ce cas-là ? ».

**Exemple dans mon panier :** 

```js
test("add() accepts exactly the available stock", () => {
  const cart = new Cart();
  cart.add(makeKeyboard(2), 2);
  assertEqual(cart.itemCount, 2);
});
```

- **préparation :** un clavier avec un stock de 2 ;
- **action :** l'ajouter au panier, en quantité 2 ;
- **attendu :** itemCount vaut 2.

## Jeu de données

**L'idée :** les valeurs qu'on donne en entrée pour réaliser le cas de test. Choisir de bonnes : des valeurs normales, des valeurs aux limites, et des valeurs invalides.

**Exemple dans mon panier :** 

```js
test("add() rejects 0, negative, decimal or non-number quantities", () => {
  const cart = new Cart();
  const keyboard = makeKeyboard();
  assertThrows(() => cart.add(keyboard, 0));
  assertThrows(() => cart.add(keyboard, -1));
  assertThrows(() => cart.add(keyboard, 1.5));
  assertThrows(() => cart.add(keyboard, "2"));
  assertEqual(cart.itemCount, 0);
});
```
- **le jeu de données est :** 0, -1, 1.5 et "2".

## Résultat attendu / résultat obtenu

**L'idée :** le résultat attendu est ce que le programme devrait donner (décidé avant le test, d'après la règle). Le résultat obtenu est ce qu'il donne vraiment. Un test réussit si les deux sont identiques.

**Exemple dans mon panier :** 

```js
export function assertEqual(actual, expected) {
  if (actual !== expected) {
    throw new Error(`expected ${expected}, got ${actual}`);
  }
}
```
- `expected` est le **résultat attendu** et `actual` le **résultat obtenu**. Quand ils diffèrent, vous voyez les deux dans le message : `expected 5, got 3 `(la version de checkout() que j'ai testée).

## Anomalie (bug) 

**L'idée :** un écart entre le résultat attendu et le résultat obtenu. On dit aussi défaut ou bug. C'est ce qu'un test, en échouant, nous signale.

**Exemple dans mon panier :** 

- `isAvailable(-1)` renvoyait true alors qu'on attendait une erreur. Mon test a échoué avec « expected an error, but none was thrown » : c'est l'anomalie, décrite par son écart.

## Test unitaire

**L'idée :** il vérifie une petite partie du code, seule : une fonction, une méthode ou une classe. Il est rapide, et il est écrit pour presque chaque classe. 

**Exemple dans mon panier :**

```js
 test("apply() takes the percentage off the total", () => {
  assertEqual(new PromoCode("A", 10).apply(2990), 2691);
  assertEqual(new PromoCode("A", 20).apply(2990), 2392);
});
```
 - Un seul objet, une seule méthode, aucune dépendance. Tous les tests de promo.test.js et perishable-product.test.js sont de ce type.

**Un détail :** mes tests de cart.test.js utilisent de vrais Product plutôt que des faux. L'article appelle cela des tests unitaires « sociables » (la classe parle à ses vraies voisines)

## Test d'intégration

**L'idée :** il vérifie que le code fonctionne bien avec ce qui est en dehors de lui : une base de données...

**Exemple dans mon panier :**

- il n'y a pas de test d'intégration au sens de l'article, car elle n'a ni base de données ni réseau. Mais polymorphism.test.js (le panier avec les trois types de produit) vérifie plusieurs classes qui travaillent ensemble : certaines équipes appelleraient cela un test d'intégration, d'autres un test unitaire sociable.

**Un détail :** pour la météo, tout ce qui touche fetch est une frontière avec l'extérieur. Tester que mon code parle vraiment à l'API, serait un test d'intégration.

```
| 21 (E) Réponse serveur en erreur | Simuler la réponse avec un faux `fetch` dans la console, par ex. `window.fetch = async () => new Response("", { status: 500 })` (puis 429). Pour le 400 : une réponse `{error:true,reason:"..."}` avec `status:400` | Message d'erreur lisible en rouge, jamais « undefined ». 500 / 429 : « Server error (500). Please try again later. ». 400 : toujours un message de notre part (« Invalid search. Modify the text and try again. » pour la recherche, « Invalid coordinates. Check the latitude and longitude. » pour la météo), jamais le texte brut de l'API ; ce texte n'apparaît que dans la console. | 500 et 429 simulés (météo et recherche) : « Server error (500) / (429). Please try again later. » en rouge, liste conservée. 400 : voir cas 33. Jamais « undefined ». | OK |
```

## Test de bout en bout (end-to-end)

**L'idée :** il vérifie tout le parcours, comme un utilisateur, sur l'application complète. Ce sont les tests les plus rassurants, mais aussi les plus lents et les plus fragiles

**Exemple dans mon panier :**

- Ouvrir `demo.html` et voir la liste avec `« 8 items => to pay: 60,55 € »` traverse tout : la page, demo.js, les produits, le panier, le code promo et l'affichage. On le vérifie à l'œil : c'est un test de bout en bout manuel.

## Test manuel et test automatisé

**Test manuel :** c'est une personne qui fait l'action et regarde le résultat : cliquer, taper, observer. C'est utile pour découvrir ce qu'on n'avait pas prévu, mais c'est lent, il faut le refaire à chaque changement, et on peut se tromper en répétant.

**Test automatisé :** c'est du code qui fait les vérifications tout seul, à chaque fois de la même façon, en quelques secondes. L'article de Fowler en fait le point de départ : sans automatisation, vérifier chaque modification à la main devient impossible.

**Exemples de mon panier :**

- **Manuel :** ouvrir `demo.html` et vérifier à l'œil la liste et le total. 

- **Automatisé :** `tests.html` qui lance mes tests en une seconde, et donne un vrai ou un faux pour chacun.

> [!NOTE]
> les deux ne s'opposent pas. L'article recommande de garder un peu de test manuel « exploratoire » (essayer de casser l'application avec créativité) en plus des tests automatisés.

## Régression

**Une régression** est un bug qui apparaît dans quelque chose qui marchait avant, souvent après une modification.
Et **le test de régression** consiste à relancer les anciens tests après un changement, pour vérifier que rien de l'ancien comportement n'a cassé.

**Exemple de mon panier :**

- Quand j'ai fait en sorte que `clear()` oublie aussi le code promo, les anciens tests ont été relancés pour confirmer que tout marchait encore : c'est un **test de régression**.
- le bug de `isAvailable(-1)`. Une fois corrigé, le test qui l'a révélé reste dans la suite. 

>[!NOTE]
>L'article donne une règle liée : quand un bug est trouvé, écrivez un test qui l'attrape, pour qu'il ne puisse pas revenir.

```js
test("isAvailable() still rejects an invalid quantity", () => {
  const book = new DigitalProduct("E-book", 999, 4.5);
  assertThrows(() => book.isAvailable(0));
  assertThrows(() => book.isAvailable(-1));
  assertThrows(() => book.isAvailable("2"));
});
```
## Boîte noire et boîte blanche

**Boîte noire :** on teste sans regarder le code, seulement avec ce que le programme promet : on donne une entrée, on vérifie la sortie. On pense « que doit-il faire ? ».

**Boîte blanche :** on teste en connaissant le code, pour couvrir ses chemins : chaque if, chaque boucle, chaque cas particulier. On pense « comment est-il fait ? ».

**Exemple de mon panier :**

**Boîte noire**(version simplifié)
```js
test("apply() with 100 % gives 0", () => {
  assertEqual(new PromoCode("A", 100).apply(2990), 0);
});
```
- Un code de 100 % donne 0. Seules les valeurs d'entrée et de sortie comptent.

**Boîte blanche**
```js
test("a refused checkout() changes nothing: cart, promo code and stocks", () => {
  const cart = new Cart();
  const keyboard = makeKeyboard(5);
  const mouse = makeMouse(3);
  cart.add(keyboard, 2); // this line is fine...
  cart.add(mouse, 3);    // ...this one will fail
  cart.applyCode(new PromoCode("A", 10));
  mouse.removeFromStock(1); // someone else bought one: 2 left, 3 wanted

  assertThrows(() => cart.checkout());

  assertEqual(keyboard.stock, 5); // NOT lowered, even if its line was fine
  assertEqual(mouse.stock, 2);
  assertEqual(cart.lines.length, 2);
  assertEqual(cart.itemCount, 5);
  assertEqual(cart.totalToPay, 9567); // 10 % off 10630
});
```
- Le test met la souris en second parce que nous savons que `checkout()` a deux boucles : c'est la structure du code qui a guidé ce test.

## Pourquoi y a-t-il beaucoup de tests unitaires et peu de tests de bout en bout dans la pyramide ?

- **La pyramide** a une large base d'unitaires et un sommet étroit de bout en bout.
- **Pourquoi beaucoup d'unitaires :** rapides, stables, peu coûteux, et un échec montre l'endroit exact.
- **Pourquoi peu de bout en bout :** lents, fragiles, coûteux, et leurs cas sont déjà testés plus bas.
- **Exemple de mon panier :** Les tests unitaires qui s'exécutent en un instant, et un seul « test de bout en bout » à la main, la page `demo.html`.

>[!NOTE]
> Si un test de haut niveau trouve une erreur sans qu'aucun test de bas niveau n'échoue, on écrit un test de bas niveau ; et on pousse les tests le plus bas possible, pour ne pas dupliquer.


**Sources**:
- https://martinfowler.com/articles/practical-test-pyramid.html
- https://www.ministryoftesting.com/glossary/the-test-pyramid
- https://glossary.istqb.org/en_US/search?term=&exact_matches_first=true

