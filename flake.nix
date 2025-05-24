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
        prologin2025-yml-docs = final.stdenv.mkDerivation {
          name = "prologin2025-yml-docs";
          src = ./.;
          installPhase = ''
            mkdir $out/docs/game -p
            ${final.stechec2-generator}/bin/stechec2-generator markdowndoc $src/prologin2025.yml $out/docs/game
            cp -r $src/docs/** $out
          '';
        };
      in {
        prologin2025 = libStechec2.mkStechec2Game {
          name = "prologin2025";
          src = ./.;
          doCheck = false;
        };
        prologin2025-front = final.callPackage ./gui/front {};
        prologin2025-front-finaled = final.callPackage ./gui/front/finaled.nix {};
        prologin2025-spectator = final.callPackage ./gui/spectator {
          inherit final;
        };
        prologin2025-docs = final.callPackage ./docs {
          inherit prologin2025-yml-docs;
          inherit final;
        };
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
      apps = {
        awscli = {
          type = "app";
          program = "${pkgs.awscli}/bin/aws";
        };
      };
      packages = {
        inherit (pkgs)
          prologin2025
          prologin2025-front
          prologin2025-front-finaled
          prologin2025-spectator
          prologin2025-docs;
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
