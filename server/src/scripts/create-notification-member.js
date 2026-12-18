
import bcrypt from "bcrypt";
import { User } from "../models/User.js";
import { Workspace } from "../models/Workspace.js";
import { connectDatabase, closeDatabase } from "../config/database.js";
import { loadEnvironment, assertDevelopmentSeedConfig } from "../config/env.js";

const config = loadEnvironment();
assertDevelopmentSeedConfig(config, process.env);

try {
  await connectDatabase(config);

  const workspace = await Workspace.findOne({ slug: "issuedesk-demo" });

  if (!workspace) {
    throw new Error("Demo workspace not found.");
  }

  const email = "notification.tester@issuedesk.test";
  const passwordHash = await bcrypt.hash(config.seedPassword, 12);

  const user = await User.findOneAndUpdate(
    { workspaceId: workspace._id, email },
    {
      $set: {
        name: "Notification Tester",
        passwordHash,
        role: "member",
        active: true
      },
      $setOnInsert: {
        workspaceId: workspace._id,
        email,
        sessionVersion: 0
      }
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );

  console.log("Test member ready:");
  console.log("Name:", user.name);
  console.log("Email:", user.email);
  console.log("Role:", user.role);
  console.log("Workspace:", workspace.slug);
  console.log("Password reset successfully.");
} finally {
  await closeDatabase();
}
