// Jalankan dengan: npm run seed:superadmin
// Membuat atau memperbarui akun super admin berdasarkan email.
// Data diambil dari .env.local: SUPERADMIN_NAME, SUPERADMIN_EMAIL,
// SUPERADMIN_PASSWORD, dan MONGODB_URI. Password tidak pernah dicetak.
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

// Skema harus sama dengan models/SuperAdmin.ts agar menulis ke koleksi
// yang sama dengan yang dibaca lib/auth.ts saat login.
const SuperAdminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
  },
  { timestamps: true }
);

const SuperAdmin =
  mongoose.models.SuperAdmin || mongoose.model("SuperAdmin", SuperAdminSchema);

async function main() {
  const uri = process.env.MONGODB_URI;
  const name = process.env.SUPERADMIN_NAME?.trim();
  const email = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD;

  const missing = [
    ["MONGODB_URI", uri],
    ["SUPERADMIN_NAME", name],
    ["SUPERADMIN_EMAIL", email],
    ["SUPERADMIN_PASSWORD", password],
  ]
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(
      `Variabel berikut belum diisi di .env.local: ${missing.join(", ")}`
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("SUPERADMIN_EMAIL tidak valid");
  }

  if (password.length < 8) {
    throw new Error("SUPERADMIN_PASSWORD minimal 8 karakter");
  }

  await mongoose.connect(uri);
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await SuperAdmin.findOneAndUpdate(
      { email },
      { name, email, password: hashedPassword },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log(`Akun super admin siap digunakan: ${result.email}`);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error("Gagal membuat akun super admin:", err.message);
  process.exit(1);
});
