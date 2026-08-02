import 'dotenv/config';
import app from './app.js';
import { ensureDatabase } from './db/init.js';

ensureDatabase();

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`SkyRoute API listening on http://localhost:${PORT}`);
});
