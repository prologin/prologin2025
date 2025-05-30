export default {
  build: {
    minify: true,
    outDir: "dist/spectator",
    rollupOptions: {
      input: "/public/pages/spectator.html"
    },
    target: "esnext",
  },
};
