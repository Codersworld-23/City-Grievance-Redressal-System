// Sets a new password for one or more existing accounts (passwords are hashed, so they can't be recovered).
//
// Usage (from the backend folder):
//   npm run reset-password -- <newPassword> <email> [more emails...]
//
// Uses MONGO_URI from backend/.env, or from the terminal if you set it there.

import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../models/User.js";

const [newPassword, ...emails] = process.argv.slice(2);

if (!process.env.MONGO_URI || !newPassword || emails.length === 0) {
  console.error("Usage: npm run reset-password -- <newPassword> <email> [more emails...]");
  console.error("(MONGO_URI must be set in backend/.env)");
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);

const passwordHash = await bcrypt.hash(newPassword, 10);
for (const email of emails) {
  const { matchedCount } = await User.updateOne({ email }, { passwordHash });
  console.log(matchedCount ? `✔ Password reset: ${email}` : `✖ No account found: ${email}`);
}

await mongoose.disconnect();
