import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { daftarKelasPengajaran, normalisasiPengajaranGuru } from "@/lib/pengajaranGuru";
import Guru from "@/models/Guru";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || !["superadmin", "admin"].includes((session.user as any).role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const guruList = await Guru.find().select("-password").sort({ name: 1 });
  return NextResponse.json(guruList);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !["superadmin", "admin"].includes((session.user as any).role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, email, password, mapel, kelasDiampu } = body;
  const nip = typeof body.nip === "string" ? body.nip.trim() : "";

  if (!name || !email || !password) {
    return NextResponse.json(
      { message: "Nama, email, dan password wajib diisi" },
      { status: 400 }
    );
  }

  await connectDB();

  const existingEmail = await Guru.findOne({ email: email.toLowerCase() });
  if (existingEmail) {
    return NextResponse.json({ message: "Email sudah dipakai" }, { status: 400 });
  }
  if (nip && (await Guru.findOne({ nip }))) {
    return NextResponse.json({ message: "NIP sudah dipakai guru lain" }, { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const pengajaran = normalisasiPengajaranGuru(body.pengajaran, mapel, kelasDiampu);
  const mapelGuru = [...new Set(pengajaran.map((item) => item.mapel))];
  const kelasGuru = [...new Set(pengajaran.flatMap((item) => item.kelas))];

  const guru = await Guru.create({
    name,
    email: email.toLowerCase(),
    ...(nip ? { nip } : {}),
    password: hashedPassword,
    mapel: mapelGuru,
    kelasDiampu: kelasGuru,
    pengajaran,
  });

  const { password: _pw, ...guruWithoutPassword } = guru.toObject();
  return NextResponse.json(guruWithoutPassword, { status: 201 });
}