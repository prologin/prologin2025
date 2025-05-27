const config = {
  mapPreview: {
    entry: "./src/finaled/map-preview.ts",
    fileName: () => "map-preview.js",
  },
  replay: {
    entry: "./src/finaled/replay.ts",
    fileName: () => "replay.js",
  },
  header: {
    entry: "./src/finaled/header.ts",
    fileName: () => "header.js",
  },
}

const currentConfig = config[process.env.LIB_NAME];

if (currentConfig === undefined) {
  throw new Error("LIB_NAME is not defined or is not valid");
}

export default {
  base: "http://localhost:9000/concours-static/static/public/",
  build: {
    minify: false,
    outDir: "dist/finaled",
    lib: {
      ...currentConfig,
      name: "finaled",
      formats: ["iife"],
    },
    emptyOutDir: false
  },
};
