import { createApp } from './app.js';
import { env, ownerCodeLogin, supabaseKeyShapeKnown, supabaseProblem } from './env.js';
import { adapterName } from './repo/index.js';

// Production has no durable disk: the local file store is wiped on every Render
// deploy, so starting without a usable Supabase would serve an empty site and
// lose every booking. Fail the boot instead of the bookings.
const databaseProblem = supabaseProblem();
if (env.isProd && databaseProblem && !ownerCodeLogin) {
  console.error(
    `Refusing to start: NODE_ENV is production but Supabase is not usable (${databaseProblem}). ` +
      'Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to the project URL and the service role key.',
  );
  process.exit(1);
}
if (env.isProd && databaseProblem && ownerCodeLogin) {
  console.warn(
    `Supabase is not usable (${databaseProblem}), but owner code sign in is enabled, so the API starts on the local file store. ` +
      'Edits are lost on every Render deploy. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to keep data.',
  );
}
if (env.isProd && !databaseProblem && !supabaseKeyShapeKnown) {
  console.warn(
    'SUPABASE_SERVICE_ROLE_KEY is not in a shape Supabase issues (neither a JWT nor an sb_secret_ key). ' +
      'Check it is the service role key for this project; if it is wrong, every request will fail.',
  );
}
if (!env.isProd && databaseProblem) {
  console.warn(
    `Supabase is not in use (${databaseProblem}); using the local file store at ${env.dataDir}.`,
  );
}

const app = createApp();
const host = env.isProd ? '0.0.0.0' : '127.0.0.1';

app.listen(env.port, host, () => {
  console.log(`API on http://${host}:${env.port} using the ${adapterName} adapter`);
  if (env.devOwner) {
    console.log('DEV_OWNER is on: the local browser is treated as the owner account.');
  }
});
