`npm test` passe malgré l'erreur parce que les annotations de type sont simplement retirées avant l'exécution, sans aucune vérification : le JavaScript restant accepte un texte à la place d'un nombre, et seul `npm run types`, qui analyse le code sans l'exécuter, détecte l'incohérence.

## Pourquoi garder les `throw new Error(...)` malgré les types ?

Les types n'existent que pendant l'écriture et la vérification du code : ils sont effacés avant l'exécution. Or, dans une vraie application, les données viennent de l'extérieur (formulaire, API, `localStorage`, fichier) et TypeScript ne peut pas les contrôler ; seules les vérifications dans le code les refusent quand il tourne. Les types ne savent pas non plus exprimer ici des règles comme « entier positif » : `-1`, `1.5` et `NaN` sont tous des `number`.
