# Semaine 4 : la bibliothèque de panier en TypeScript

## Prérequis

Node.js **22.18 ou plus récent** sur la branche 22, ou **24 et plus** : les tests exécutent directement les fichiers `.ts`.

## Commandes

À lancer depuis la racine `formation-web` :

```bash
npm install      # installe les dépendances
npm run types    # vérifie les types sans exécuter le code
npm test         # exécute les tests Jest
```

## Erreurs signalées par TypeScript

**1. `TS2304: Cannot find name 'CartLine'`** (`cart.ts`)
Le code utilisait un type `CartLine` qui n'était défini nulle part. Correction : ajout de `export type CartLine = { product: Product; quantity: number }`, utilisé par `#lines` et le getter `lines`.

**2. `TS2345: Argument of type 'string | { percent: number; apply: () => 0; } | undefined' is not assignable to parameter of type 'PromoCode'`** (`cart.test.ts`)
Le test envoie exprès de mauvaises valeurs à `applyCode()`. Correction : `// @ts-expect-error` juste avant l'appel ; la vérification à l'exécution reste testée.

**3. `TS2741: Property 'stock' is missing in type '{ name: string; price: number; }'`** (`product.test.ts`)
`fromObject()` exige maintenant `stock` dans son type, alors qu'un test l'omet pour vérifier la valeur par défaut. Correction : `// @ts-expect-error` avant l'appel.

**4. `TS2345: Argument of type 'string' is not assignable to parameter of type 'number'`** (`promo.test.ts`)
Un texte était passé à la place du pourcentage. Correction : utiliser un nombre.

## Jest ne vérifie pas les types

`npm test` passe malgré une erreur de type parce que les annotations sont simplement retirées avant l'exécution, sans aucune vérification : seul `npm run types`, qui analyse le code sans l'exécuter, détecte l'incohérence.

## Pourquoi garder les `throw new Error(...)` ?

Les types n'existent pas quand le code tourne. Dans une vraie application, les données viennent de l'extérieur (formulaire, API, `localStorage`, fichier) : seules les vérifications dans le code peuvent les refuser. De plus, `-1`, `1.5` et `NaN` sont tous des `number`.

## L'erreur dans un `catch`

En mode strict, `e` est de type `unknown` : on vérifie `e instanceof Error` avant de lire `e.message` (exemple à la fin de `product.test.ts`).

## La démo

`demo.html` et `demo.js` restent en JavaScript dans la semaine 1 : un navigateur ne lit pas le TypeScript tel quel.

## Bilan

**Ce que TypeScript m'a apporté :** il a trouvé un type jamais défini (`CartLine`) et il montre, avant l'exécution, les appels avec de mauvaises valeurs. Les signatures disent aussi ce que chaque fonction attend.

**Ce qui m'a gêné :** la configuration au début (`tsconfig.json`, Jest, motifs `**/*.ts`), et les `// @ts-expect-error` nécessaires dans les tests d'erreurs.

**Le moment marquant :** voir `npm run types` signaler une erreur alors que `npm test` passait : les deux commandes ne vérifient pas la même chose.

## Une question posée à Claude

**Ma question :** Quelle est la différence entre `unknown` et `any` en TypeScript ?

**Ce que j'ai compris :** `any` désactive la vérification de TypeScript, donc une erreur peut n'apparaître qu'à l'exécution, alors que `unknown` m'oblige à vérifier le type de la valeur avant de l'utiliser.