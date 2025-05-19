# Front of the front

Served with vitejs.

To launch:

```sh
yarn
yarn dev
```

## Building for production

You can test the front in real conditions with the following command:

```sh
yarn preview
```

Or you can build with Nix, and use a static file server:

```sh
nix build .#prologin2025-front
python3 -m http.server -d result
```

## Building and testing the finaled integration

There is a special build output for finaled, which creates the `map-preview.js` and `replay.js`
files. To test this, you first need a working finaled environment. Then,

1. Create a bind in finaled's docker compose to expose the future build result in
   `/game`, in the `concours` service. I use `/tmp/result` in my example.

2. Build the integration using nix:

   ```sh
   nix-build -E '(import <nixpkgs> {}).callPackage ./finaled.nix {staticBaseUrl = "http://localhost:9000/concours-static/static";}'
   ```

   We need to override `staticBaseUrl`, which defaults to the production S3.

3. `cp -r result /tmp/result` (needed because Docker refuses to mount the nix store)
4. In finaled, run `docker compose exec -it concours ./manage.py collectstatic --no-input`
5. Open http://localhost:8000 and test the result
