import 'dotenv/config';
import { createApp } from './app.js';
import { apiBaseUrl, apiPort } from './config/urls.js';
import { connectDatabase } from './config/database.js';

// Connect before accepting requests so every handler can rely on a ready database.
await connectDatabase();
const app = createApp();

// Keep the listening address in one place so local and Codespaces output agree.
app.listen(apiPort, () => {
  console.log(`OctoFit API listening at ${apiBaseUrl()}`);
});
