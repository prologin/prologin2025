# Lancer un match sans `stechec2-run`

-# by Gurvan

## Les commandes

Pour lancer un match sans `stechec2-run`, il faut utiliser indépendamment
`stechec2-server` et 2 instances de `stechec2-client`.

L'ordre des commandes n'importe pas, elles vont toutes attendre que tout soit
lancé.

## Help

Les commandes `stechec2-server --help` et `stechec2-client --help` listent les
arguments disponibles.

## En détail

Pour le serveur stechec :

```bash
stechec2-server -dump "dump.json" -map maps/santeny.toml -rules build_release/libprologin2025.so
```

En changeant potentiellement les options.

Pour les clients stechec :

```bash
stechec2-client -champion player_env/c/champion.so -name "Player 1" -rules build_release/libprologin2025.so -map maps/santeny.toml
```

Cette commande doit être lancé pour chacun des deux champions. En changeant
potentiellement les options.
