import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app from './app.js';
import { connectDB } from './config/db.js';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
dotenv.config({ path: path.join(projectRoot, '.env') });

const port = Number(process.env.PORT || 5000);
try {
  await connectDB();
  app.listen(port, () => console.log(`DevFlow API listening on http://localhost:${port}`));
} catch (error) {
  console.error(`Startup failed: ${error.message}`);
  process.exit(1);
}
