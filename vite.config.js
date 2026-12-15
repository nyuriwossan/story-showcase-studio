export default ({ mode }) => ({
  // Pages serves staging under the repository's current name.
  base: mode === "staging" ? "./" : "/story-showcase-studio/",
  build:
    mode === "standalone"
      ? { rolldownOptions: { output: { codeSplitting: false } } }
      : {},
});
