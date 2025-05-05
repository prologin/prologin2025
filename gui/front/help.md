# Fonctionnement de l'éditeur

## Différents modes

Cet éditeur de carte est divisé en 4 modes :

- _Édition_ (mode général d'édition) ;
- _Corde_ (zones dans lesquelles les loutres pourront placer des cordes) ;
- _Suppression_ (mode spécifique à la suppression d'éléments) ;
- _Déplacement_ (mode en lecture seule permettant de se déplacer sans se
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

## Mode _"Édition"_

Ce mode permet d'effectuer _presque_ toutes les manipulation d'édition de la
carte.

### Poser un iceberg (nœud du graphe)

Pour poser un nœud, rien de plus simple : faites un clic gauche lorsqu'un nœud
apparait en transparence sur la grille !

<img src="/Pose-Noeud.gif" class="help-img"/>
<div class="box box__info">
    <h3>Note</h3>
    <p>Un gain par défaut de 0 est directement inscrit sur le nœud.</p>
</div>

### Modifier le gain

Le gain d'un iceberg peut être modifié ce 3 façons :

- en utilisant la touche <kbd>Ctrl</kbd> et la molette de la souris pour
augmenter ou diminuer sa valeur ;
- en utilisant la touche <kbd>Ctrl</kbd> et en entrant un nombre (la souris doit
survoler le nœud devant être modifié) ;
- en double cliquant sur un nœud et en entrant un nombre sur le clavier.

<img src="/Modifie-Gain.gif" class="help-img"/>
<div class="box box__info">
    <h3>Note</h3>
    <p>Le gain devient complètement opaque lorsqu'il est prêt à être édité.</p>
</div>

### Modifier la couleur d'un nœud

Pour ce faire, rien de plus simple. Il suffit de :

1. sélectionner la couleur voulue ;
2. cliquer sur le nœud dont la couleur doit être modifiée ;
3. et voilà !

<img src="/Couleur-Mode-Noeud.gif" class="help-img"/>

### Poser une zone de cordage (une arête)

Il est possible de poser une zone de cordage directement depuis le mode édition,
lors de la création d'un iceberg.

Pour cela, il suffit de :

1. maintenir la touche <kbd>Shift</kbd> ;
2. sélectionner un iceberg ;
3. sélectionner un nouvel iceberg.

<img src="/Pose-Arete-Mode-Noeud.gif" class="help-img"/>
<div class="box box__warning">
    <h3>Attention</h3>
    <p>
        Le jeu se basant sur un graphe simple planaire, il est impossible pour
        une zone de cordage (arête) de croiser un iceberg ou une autre zone de
        cordage.
        Ces cas sont signalés par un contour rouge autour des éléments entrant
        en collision avec les éléments voulant être placés, et la création de
        ces derniers n'est pas finalisée.
    </p>
    <img src="/Erreur-Pose-Arete-Mode-Noeud.gif" class="help-img"/>
</div>

### Poser un iceberg **et** une zone de cordage

Il est aussi possible de poser une zone de cordage lors de la création d'un
iceberg.

Pour cela, il suffit de :

1. maintenir la touche <kbd>Shift</kbd> ;
2. sélectionner un iceberg et rester appuyé sur le clic gauche ;
3. relâcher le clic à l'emplacement du nouvel iceberg.

<img src="/Pose-Arete-Et-Noeud.gif" class="help-img"/>
<div class="box box__info">
    <h3>Note</h3>
    <p>
        Les mêmes règles de non collision s'appliquent aussi lors de cette
        création d'élément. Si une collision a lieu, aucun élément n'est créé.
    </p>
</div>

### Suppression d'un objet

Pour supprimer un élément, il suffit de le survoler et de faire un clic droit.

<div class="box box__warning">
    <h3>Attention</h3>
    <p>
        La suppression d'un iceberg entraine la suppression des zones de cordage
        auxquelles il est relié.
    </p>
</div>

<img src="/Supprimer-Noeud.gif" class="help-img"/>

## Le mode _Corde_

Le mode corde permet d'ajouter et de modifier des zones de cordage.

### Ajouter une zone de cordage

Pour ce faire, il suffit de :

1. sélectionner un premier iceberg ;
2. sélectionner un second iceberg ;
3. et voilà, le tour est joué !

<img src="/Pose-Arete-Mode-Arete.gif" class="help-img"/>

### Modifier la couleur d'une zone de cordage

Pour ce faire, il suffit de :

1. sélectionner la couleur voulue ;
2. cliquer sur la zone de cordage à modifier ;
3. et voilà !

<img src="/Couleur-Mode-Arete.gif" class="help-img"/>

## Mode suppression

Le mode suppression permet uniquement de supprimer des éléments, à l'aide du
**clic gauche**.

<img src="/Supprimer-Mode-Delete.gif" class="help-img"/>
