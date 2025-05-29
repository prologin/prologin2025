export default {
  build: {
    minify: false,
    outDir: "dist/spectator",
    rollupOptions: {
      input: "/public/pages/spectator.html"
    },
    target: "esnext",
  },
};
