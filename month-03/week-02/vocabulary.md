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


