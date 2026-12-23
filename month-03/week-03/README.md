# Tests automatiques de la librairie panier (Jest)

Tests Jest de ma librairie (produits, panier, codes promo, validation de commande), écrits à partir de mon plan de tests : [`tests-plan.md`](./tests-plan.md). Chaque test porte dans son titre l'identifiant du cas du plan (par exemple `PAN-043`).

## Installer et lancer les tests

### Avant de commencer

Installer Node.js (version « LTS » recommandée, sur nodejs.org), puis vérifier dans un terminal :

```bash
node -v
npm -v
```

Les deux commandes doivent afficher un numéro de version.

### Installation

```bash
npm install
```

`npm install` lit `package.json` et installe Jest (et ses dépendances) dans le dossier `node_modules/`. Ce dossier est dans `.gitignore` : il n'est jamais envoyé sur GitHub.

### Lancer les tests

| Commande | Ce qu'elle fait |
|---|---|
| `npm test` | lance tous les tests de `month-03/week-03` |
| `npm run test:watch` | relance les tests à chaque sauvegarde d'un fichier |
| `npm run test:coverage` | lance les tests et mesure les lignes exécutées ; le rapport en couleurs est dans `coverage/lcov-report/index.html` |
| `npm test -- -t "PAN-043"` | lance un seul cas du plan (tous les tests dont le titre contient `PAN-043`) |
| `npm test -- checkout` | lance un seul fichier (celui dont le nom contient `checkout`) |

Jest ne lance que les fichiers dont le nom contient `.test` (par exemple `cart.test.js`).


### Lire un résultat

- `PASS` : tous les tests du fichier réussissent.
- `FAIL` : au moins un test échoue. Jest affiche le titre du test, la valeur attendue (`Expected`), la valeur reçue (`Received`) et la ligne du `expect` en cause.
- `skipped` : test volontairement ignoré (`test.skip`), pour un bug connu qui n'est pas corrigé.

### Pourquoi cette configuration dans `package.json` ?

Mon code utilise `import` / `export` (modules ES), alors que Jest est prévu à l'origine pour l'ancienne syntaxe `require`. J'ai donc réglé :

- `"type": "module"` : dit à Node que les fichiers `.js` du projet sont des modules ES.
- `node --experimental-vm-modules node_modules/jest/bin/jest.js` : lance Jest avec le support des modules ES natifs (c'est lui qui affiche l'avertissement jaune). Je n'utilise pas Babel, contrairement à l'exemple du cours.
- `testPathIgnorePatterns` : ignore mes anciens tests (`month-03/week-01` et `mois-02`), écrits avec mon ancien lanceur ou pour Vitest, que Jest ne sait pas exécuter.

### Le format d'un test

`it` et `test` sont équivalents. Voici le test de base, avec la méthode en trois temps :

```javascript
import { Product } from '../week-01/product.js';

test("PAN-001 : create a valid product", () => {
  const product = new Product("Keyboard", 2990, 5); // Préparer

  const name = product.name;                        // Agir

  expect(name).toBe("Keyboard");                    // Vérifier
});
```

Les outils de Jest que j'utilise : `expect(...)` avec un « matcher » (`toBe`, `toEqual`, `toThrow`, `toBeCloseTo`, `toContain`, `toBeInstanceOf`), `beforeEach` (un panier neuf avant chaque test), `test.each` (le même test sur une liste de valeurs) et `test.skip` . La liste complète des matchers est sur https://jestjs.io/docs/expect.

## Les fichiers de tests

| Fichier | Ce qu'il teste |
|---|---|
| `product.test.js` | `Product` : création, prix, stock, nom, `isAvailable()`, `fromObject()` |
| `promo.test.js` | `PromoCode` : pourcentages, `fromText()`, arrondi, lettres exotiques |
| `cart.test.js` | `Cart` : ajout, retrait, total, copie de `lines`, codes promo dans le panier |
| `special-products.test.js` | `PerishableProduct` (dates fixes) et `DigitalProduct` |
| `checkout.test.js` | `Cart.checkout()` : cas normaux et cas où la validation échoue (rien ne doit changer) |

Chaque test suit la méthode en trois temps : Préparer, Agir, Vérifier. Chaque fichier crée un panier neuf avant chaque test (`beforeEach`), donc les tests sont indépendants.

## Couverture

Résultat de `npm run test:coverage` :

```
----------------------|---------|----------|---------|---------|-------------------
File                  | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
----------------------|---------|----------|---------|---------|-------------------
All files             |   99.11 |    98.83 |     100 |   99.07 |
 cart.js              |     100 |      100 |     100 |     100 |
 digital-product.js   |     100 |      100 |     100 |     100 |
 money.js             |      75 |       50 |     100 |      75 | 18
 perishable-product.js|     100 |      100 |     100 |     100 |
 product.js           |     100 |      100 |     100 |     100 |
 promo.js             |     100 |      100 |     100 |     100 |
 validation.js        |     100 |      100 |     100 |     100 |
----------------------|---------|----------|---------|---------|-------------------
Tests: 3 skipped, 200 passed, 203 total
```

