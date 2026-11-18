import app from "./app.js";
import { checkDatabaseConnection } from "./config/database.js";
import dotenv from "dotenv";
import "dotenv/config";

dotenv.config({ path: "services/api/.env" });

const PORT = Number(process.env.API_PORT) || 5000;

async function startServer() {
  try {
    await checkDatabaseConnection();

    app.listen(PORT, () => {
      console.log(`API server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start API server:", error);
    process.exit(1);
  }
}

startServer();