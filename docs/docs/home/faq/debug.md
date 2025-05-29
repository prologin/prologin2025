# Commandes de débogage

## C/C++

Le debogueur, utilisé pour les langages C et C++, s'appelle `gdb`. Il permet
d'exécuter votre code pas à pas et de vérifier, à chaque étape, l'état de
vos variables et de votre environnement.

### Compiler du code pour utiliser `gdb`

Pour pouvoir lancer `gdb` avec stechec2 il faut rajouter l'option `-d 1`. Par
exemple :

```bash
stechec2-run -d 1 config.yml
```

L'argument après le `-d` permet de spécifier le joueur que l'on veut deboguer
(dans l'ordre de votre fichier *config.yml*).

### Liste des commandes utiles de `gdb`

Voici un résumé des commandes de base à utiliser dans `gdb` :

| Action | Commande | Raccourci |
| ------------ | -------------- | -------------- |
| Afficher l'aide | help | <kbd>h</kbd> |
| Placer un point d'arrêt | breakpoint | <kbd>b</kbd> |
| Avancer d'un pas (en entrant dans la fonction si possible) | step | <kbd>s</kbd> |
| Avancer sans entrer dans l'instruction | next | <kbd>n</kbd> |
| Avancer jusqu'au prochain point d'arrêt | continue | <kbd>c</kbd> |
| Afficher le contenu d'une variable | print *variable* | <kbd>p</kbd> *variable* |
| Lancer l'exécution du programme | run | <kbd>r</kbd> |
| Lancer le programme en s'arrêtant à la première instruction | start | |
| Lister les points d'arrêt | info breakpoints | info b |
| Supprimer un point d'arrêt | delete *numéro du point d'arrêt* | <kbd>d</kbd> *numéro* |
| Arrêter l'exécution du programme | kill | <kbd>k</kbd> |
| Quitter `gdb` | quit | <kbd>Ctrl</kbd> + <kbd>d</kbd> |

### Pour aller plus loin

Pour pouvoir utiliser `gdb` en dehors du cadre du Concours Prologin, vous devez
compiler votre code avec l'option `-g`. Pour cela, tu peux utiliser cette
commande :

```bash
g++ monCode.cc -o monProgramme -g
```

Cela permettra de rajouter des informations dans le binaire pour pouvoir
faire l'exécution pas à pas.

:::note

N'utilisez pas cette option en dehors du cadre du débogage, car cela
alourdit votre programme inutilement !

:::

Cette option est déjà activée par stechec2.

## Python

Le debogueur utilisé pour le langage Python s'appelle `pdb`. Il permet de
s'arrêter à un point donné dans votre programme et d'analyser son exécution.

Pour placer un point d'arrêt (breakpoint 🇺🇸) dans votre code, ajoutez un appel
à la fonction `breakpoint`.

### Liste des commandes utiles de `pdb`

Voici un résumé des commandes de base à utiliser dans `pdb` :

| Action | Commande | Raccourci |
| ------------- | -------------- | -------------- |
| Afficher l'aide | help | <kbd>h</kbd> |
| Afficher la fonction en entier | longlist | <kbd>ll</kbd> |
| Afficher 10 lignes de code | list . | <kbd>l</kbd> . |
| Placer un point d'arrêt | break *numéro ligne* | <kbd>b</kbd> *numéro* |
| Afficher d'un pas (en entrant dans la fonction si possible) | step | <kbd>s</kbd> |
| Afficher sans entrer dans l'instruction | next | <kbd>n</kbd> |
| Avancer jusqu'au prochain point d'arrêt | continue | <kbd>c</kbd> |
| Afficher le contenu d'une variable | print *variable* | <kbd>p</kbd> *variable* |
| Ouvrir une ligne de commande interactive | interact | |
| Supprimer un point d'arrêt | cl *numéro du point d'arrêt* | |
| Quitter l'exécution | <kbd>Ctrl</kbd> + <kbd>C</kbd> | |
