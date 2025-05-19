{
  description = "Prologin 2025 Final Game";

  inputs = {
    stechec2.url = "git+https://gitlab.com/prologin/tech/tools/stechec2.git";
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-24.11";
    futils.url = "github:numtide/flake-utils";
  };

  outputs = {
    self,
    stechec2,
    nixpkgs,
    futils,
    ...
  }: let
    supportedSystems = [
      "x86_64-linux"
      "aarch64-linux"
      "x86_64-darwin"
      "aarch64-darwin"
    ];
  in (
    {
      overlays.default = final: prev: let
        libStechec2 = stechec2.lib.stechec2 {pkgs = final;};
      in {
        prologin2025 = libStechec2.mkStechec2Game {
          name = "prologin2025";
          src = ./.;
          doCheck = false;
        };
        prologin2025-front = final.callPackage ./gui/front {};
        prologin2025-front-finaled = final.callPackage ./gui/front/finaled.nix {};
      };
    }
    // (futils.lib.eachSystem supportedSystems (system: let
      php-overlay = final: prev: {
        php-unwrapped-prologin = final.php.unwrapped.overrideAttrs (attrs: {
          configureFlags = attrs.configureFlags ++ ["--enable-embed"];
        });
      };
      pkgs = import nixpkgs {
        inherit system;
        overlays = [stechec2.overlays.default self.overlays.default php-overlay];
      };
    in {
      formatter = pkgs.alejandra;
      packages = {
        inherit (pkgs) prologin2025 prologin2025-front prologin2025-front-finaled;
      };
      devShells.default = with pkgs;
        mkShell {
          inputsFrom = [prologin2025-front];
          buildInputs = [
            cmake
            cppzmq
            gflags
            gtest
            libsodium

            # game
            prologin2025
            stechec2-all

            # languages
            python3
            pkg-config
            glib
            php-unwrapped-prologin.dev
            libxml2
            systemd
            libargon2
            pcre2
            ncurses
            mono
            maven
            gnumake
            ocaml
            rustc
            cargo
            nodejs
            jdk
            ghc
            spidermonkey_128
            gcc
          ];
        };
    }))
  );
}
