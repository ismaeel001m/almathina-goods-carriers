import { createApp } from './app.js';
import { env } from './env.js';
import { adapterName } from './repo/index.js';

const app = createApp();
const host = env.isProd ? '0.0.0.0' : '127.0.0.1';

app.listen(env.port, host, () => {
  console.log(`API on http://${host}:${env.port} using the ${adapterName} adapter`);
  if (env.devOwner) {
    console.log('DEV_OWNER is on: the local browser is treated as the owner account.');
  }
});
