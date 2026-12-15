export default ({ mode }) => ({
  // Pages serves staging under the repository's current name.
  base: mode === "staging" ? "./" : "/story-showcase-studio/",
  build:
    mode === "standalone"
      ? {
          rolldownOptions: {
            input: "phase-0.html",
            output: { codeSplitting: false },
          },
        }
      : mode === "production"
        ? { rolldownOptions: { input: ["index.html", "phase-0.html"] } }
        : {},
});
