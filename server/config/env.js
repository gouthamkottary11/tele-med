import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname  = dirname(__filename);

// Load .env from project root
dotenv.config({ path: resolve(__dirname, "../../.env") });

console.log("🛠️ Environment Variables Loaded");
