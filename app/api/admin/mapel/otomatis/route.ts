import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { MAPEL_OTOMATIS } from "@/lib/mapelOtomatis";
import Mapel from "@/models/Mapel";

function normalizeNama(nama: string) {
  return nama.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("id-ID");
}

// Tambah semua mapel bawaan sekaligus. Mapel yang sudah ada dilewati,
// jadi aman diklik berkali-kali.
export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session || !["superadmin", "admin"].includes((session.user as any).role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const existing = await Mapel.find().select("nama").lean();
  const existingNames = new Set(existing.map((item) => normalizeNama(item.nama)));
  const baru = MAPEL_OTOMATIS.filter(
    (nama) => !existingNames.has(normalizeNama(nama))
  );

  if (baru.length > 0) {
    await Mapel.insertMany(
      baru.map((nama) => ({ nama })),
      { ordered: false }
    ).catch(() => {
      // Abaikan duplikat yang lolos dari cek di atas (klik bersamaan).
    });
  }

  return NextResponse.json({
    dibuat: baru.length,
    dilewati: MAPEL_OTOMATIS.length - baru.length,
    total: MAPEL_OTOMATIS.length,
  });
}
