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
        launch-front-script =
          final.writers.writePython3Bin "prologin2025-front"
          {
            flakeIgnore = ["E"];
          } ''
            import webbrowser
            import sys
            from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

            class DualStackServer(ThreadingHTTPServer):
              def finish_request(self, request, client_address):
                self.RequestHandlerClass(request, client_address, self, directory='${final.prologin2025-front}')

            server = DualStackServer(("localhost", 0), SimpleHTTPRequestHandler)
            with server as httpd:
              host, port = httpd.socket.getsockname()[:2]
              url = f"http://{host}:{port}/"
              print(f"Serving frontend on {url}")
              webbrowser.open(url)
              try:
                httpd.serve_forever()
              except KeyboardInterrupt:
                sys.exit(0)
          '';
        prologin2025-front-desktop = final.makeDesktopItem {
          name = "prologin2025-front";
          type = "Application";
          desktopName = "Prologin 2025";
          genericName = "Prologin frontend";
          comment = "Start the Prologin 2025 frontend and open a web browser";
          exec = "${launch-front-script}/bin/prologin2025-front";
          icon = ./gui/app-icon.png;
          terminal = true;
          categories = ["Development" "GUIDesigner" "Building"];
        };
        prologin2025-launch-front = final.runCommand "prologin2025-launch-front" {} ''
          mkdir -p $out/
          cp -r ${launch-front-script}/* $out/
          cp -r ${prologin2025-front-desktop}/* $out/
        '';
      in {
        prologin2025 = libStechec2.mkStechec2Game {
          name = "prologin2025";
          src = ./.;
          doCheck = false;
        };
        prologin2025-front = final.callPackage ./gui/front {};
        prologin2025-front-finaled = final.callPackage ./gui/front/finaled.nix {};
        prologin2025-launch-front = prologin2025-launch-front;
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
        inherit
          (pkgs)
          prologin2025
          prologin2025-front
          prologin2025-front-finaled
          prologin2025-launch-front
          prologin2025-spectator
          prologin2025-docs
          ;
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
