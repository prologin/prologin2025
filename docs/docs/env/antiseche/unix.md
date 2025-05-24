# Unix

:::tip
Le signe `$` correspond au prompt de votre shell.
:::

**Lister les dossiers et les fichiers du dossier courant ou d'un dossier
donné**

```bash
$ ls
$ ls mon_dossier
```

**Se déplacer dans un dossier**

```bash
$ cd mon_dossier
```

**Créer un dossier**

```bash
$ mkdir perdu
```

**Créer un fichier**

```bash
$ touch prologin.php
```

**Copier un fichier vers un dossier**

```bash
$ cp prologin.php perdu/
```

**Déplacer un fichier vers un dossier**

```bash
$ mv prologin.php perdu/
```

**Renomer un ficher**

```bash
$ mv 41.py 42.py
```

**Supprimer un dossier. L'option supprime -r récursivement.**

```bash
$ rm test.py
$ rm -rf perdu/
```

:::warning
Cette opération est irréversible
:::

**Changer le mapping du clavier**

```bash
$ setxkbmap fr
$ setxkbmap us
```
