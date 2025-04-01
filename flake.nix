{
  description = "Prologin 2025 Final Game";

  inputs = {
    stechec2.url = "git+https://gitlab.com/prologin/tech/tools/stechec2.git?ref=lagg/python-update";
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-24.11";
  };

  outputs = { stechec2, nixpkgs, ... }:
    let
      systems = [
        "x86_64-linux"
        "aarch64-linux"
        "x86_64-darwin"
        "aarch64-darwin" ];
      forAllSystems = nixpkgs.lib.genAttrs systems;

      overlay = final: prev: rec {
        prologin2025 = final.mkStechec2Game {
          name = "prologin2025";
          game = ./.;
          version = "1.0";
        };

        prologin2025-front = final.callPackage ./gui/front { };
        prologin2025-yml = final.stdenv.mkDerivation {
          name = "prologin2025-yml";
          src = ./.;
          installPhase = ''
            mkdir $out
            cp $src/prologin2025.yml $out
          '';
        };
        # prologin2025-spectator = final.callPackage ./gui/spectator {
        #   prologin2025-front = final.prologin2025-front;
        #   prologin2025-yml = final.prologin2025-yml;
        # };
      };

    in
      let
        pkgs = (system: import nixpkgs {
          inherit system;
          overlays = [ stechec2.overlay overlay ];
        });
      in rec {
        packages = forAllSystems (system: {
          inherit (pkgs system) prologin2025 prologin2025-yml prologin2025-front; # prologin2025-spectator;
        });
      };
}
