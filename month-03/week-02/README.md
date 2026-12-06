# Tests et assurance qualité de la librairie boutique

Ce dossier rassemble le travail de test réalisé sur la **librairie boutique développée en semaine 01**. Il documente la stratégie de test, les cas vérifiés, les résultats obtenus et les anomalies découvertes.

> **Périmètre de l’archive :** cette archive contient les documents de test (`.md`). Elle ne contient pas le code source de la librairie ni les pages HTML utilisées pendant les vérifications.

## Objectifs

- Vérifier les règles métier des produits, du panier et des codes promotionnels.
- Couvrir les cas normaux, les valeurs limites et les entrées invalides.
- Utiliser les classes d’équivalence et l’analyse des valeurs limites pour choisir les données de test.
- Détecter les régressions à l’aide de tests automatisés.
- Compléter les tests automatisés par une session exploratoire.
- Consigner les anomalies, leur gravité et leur état de correction.

## Contenu du dossier

| Fichier | Description |
|---|---|
| [`tests-plan.md`](tests-plan.md) | Plan détaillé des cas de test : prérequis, étapes, données, résultats attendus et obtenus, priorité et statut. |
| [`techniques.md`](techniques.md) | Présentation des classes d’équivalence et des valeurs limites, avec leur application aux quantités, prix, stocks et pourcentages. |
| [`exploratory.md`](exploratory.md) | Notes de la session de test exploratoire : démarche, manipulations, observations et cinq nouvelles trouvailles. |
| [`test-report.md`](test-report.md) | Synthèse de la campagne : périmètre, résultats chiffrés, anomalies et risques restants. |
| [`vocabulary.md`](vocabulary.md) | Définitions illustrées des notions utilisées : cas de test, anomalie, tests unitaires, d’intégration, end-to-end, régression, boîte noire et boîte blanche, etc. |

## Périmètre fonctionnel testé

La campagne porte sur les éléments suivants de la librairie :

- **Product** : création et validation du nom, du prix en centimes et du stock.
- **Cart** : ajout et retrait de produits, calcul du nombre d’articles et du total, consultation des lignes et validation de commande avec `checkout()`.
- **PerishableProduct** : héritage de `Product`, date de péremption et disponibilité.
- **DigitalProduct** : héritage de `Product`, taille en Mo et stock illimité.
- **PromoCode** : création d’un code, lecture depuis un texte et calcul d’une remise.
- **formatEuro** : formatage des montants en euros.

## Méthode de test

Les cas sont répartis en trois catégories :

- **N — Normal** : vérifier le fonctionnement attendu avec des données valides.
- **L — Limite** : vérifier les frontières des règles métier.
- **E — Erreur** : vérifier le rejet des données invalides et l’absence d’effets de bord indésirables.

Deux techniques de conception sont utilisées :

1. **Classes d’équivalence** : regrouper les entrées qui doivent être traitées de la même manière, qu’elles soient valides ou invalides.
2. **Valeurs limites** : tester les valeurs juste avant, sur et juste après une frontière.

Les vérifications combinent des tests automatisés, l’exécution des cas du plan dans la console du navigateur via `demo.html` et une session de test exploratoire. Les documents distinguent les résultats attendus des résultats réellement observés.

## Résultats de la campagne

État documenté au **5 décembre 2026**, sur le code de `week-01` après les corrections des Issues #20 à #24 :

| Vérification | Résultat |
|---|---:|
| Tests automatisés | 127 / 127 réussis |
| Cas du plan exécutés | 60 |
| Cas réussis | 54 |
| Cas échoués | 5 |
| Cas bloqués | 1 |
| Durée prévue de la session exploratoire | 30 minutes |

Les 55 premiers cas ont été rejoués après les corrections : 54 réussis, aucun échec et un cas bloqué parce qu’une règle métier restait à décider. Les cinq cas ajoutés à la suite de l’exploration ont révélé cinq nouvelles anomalies.

## Anomalies et risques

Les Issues **#20 à #24** sont indiquées comme corrigées dans le rapport. L’Issue **#25** reste une question de règle métier : faut-il accepter un code promotionnel construit manuellement, tel que `PIRATE` à 100 % ?

La session exploratoire a également identifié cinq points non corrigés dans le rapport :

| Référence | Problème observé | Gravité |
|---|---|---|
| PAN-057 | `checkout()` peut diminuer le stock d’un produit réel avant d’échouer sur un autre produit, puis diminuer à nouveau ce stock lors d’une nouvelle tentative. | Haute |
| PAN-056 | Le prix d’un objet factice accepté par le panier peut être modifié après son ajout, ce qui peut produire un total négatif ou `NaN`. | Moyenne |
| PAN-058 | Un prix égal à `-0` est accepté et s’affiche comme `-0,00 €`. | Basse |
| PAN-059 | Un nom composé d’un caractère invisible (U+200B) est accepté. | Basse |
| PAN-060 | `isExpired(null)` renvoie `false` pour un produit pourtant périmé. | Basse |

**Conclusion du rapport :** la librairie n’est pas considérée comme prête pour la production en l’état. Les priorités sont de corriger PAN-057 et PAN-056, de décider la règle liée à l’Issue #25, d’ajouter les tests correspondants puis de refaire une session exploratoire.

## Comment utiliser ces documents

1. Lire [`tests-plan.md`](tests-plan.md) pour comprendre les règles vérifiées et les cas détaillés.
2. Consulter [`techniques.md`](techniques.md) pour comprendre comment les données de test ont été choisies.
3. Lire [`exploratory.md`](exploratory.md) pour suivre les investigations qui ont permis de découvrir d’autres anomalies.
4. Consulter [`test-report.md`](test-report.md) pour obtenir le bilan et les risques restants.
5. Utiliser [`vocabulary.md`](vocabulary.md) comme référence pour les notions de test.

Les noms `demo.html` et `tests.html` désignent les supports utilisés dans le projet de la semaine 01 ; ils ne sont pas inclus dans cette archive documentaire.

## Sources et références

Les documents de travail citent notamment :

- [The Practical Test Pyramid — Martin Fowler](https://martinfowler.com/articles/practical-test-pyramid.html)
- [The Test Pyramid — Ministry of Testing](https://www.ministryoftesting.com/glossary/the-test-pyramid)
- [ISTQB Glossary — Regression Testing](https://glossary.istqb.org/en_US/term/regression-testing?term=regression%20testing&exact_matches_first=true)
- [Partitionnement en classes d’équivalence et analyse des valeurs limites](https://www.guru99.com/fr/equivalence-partitioning-boundary-value-analysis.html)
