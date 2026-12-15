import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { normalisasiPengajaranGuru } from "@/lib/pengajaranGuru";
import Guru from "@/models/Guru";

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session || !["superadmin", "admin"].includes((session.user as any).role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, email, password, mapel, kelasDiampu } = body;
  const nip = typeof body.nip === "string" ? body.nip.trim() : "";

  if (!name || !email) {
    return NextResponse.json(
      { message: "Nama dan email wajib diisi" },
      { status: 400 }
    );
  }

  await connectDB();

  const duplikatEmail = await Guru.findOne({
    email: email.toLowerCase(),
    _id: { $ne: params.id },
  });
  if (duplikatEmail) {
    return NextResponse.json(
      { message: "Email sudah dipakai guru lain" },
      { status: 400 }
    );
  }

  if (nip && (await Guru.findOne({ nip, _id: { $ne: params.id } }))) {
    return NextResponse.json(
      { message: "NIP sudah dipakai guru lain" },
      { status: 400 }
    );
  }

  const update: any = {
    name,
    email: email.toLowerCase(),
  };
  // NIP kosong = hapus NIP (guru kembali login pakai email sampai diisi lagi).
  if (nip) update.nip = nip;
  else update.$unset = { nip: "" };
  const pengajaran = normalisasiPengajaranGuru(body.pengajaran, mapel, kelasDiampu);
  update.mapel = [...new Set(pengajaran.map((item) => item.mapel))];
  update.kelasDiampu = [...new Set(pengajaran.flatMap((item) => item.kelas))];
  update.pengajaran = pengajaran;

  if (password) {
    update.password = await bcrypt.hash(password, 10);
  }

  const guru = await Guru.findByIdAndUpdate(params.id, update, { new: true }).select(
    "-password"
  );

  if (!guru) {
    return NextResponse.json({ message: "Guru tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json(guru);
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session || !["superadmin", "admin"].includes((session.user as any).role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  await Guru.findByIdAndDelete(params.id);
  return NextResponse.json({ message: "Guru dihapus" });
}