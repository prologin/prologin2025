{
  stdenv,
  fetchYarnDeps,
  yarnConfigHook,
  yarnBuildHook,
  nodejs,
}:
stdenv.mkDerivation rec {
  pname = "prologin2025-front";
  version = "1.0.0";
  src = ./.;

  yarnOfflineCache = fetchYarnDeps {
    yarnLock = ./yarn.lock;
    hash = "sha256-dbmtQNrmowhoiy1OorMi5zDQQF9sz5LcU/AOPitEF0c=";
  };

  nativeBuildInputs = [
    yarnConfigHook
    yarnBuildHook
    nodejs
  ];

  yarnBuildFlags = "--minify";
  installPhase = ''
    cp -R dist $out
  '';
}
