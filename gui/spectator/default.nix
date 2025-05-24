{ stdenv, final }:

let
  championPython = final.python3.withPackages (ps: [ps.aiohttp]);
  front = final.prologin2025-front.overrideAttrs {
    patchPhase = ''
      substituteInPlace src/main.ts \
        --replace-fail 'showMenu();' 'showMenu().then(() => run("spectator"));'
    '';
  };
in stdenv.mkDerivation {
  pname = "prologin2025-spectator";
  version = "1.0.0";
  src = ./.;

  buildInputs = [
    championPython
    final.which
  ];

  buildPhase = ''
    cp --no-preserve=mode,ownership -r ${final.prologin2025}/share/stechec2/prologin2025/player/python/* .
    cp $src/Champion.py .
    cp $src/server.py .
    make
  '';
  installPhase = ''
    mkdir -p $out/lib/prologin2025-spectator

    ln -s ${championPython}/${championPython.sitePackages} $out/lib/prologin2025-spectator/site-packages
    ln -s ${front} $out/lib/prologin2025-spectator/public

    mv champion.so $out/lib/prologin2025-spectator/libprologin2025-spectator.so
    mv *.py $out/lib/prologin2025-spectator/
  '';
}
