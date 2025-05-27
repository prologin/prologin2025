export default {
  build: {
    minify: false,
    outDir: "dist/spectator",
    rollupOptions: {
      input: "/public/spectator.html"
    },
    target: "esnext",
  },
};
