---
sidebar_position: 1
---

# Fonctionnement de l'éditeur

## Différents modes

Cet éditeur de carte est divisé en 4 modes :

- *Édition* (mode général d'édition) ;
- *Corde* (zones dans lesquelles les loutres pourront placer des cordes) ;
- *Suppression* (mode spécifique à la suppression d'éléments) ;
- *Déplacement* (mode en lecture seule permettant de se déplacer sans se
tromper).

Ces modes peuvent être sélectionnés en cliquant sur les boutons en haut de
l'écran, ou en utilisant les raccourcis clavier suivants :

- <kbd>E</kbd> pour **É**dition ;
- <kbd>C</kbd> pour **C**orde ;
- <kbd>S</kbd> pour **S**uppression ;
- <kbd>D</kbd> pour **D**éplacement.

## Différentes couleurs

Les couleurs des éléments posés peuvent être sélectionnées depuis les icônes en
haut à droite de l'écran. Ces couleurs peuvent aussi être sélectionnées à
l'aide des chiffres correspondants sur le clavier.

## Mode *"Édition"*

Ce mode permet d'effectuer *presque* toutes les manipulation d'édition de la
carte.

### Poser un iceberg (nœud du graphe)

Pour poser un nœud, rien de plus simple : faites un clic gauche lorsqu'un nœud
apparait en transparence sur la grille !

![Pose nœud](https://storage.finale.prod.prologin.eu/concours-static/static/game/img/Pose-Noeud.webp)

:::info
Un gain par défaut de 0 est directement inscrit sur le nœud.
:::

### Modifier le gain

Le gain d'un iceberg peut être modifié de 3 façons :

- en utilisant la touche <kbd>Ctrl</kbd> et la molette de la souris pour augmenter ou diminuer sa valeur ;
- en utilisant la touche <kbd>Ctrl</kbd> et en entrant un nombre (la souris doit survoler le nœud devant être modifié) ;
- en double cliquant sur un nœud et en entrant un nombre sur le clavier.

![Modification gain](https://storage.finale.prod.prologin.eu/concours-static/static/game/img/Modifie-Gain.webp)

:::note

Le gain devient complètement opaque lorsqu'il est prêt à être édité.

:::

### Modifier la couleur d'un nœud

Pour ce faire, rien de plus simple. Il suffit de :

1. sélectionner la couleur voulue ;
2. cliquer sur le nœud dont la couleur doit être modifiée.

![Modification couleur](https://storage.finale.prod.prologin.eu/concours-static/static/game/img/Couleur-Mode-Noeud.webp)

### Poser une zone de cordage (une arête)

Il est possible de poser une zone de cordage directement depuis le mode édition,
lors de la création d'un iceberg.

Pour cela, il suffit de :

1. maintenir la touche <kbd>Shift</kbd> ;
2. sélectionner un iceberg ;
3. sélectionner un nouvel iceberg.

![Pose zone de cordage](https://storage.finale.prod.prologin.eu/concours-static/static/game/img/Pose-Arete-Mode-Noeud.webp)

:::warning
Le jeu se basant sur un graphe simple planaire, il est impossible pour une zone
de cordage (arête) de croiser un iceberg ou une autre zone de cordage.

Ces cas sont signalés par un contour rouge autour des éléments entrant en
collision avec les éléments voulant être placés, et la création de ces derniers
n'est pas finalisée.

![Erreur arête](https://storage.finale.prod.prologin.eu/concours-static/static/game/img/Erreur-Pose-Arete-Mode-Noeud.webp)
:::

### Poser un iceberg **et** une zone de cordage

Il est aussi possible de poser une zone de cordage lors de la création d'un
iceberg.

Pour cela, il suffit de :

1. maintenir la touche <kbd>Shift</kbd> ;
2. sélectionner un iceberg et rester appuyé sur le clic gauche ;
3. relâcher le clic à l'emplacement du nouvel iceberg.

![Pose arête et nœud](https://storage.finale.prod.prologin.eu/concours-static/static/game/img/Pose-Arete-Et-Noeud.webp)

:::info

Les mêmes règles de non collision s'appliquent aussi lors de cette
création d'élément. Si une collision a lieu, aucun élément n'est créé.

:::

### Suppression d'un objet

Pour supprimer un élément, il suffit de le survoler et de faire un clic droit.

:::warning

La suppression d'un iceberg entraine la suppression des zones de cordage
auxquelles il est relié.

:::

![Suppression nœud](https://storage.finale.prod.prologin.eu/concours-static/static/game/img/Supprimer-Noeud.webp)

## Le mode *Corde*

Le mode corde permet d'ajouter et de modifier des zones de cordage.

### Ajouter une zone de cordage

Pour ce faire, il suffit de :

1. sélectionner un premier iceberg ;
2. sélectionner un second iceberg.

![Ajout zone de cordage](https://storage.finale.prod.prologin.eu/concours-static/static/game/img/Pose-Arete-Mode-Arete.webp)

### Modifier la couleur d'une zone de cordage

Pour ce faire, il suffit de :

1. sélectionner la couleur voulue ;
2. cliquer sur la zone de cordage à modifier.

![Couleur zone cordage](https://storage.finale.prod.prologin.eu/concours-static/static/game/img/Couleur-Mode-Arete.webp)

## Mode suppression

Le mode suppression permet uniquement de supprimer des éléments, à l'aide du
**clic gauche**.

![Suppression](https://storage.finale.prod.prologin.eu/concours-static/static/game/img/Supprimer-Mode-Delete.webp)
