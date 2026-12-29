const crypto = require("crypto");
const { hashPassword } = require("../api/_lib/auth");

const password = process.argv[2];

if (!password || password.length < 8) {
  console.error("Usage: node scripts/hash-password.js \"YourStrongPassword\" (min 8 chars)");
  process.exit(1);
}

const passwordHash = hashPassword(password);
const sessionSecret = crypto.randomBytes(32).toString("hex");

console.log("\nAdd these values in Vercel Dashboard -> Settings -> Environment Variables:\n");
console.log(`ADMIN_PASSWORD_HASH=${passwordHash}`);
console.log(`SESSION_SECRET=${sessionSecret}`);
console.log("\nKeep these private and NEVER commit them to GitHub.\n");
