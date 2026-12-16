import "dotenv/config";

const required = [
  "MONGO_URI",
  "JWT_SECRET",
  "GEMINI_API_KEY",
  "GEMINI_MODEL",
  "GOOGLE_CLIENT_ID",
  "CLIENT_URL",
];

const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(", ")}`);
  process.exit(1);
}
