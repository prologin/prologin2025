{
  pkgs,
  staticBaseUrl ? "https://storage.finale.prod.prologin.eu/concours-static/static",
}:
let
  baseUrl = "${staticBaseUrl}/game/";
  frontend = pkgs.callPackage ./default.nix {};

  finaled-package = (target: frontend.overrideAttrs {
    pname = "prologin2025-front-${target}";
    patchPhase = ''
      substituteInPlace public/fonts/{fredoka,jakarta}.css \
        --replace-fail /fonts/ ${baseUrl}fonts/
    '';
    yarnBuildFlags = "--base ${baseUrl}";
    yarnBuildScript = "build:${target}";
    installPhase = ''
      mkdir -p $out/www/static/{js,game,css}

      mv -v dist/finaled/${target}.js $out/www/static/js
      mv -v dist/finaled/style.css $out/www/static/css/theme.css
      cp -Rv dist/finaled/. $out/www/static/game/
    '';
  });

  map-preview = finaled-package "map-preview";
  replay = finaled-package "replay";
  header = finaled-package "header";

 bundled = pkgs.symlinkJoin {
  name = "prologin2025-finaled-bundle";
  paths = [
    map-preview
    replay
    header
  ];
 };
in

pkgs.runCommand "prologin2025-finaled" { } ''
  mkdir -p $out
  tar -C ${bundled} -czvh -f $out/finaled-bundle.tar.gz .
''