![Rapport de couverture (coverage/lcov-report/index.html)](./coverage-report.png)

**Objectif : au moins 80 % sur les fichiers principaux.** Les six fichiers principaux (`cart.js`, `product.js`, `promo.js`, `perishable-product.js`, `digital-product.js`, `validation.js`) sont à 100 %.

### Les lignes non couvertes, et ma décision

| Fichier | Ligne | Décision |
|---|---|---|
| `cart.js` | 70 (refus d'une quantité au-delà du maximum sûr dans `add()`) | **J'ai écrit un test** (`cart.test.js`, `NOT-IN-PLAN`) : c'est une vraie règle de la librairie, et aucun cas du plan n'y arrivait. La ligne est maintenant couverte. |
| `money.js` | 18 (refus d'un montant qui n'est pas un entier de centimes dans `formatEuro`) | **Pas de test dans ce livrable.** `money.js` est un petit utilitaire d'affichage ; la règle est vérifiée à la main (PAN-049 dans le plan). Il serait facile d'ajouter un `money.test.js` plus tard. |

### Couverture et bugs : la différence 

Une couverture de 100 % veut dire que chaque ligne du code a été exécutée au moins une fois par un test. Elle ne dit pas que le test vérifie le bon résultat : une ligne peut être exécutée sans qu'aucun `expect` ne contrôle ce qu'elle produit. C'est pourquoi j'ai aussi cassé le code volontairement (voir ci-dessous) : un test qui ne peut pas échouer ne protège de rien, même avec 100 % de couverture.

## Test des tests

Je casse volontairement le code pour vérifier que mes tests passent au rouge. Après chaque essai, j'ai remis le code d'origine et les tests sont repassés au vert.

| Modification | Test qui doit échouer | Fichier | Résultat |
|---|---|---|---|
| `now > this.#expirationDate` devient `>=` | PAN-027, l'instant exact `2030-06-01T00:00:00.000Z` | `perishable-product.js` | **Détecté.** Seule la ligne de l'instant exact est rouge (attendu `false`, reçu `true`). Les trois autres lignes restent vertes. |
| supprimer la boucle de vérification au début de `checkout()` | PAN-043 | `cart.js` | **Détecté.** `keyboard.stock` vaut 3 au lieu de 5 : le clavier avait déjà été débité quand la souris a fait échouer la commande. Au premier essai, le test s'arrêtait sur le message d'erreur sans regarder les stocks : j'ai remplacé `toThrow('...')` par `toThrow()` pour que le test arrive jusqu'aux vérifications des stocks. |
| `line ? line.quantity : 0` devient `0` dans `add()` | PAN-017, le deuxième ajout 3 + 3 | `cart.js` | **Détecté.** Les 3 tests PAN-017 échouent : le 3 + 3 n'est pas refusé, le 3 + 2 donne 2 au lieu de 5, et le « un de plus » n'est pas refusé. |

## Un vrai bug trouvé par les tests

Le test PAN-057 a montré que `add()` acceptait un objet sans `removeFromStock()` : au `checkout()`, le stock des vrais produits baissait, puis la commande plantait au milieu. J'ai ouvert l'Issue #27 et corrigé `add()` pour refuser ce produit (commit « Fixes #27 »). Le test était rouge avant la correction et vert après.

## Automatique ou manuel : le bilan

Dans mon plan, 52 cas sont automatisés, 6 sont mixtes et 2 restent manuels (colonne « Automatisé » de `tests-plan.md`).

**Ce que les tests automatiques font mieux :**
- Ils se rejouent en quelques secondes, à chaque modification : `npm test` lance plus de 200 tests en environ deux secondes, sans fatigue ni oubli.
- Ils protègent contre les régressions : PAN-057 est corrigé, et le test le garde corrigé.
- Ils vérifient des limites très précises : PAN-027 distingue l'instant exact de 1 ms plus tard.
- Ils testent beaucoup de valeurs d'un coup (`test.each`) et des situations difficiles à reproduire à la main, comme le produit qui expire entre l'ajout et la commande (PAN-053, avec une horloge simulée).

**Ce que les tests manuels font mieux :**
- Ils jugent l'affichage dans la page : Jest tourne dans Node, sans navigateur. En lisant `demo.js`, j'ai vu qu'il manque une espace entre `€` et `(` dans le texte du total, ce qu'aucun test automatique ne regarde.
- Ils trouvent des bugs auxquels on n'avait pas pensé : la session exploratoire a trouvé les 5 cas PAN-056 à PAN-060, alors qu'un test automatique ne vérifie que ce qu'on a décidé de vérifier.
- Ils servent quand la règle n'est pas décidée (PAN-052) : il n'y a encore rien à automatiser.
- Ils coûtent moins cher pour un contrôle unique, comme regarder la page sur un écran étroit.

En résumé : les tests automatiques gardent ce que je sais déjà, et les tests manuels m'aident à découvrir ce que je ne sais pas encore.

## Questions posées à Claude.ai
 
J'ai utilisé Claude.ai pour comprendre du code et du vocabulaire.
 
### Question 1 : un import dans mon test
 
J'ai demandé : « Pourquoi `import { jest } from "@jest/globals"` ? »
 
Ce que j'ai retenu : cet import sert à un seul test, PAN-053 (un yaourt qui expire entre l'ajout et la commande). L'objet `jest` donne des fausses horloges : `jest.useFakeTimers()` remplace l'horloge, `jest.setSystemTime(date)` fixe la date, et `jest.useRealTimers()` (dans `afterEach`) remet la vraie horloge. Le test saute de 0 ms à 450 ms sans attendre et sans dépendre de la date du jour. Avec Jest en mode ESM, `test`, `expect` et `beforeEach` sont globaux, mais pas `jest`, d'où l'import.
 
