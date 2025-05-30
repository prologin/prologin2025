---
sidebar_position: 1
---

# Foire aux questions

Avant de poser une question, voici **quelques conseils** :

1. Lire le sujet
2. Relire le sujet
3. Lire votre code
4. Relire votre code
5. Contacter un orga

## Bugs et questions techniques

Les questions, rapports de bug et problèmes techniques peuvent être
posés aux organisateurs principalement via l\'ouverture d\'un ticket.

:::info[Lien]

[https://tracker.prologin.eu](https://tracker.prologin.eu)

:::

## Erreurs fréquentes

La section suivante liste les différentes erreurs fréquentes qui peuvent être
rencontrées pendant la Finale :

- Ne pas appeler les fonctions de l\'API avant l\'appel à la fonction
  `partie_init`.
- **Ne pas modifier** les fichiers générés (`api.*`, `interface.*`, \...)
  - Attention, cela ne fera pas d\'erreurs en local mais cela ne marchera pas
    sur le serveur (donc pour les tournois).
- Si vous faites des fichiers annexes, n\'oubliez pas de les mettre en
  plus dans le `Makefile` après `champion.*` dans `CHAMPIONS_FILES`.
- Effectuer plus de 4096 actions en un tour résulte en un *timeout*.

### Plantage avec stechec

1. Lire le message d'erreur de stechec.
2. Vérifier que les chemins de vos sources sont les bons dans le
   `Makefile` et surtout `config.yml`.
3. **Tout appel à une fonction de l'API avant `partie_init` fera une
   segfault.** Par exemple en C/C++, faire `int moi = moi();` en
   variable globale entraînera un segfault.
4. En **Python**, votre `Champion.py` doit être dans le dossier dans
   lequel vous lancez stechec.

### Plantage avec le serveur de finale (et/ou votre champion fait n'importe quoi sur le serveur)

1. Vérifier, quand vous faîtes `make tar`, que vos fichiers sont bien
   inclus dans le *bidule.tar*.
2. Ne modifier pas les fichiers de l'API (`api.*`, `prologin.hh`,
   `prologin.h`, `interface.*`).
3. Vérifier qu'il n'y a pas d'ouverture de fichiers dans votre code.
4. Vérifiez que dans votre `Makefile`, vos fichiers à vous sont bien inclus au
   bon endroit.

:::info

N'hésitez pas à appeler un.e organisateur.rice pour vous aider sur ce genre
d'erreurs !

:::

## Créer ses propres cartes

Il est possible de créer vos propres cartes en utilisant l\'éditeur de map
qui vous est fourni. Celui-ci est accessible en lançant `prologin2025-front`
et en cliquant sur \"Éditeur de cartes\".
