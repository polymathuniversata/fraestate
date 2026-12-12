// Serves the static dashboard file. Run `npm run dashboard` before a deploy.
// Workers Assets serves index.html for "/", so this is a plain passthrough.
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
