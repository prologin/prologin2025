{ stdenv, fetchYarnDeps, yarnConfigHook, yarnBuildHook, nodejs, prologin2025-yml-docs, final }:

stdenv.mkDerivation rec {
  pname = "prologin2025-docs";
  version = "1.0.0";
  src = prologin2025-yml-docs;

  yarnOfflineCache = fetchYarnDeps {
    yarnLock = ./yarn.lock;
    hash = "sha256-42AThO8HIuckZBFn3hG3ExrPFgPRSEevE+c/wlMXedU=";
  };

  nativeBuildInputs = [
    yarnConfigHook
    yarnBuildHook
    nodejs
  ];

  installPhase = ''
    cp -R build $out
  '';
}
