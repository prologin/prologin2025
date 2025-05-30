---
sidebar_position: 10
---

# Champions - Jeu de finale

## Écrire un champion

Dans ton dossier `afs`, exécute la commande suivante :

```sh
player-environment champions
```

Un dossier `champions` est alors généré. Il contient des sous-dossiers
correspondants aux langages disponibles. Tu peux alors écrire un
champion dans le langage de ton choix.

Par exemple, pour écrire un champion en Python, déplace-toi dans le
dossier `python` et ouvre `Champion.py`. La fonction `partie_init`
contient est exécutée en début de partie, `partie_fin` est exécutée en
fin de partie et `joueur_tour` à chaque tour.

:::warning

Le support de JavaScript étant incomplet, les champions écrits dans ce langage
ne seront pas supportés.

:::

## Compiler un champion

Dans le dossier contenant ton champion tu peux le compiler avec la
commande suivante :

```sh
make
```

Le fichier `champion.so` ainsi généré est nécessaire pour lancer une partie,
comme détaillé dans la section suivante.

:::tip

Si ton champion est écrit dans un autre langage que C ou C++, il peut être
nécessaire d\'exécuter `make -B`.

:::

Pour publier ton champion, éxecute `make tar` et dépose le fichier
`champion.tgz` sur le site de finale :
[https://finale.prologin.eu/champions/new/](https://finale.prologin.eu/champions/new/).

## Créer une partie avec deux champions {#Launch game}

Pour pouvoir lancer une partie entre deux champions, il faut créer un fichier
YAML de configuration pour stechec2, le programme jouant la partie.

Ce fichier doit être rempli comme suit :

```yaml
rules: /run/prologin2025/lib/libprologin2025.so
verbose: 3
map: ./path/to/map.json
clients:
    - ./champion.so
    - /path/to/other/champion.so
names:
    - Player 1
    - Player 2
dump: dump.toml
```

où :

- `map` est une carte valide ;
- `clients` est la liste des champions que tu veux voir jouer ;
- `names` comporte les noms des deux joueurs ;
- `dump` *(optionnel)* est le un fichier dans lequel stechec2 va écrire une
  trace de la partie. Ce fichier peut être chargé dans l'interface graphique via
  le bouton *Replay* (voir la section `replay`).

:::tip

Tu peux télécharger des cartes sur le site de Finale :
[https://finale.prologin.eu/maps/all](https://finale.prologin.eu/maps/all/).

:::

## Spectateur

Pour visualiser une partie en temps réel, il faut ajouter la section suivante à
la configuration :

```
spectators:
    - /run/prologin2025-spectator/lib/prologin2025-spectator/libprologin2025-spectator.so
```

## Lancer une partie

Pour lancer la partie, entre la commande suivante dans un terminal :

```bash
stechec2-run config.yml
```

## Jouer contre son champion

Pour jouer contre son champion, il faut modifier le fichier de configuration.
Pour ce faire, il faut remplacer un des clients par le spectateur, tel que :
```
clients:
    - ./champion.so
    - /run/prologin2025-spectator/lib/prologin2025-spectator/libprologin2025-spectator.so
```
:::info
Il est possible de mettre 2 spectateurs pour lancer un match contre
soi-même.
:::
