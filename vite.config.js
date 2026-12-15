export default ({ mode }) => ({
  base:
    mode === "staging"
      ? "/story-showcase-studio-staging/"
      : "/story-showcase-studio/",
  build:
    mode === "standalone"
      ? { rolldownOptions: { output: { codeSplitting: false } } }
      : {},
});
