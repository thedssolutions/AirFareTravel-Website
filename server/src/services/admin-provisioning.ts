import bcrypt from "bcryptjs";
import { env } from "../config/env";
import { User } from "../models/User";
import { UserSession } from "../models/UserSession";

const PASSWORD_HASH_ROUNDS = 12;

export async function provisionConfiguredAdmin(): Promise<void> {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD || !env.ADMIN_NAME || !env.ADMIN_PHONE) return;

  const admins = await User.find({ role: "admin" }).select("+passwordHash").limit(2);
  if (admins.length > 1) {
    throw new Error("Cannot synchronize configured admin credentials while multiple admin accounts exist.");
  }

  const admin = admins[0];
  if (admin) {
    const emailOwner = await User.findOne({ email: env.ADMIN_EMAIL }).select("_id");
    if (emailOwner && !emailOwner._id.equals(admin._id)) {
      throw new Error("ADMIN_EMAIL is already assigned to another user account.");
    }

    const passwordChanged = !(await bcrypt.compare(env.ADMIN_PASSWORD, admin.passwordHash));
    admin.email = env.ADMIN_EMAIL;
    admin.name = env.ADMIN_NAME;
    admin.phone = env.ADMIN_PHONE;
    if (passwordChanged) {
      admin.passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, PASSWORD_HASH_ROUNDS);
    }
    await admin.save();

    if (passwordChanged) {
      await UserSession.updateMany(
        { userId: admin._id, revokedAt: null },
        { $set: { revokedAt: new Date() } },
      );
    }
    console.info("Configured admin account synchronized.");
    return;
  }

  const existingUser = await User.exists({ email: env.ADMIN_EMAIL });
  if (existingUser) {
    throw new Error("ADMIN_EMAIL is already assigned to a non-admin account.");
  }

  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, PASSWORD_HASH_ROUNDS);
  await User.create({
    name: env.ADMIN_NAME,
    email: env.ADMIN_EMAIL,
    phone: env.ADMIN_PHONE,
    passwordHash,
    role: "admin",
  });
  console.info("Configured admin account created.");
}