### Question 2 : un mot du vocabulaire
 
En lisant la configuration , j'ai demandé : « Que signifie le terme "modules ES" ? »
 
Ce que j'ai retenu : les modules ES (ES vient d'*ECMAScript*, la norme de JavaScript) sont la façon moderne de découper un programme en plusieurs fichiers : un fichier partage du code avec `export`, et un autre le récupère avec `import`. L'ancienne syntaxe de Node.js s'appelle CommonJS (`require` et `module.exports`) ; c'est celle de l'exemple de la documentation de Jest.
Pourquoi c'est important pour mes tests : Jest a été conçu à l'origine pour CommonJS, alors que mon code utilise `import` / `export`. D'où `"type": "module"` dans `package.json` (les fichiers `.js` sont des modules ES) et l'option `--experimental-vm-modules` (Jest lance les modules ES, ce qui affiche l'avertissement jaune). C'est aussi pour cela que `jest` doit être importé dans `checkout.test.js`, et que `demo.html` utilise `<script type="module">` avec un serveur local comme Live Server.
 
### Question 3 : les 9 suites en erreur de `npm test`
 
Mon premier `npm test` affichait 9 suites en erreur, alors que mes nouveaux tests passaient. J'ai demandé comment régler ça.
 
Ce que j'ai retenu : ces erreurs ne venaient pas de mon travail, mais de mes anciens fichiers, que Jest essayait de lancer aussi.
- Les tests de `month-03/week-01` importent `test` depuis mon ancien lanceur `./tests.js`, pas depuis Jest. Jest n'y trouve donc aucun test et affiche « Your test suite must contain at least one test ».
- `mois-02/week-04/api.test.js` est écrit pour Vitest : Jest affiche « Cannot find module 'vitest' ».
 
La solution est dans `package.json` : `testPathIgnorePatterns` ignore ces deux dossiers. J'ai aussi corrigé le motif de `collectCoverageFrom` (`*/.js` ne correspondait à aucun fichier, il fallait `*.js`). Résultat : `npm test` ne lance plus que les 5 suites de `month-03/week-03`, toutes vertes.
 
### Question 4 : le correctif sur `main`, les tests sur `auto-tests`
 
Mon correctif de `cart.js` était commité directement sur `main` (pour fermer l'Issue #27), alors que `package.json` et mes tests étaient sur la branche `auto-tests`. Sur `auto-tests`, le test PAN-057 restait donc rouge, et ma PR attendait une revue : je ne pouvais pas la fusionner. J'ai demandé quelle autre solution existait.
 
Ce que j'ai retenu : il ne faut pas fusionner la PR, mais faire le sens inverse, c'est-à-dire mettre `auto-tests` à jour avec `main` :
 
```bash
git switch auto-tests
git merge main
npm test
git push origin auto-tests
```
 
Le correctif arrive alors dans ma branche, `main` ne change pas, et la PR reste ouverte (elle se met à jour toute seule au push). Je n'ai pas utilisé `git rebase`, car il oblige à pousser avec `--force` et peut faire perdre des commentaires de revue.
 
Ce que j'ai aussi appris :
- Un `git merge` interrompu reste en attente (`MERGE_HEAD exists`) tant qu'on ne le conclut pas avec `git commit --no-edit`.
- `git restore` et `git checkout -- fichier` effacent les modifications non commitées : il faut commiter d'abord.
- Le dossier `coverage/` est généré : il va dans `.gitignore`.
- L'Issue #27 se ferme quand le commit « Fixes #27 » arrive dans `main`, pas au simple push sur une autre branche.
 
## Bonus 

### Pourquoi un test.only oublié dans un commit est dangereux

Un test.only oublié désactive en silence tous les autres tests du fichier tout en laissant le résultat vert (PASS), donc un vrai bug peut passer la revue sans que personne ne le voie.

**Le lien avec mon projet**

Mon dépôt utilise déjà test.skip pour les bugs connus, par exemple PAN-056 et PAN-058 : c'est volontaire , le nombre de tests ignorés reste visible dans le résumé. .only est le contraire : il ne se garde que pendant le débogage.