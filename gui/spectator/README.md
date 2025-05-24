# Spectator

This is the spectator for the 2025 Prologin game.

It is based on a Python champion, which will start an HTTP server, serve the frontend, auomatically
open the host's web browser and expose a websockets server to talk with the frontend.

## WebSockets protocol

Each turn that passes, the spectator will send via WebSockets the current dump of the map
(as provided by `dump_tour_actuel` from the game).

The spectator holds a counter of turns to progress. When this counter reaches 0 (initialization
state), the spectator will pause forever. The following messages allow you to control this
counter and instruct the spectator to progress.

### OP1: progress

```json
{"op": 1, "data": {"turns": 10}}
```

This message instructs the spectator to progress 10 additional turns.\
If `turns` is `-1`, then the spectator will progress forever (until paused or end of game).

### OP2: pause

```json
{"op": 2}
```

This will pause the spectator and reset the counter of turns to 0.

## How to build with Nix

Run `nix build .#prologin2025-spectator` at the root of the repo. This will generate
a file at `result/lib/prologin2025-spectator/libprologin2025-spectator.so` containing the
spectator, with the latest changes from the backend and the frontend embedded.

## How to build manually

You first need [stechec2](https://gitlab.com/prologin/tech/tools/stechec2/) installed on your
computer (`nix develop git+https://gitlab.com/prologin/tech/tools/stechec2.git# -c $SHELL` works).

### 1. Install Python and a virtualenv

Any version of Python should work.

1. Create a virtualenv: `python3 -m venv .venv`
2. Source the virtualenv: `source ./venv/bin/activate`
3. Install requirements: `pip install -r requirements.txt`
4. Alias site packages: `ln -s .venv/lib/python3.*/site-packages site-packages`

### 2. Generate the player environment and copy files

1. `stechec2-generator player prologin2025.yml /tmp/player_env`
2. `mv -vn /tmp/player_env/python/* ./`

### 3. Build the frontend with a twist

1. Edit `gui/front/src/main.ts` and replace the following line:

   ```diff
   - showMenu();
   + showMenu().then(() => run("spectator"));
   ```

2. Build: `cd gui/front && yarn build:app`
3. Copy the files: `cd gui && ln -s front/dist spectator/public`

### 4. Compile the spectator

1. `make` :D

This will generate a file named `champion.so`, this is your GUI.

## Using the spectator

First, follow [the documentation](https://stechec2.readthedocs.io/en/latest/usage.html) to
run a normal match with two champions.

Then, in your `config.yml` file, add the following line:

```yml
spectators:
  - ./gui/spectator/champion.so
  # or if you use nix
  - ./result/lib/prologin2025-spectator/libprologin2025-spectator.so
```

Start your stechec match normally, and the spectator will launch!
