// Serves the static landing page. Workers Assets serves index.html for "/".
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};