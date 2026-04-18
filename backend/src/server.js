require("dotenv").config();

const { createApp } = require("./app");
const { connectDB } = require("./config/db");

async function bootstrap() {
  const port = Number(process.env.PORT || 5000);
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is required");
  }

  await connectDB(mongoUri);

  const app = createApp();
  app.listen(port, () => {
    console.log(`Backend API listening on http://localhost:${port}`);
  });
}

bootstrap().catch((error) => {
  console.error("Failed to start backend:", error);
  process.exit(1);
});

