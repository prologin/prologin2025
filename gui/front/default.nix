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
    hash = "sha256-Dru+iGQNXS1OHlE0PMmgPyq56MgPisRAEwezdWP9WHM=";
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
