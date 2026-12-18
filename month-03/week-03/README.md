## Test des tests

Je casse volontairement le code pour vérifier que mes tests passent au rouge.
Un test qui ne peut pas échouer ne protège de rien.

| Modification | Test qui doit échouer | Fichier | Résultat |
|---|---|---|---|
| `now > this.#expirationDate` devient `>=` | PAN-027, l'instant exact `2030-06-01T00:00:00.000Z` | `perishable-product.js` | Rouge : seule la ligne de l'instant exact échoue (attendu `false`, reçu `true`). Les 3 autres restent vertes. |
| supprimer la boucle de vérification au début de `checkout()` | PAN-043 | `cart.js` | Rouge : `keyboard.stock` vaut 3 au lieu de 5 (le clavier avait déjà été débité quand la souris a fait échouer la commande). Au premier essai, le test s'arrêtait sur le message d'erreur : je l'ai remplacé par `toThrow()` sans message. |
| `line ? line.quantity : 0` devient `0` dans `add()` | PAN-017, le deuxième ajout 3 + 3 | `cart.js` | Rouge : les 3 tests PAN-017 échouent. |

Après chaque essai, j'ai remis le code d'origine et les tests sont repassés au vert.

## Bug trouvé par les tests

Le test PAN-057 a révélé que `add()` acceptait un objet sans `removeFromStock()` :
au `checkout()`, le stock des vrais produits baissait puis la commande plantait.
Issue #27, corrigée en refusant ce produit dans `add()`.

## Pourquoi `import { jest } from "@jest/globals"` ?

`checkout.test.js` importe `jest` pour un seul test : PAN-053, un yaourt qui expire
entre `cart.add()` et `cart.checkout()`.

- `jest.useFakeTimers()` remplace la vraie horloge par une fausse.
- `jest.setSystemTime(date)` fixe la date « actuelle » : le test saute de 0 ms à 450 ms
  instantanément, sans attendre et sans dépendre de la date du jour.
- `jest.useRealTimers()` (dans `afterEach`) remet l'horloge normale pour les autres tests.

Avec Jest en mode ESM, `test`, `expect` et `beforeEach` sont des globales, mais pas `jest` :
il faut donc l'importer.