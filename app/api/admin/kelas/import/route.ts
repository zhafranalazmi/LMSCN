import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import ExcelJS from "exceljs";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Kelas from "@/models/Kelas";

export const runtime = "nodejs";

const JURUSAN_LIST = ["PPLG", "MPLB", "PM", "TJKT", "DKV", "Perhotelan"];
const TINGKAT_MAP: Record<string, string> = {
  X: "X",
  XI: "XI",
  XII: "XII",
  "10": "X",
  "11": "XI",
  "12": "XII",
};

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return !!session && ["superadmin", "admin"].includes((session.user as any).role);
}

function cellText(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "object" && "text" in (value as any)) {
    return String((value as any).text).trim();
  }
  return String(value).trim();
}

// GET: unduh template Excel isi kelas.
export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Data Kelas");
  worksheet.columns = [
    { header: "Tingkat", key: "tingkat", width: 16 },
    { header: "Jurusan", key: "jurusan", width: 22 },
    { header: "Nomor Urut", key: "nomorUrut", width: 16 },
  ];
  worksheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  worksheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF3D6687" },
  };
  worksheet.views = [{ state: "frozen", ySplit: 1 }];
  worksheet.autoFilter = "A1:C1";
  // Contoh isi, boleh dihapus/diganti sebelum diunggah.
  // Nomor Urut boleh dikosongkan, nanti diisi otomatis urutan berikutnya.
  worksheet.addRows([
    { tingkat: "X", jurusan: "PPLG", nomorUrut: 1 },
    { tingkat: "X", jurusan: "PPLG", nomorUrut: 2 },
    { tingkat: "XI", jurusan: "DKV", nomorUrut: 1 },
  ]);

  const buffer = await workbook.xlsx.writeBuffer();
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="template-data-kelas.xlsx"',
    },
  });
}

// POST: impor kelas dari file Excel (Tingkat, Jurusan, Nomor Urut opsional).
// Kelas yang sudah ada dilewati, baris tidak valid dilaporkan.
export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ message: "File Excel wajib diunggah" }, { status: 400 });
  }
  if (!file.name.toLowerCase().endsWith(".xlsx")) {
    return NextResponse.json({ message: "File harus berformat .xlsx" }, { status: 400 });
  }
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ message: "Ukuran file maksimal 5 MB" }, { status: 400 });
  }

  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(await file.arrayBuffer());
  } catch {
    return NextResponse.json({ message: "File Excel tidak dapat dibaca" }, { status: 400 });
  }

  const worksheet = workbook.worksheets[0];
  if (!worksheet || worksheet.rowCount < 2) {
    return NextResponse.json({ message: "File Excel belum berisi data kelas" }, { status: 400 });
  }

  await connectDB();
  const existing = await Kelas.find().select("nama tingkat jurusan").lean();
  const namaAda = new Set(existing.map((k) => k.nama.toLowerCase()));
  const jumlahPerGrup = new Map<string, number>();
  for (const k of existing) {
    const kunci = `${k.tingkat}|${k.jurusan}`;
    jumlahPerGrup.set(kunci, (jumlahPerGrup.get(kunci) ?? 0) + 1);
  }

  const baru: { nama: string; tingkat: string; jurusan: string }[] = [];
  const gagal: string[] = [];
  let dilewati = 0;

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // baris header
    const tingkatMentah = cellText(row.getCell(1).value).toUpperCase();
    const jurusanMentah = cellText(row.getCell(2).value);
    const nomorMentah = cellText(row.getCell(3).value);
    if (!tingkatMentah && !jurusanMentah && !nomorMentah) return;

    const tingkat = TINGKAT_MAP[tingkatMentah];
    if (!tingkat) {
      gagal.push(`Baris ${rowNumber}: tingkat "${tingkatMentah}" tidak dikenal (isi X, XI, atau XII)`);
      return;
    }
    const jurusan = JURUSAN_LIST.find(
      (j) => j.toLowerCase() === jurusanMentah.toLowerCase()
    );
    if (!jurusan) {
      gagal.push(
        `Baris ${rowNumber}: jurusan "${jurusanMentah}" tidak dikenal (pilihan: ${JURUSAN_LIST.join(", ")})`
      );
      return;
    }

    const kunciGrup = `${tingkat}|${jurusan}`;
    let nomorUrut: number;
    if (nomorMentah) {
      nomorUrut = Number(nomorMentah);
      if (!Number.isInteger(nomorUrut) || nomorUrut < 1) {
        gagal.push(`Baris ${rowNumber}: nomor urut "${nomorMentah}" harus angka mulai dari 1`);
        return;
      }
    } else {
      nomorUrut = (jumlahPerGrup.get(kunciGrup) ?? 0) + 1;
    }

    const nama = `${tingkat} ${jurusan} ${nomorUrut}`;
    if (namaAda.has(nama.toLowerCase())) {
      dilewati++;
      return;
    }
    namaAda.add(nama.toLowerCase());
    jumlahPerGrup.set(kunciGrup, (jumlahPerGrup.get(kunciGrup) ?? 0) + 1);
    baru.push({ nama, tingkat, jurusan });
  });

  if (baru.length === 0 && gagal.length === 0 && dilewati === 0) {
    return NextResponse.json(
      { message: "Tidak ada data kelas di file. Isi tingkat dan jurusan mulai baris kedua." },
      { status: 400 }
    );
  }

  if (baru.length > 0) {
    await Kelas.insertMany(baru, { ordered: false }).catch(() => {
      // Abaikan duplikat yang lolos dari cek di atas.
    });
  }

  return NextResponse.json({ dibuat: baru.length, dilewati, gagal });
}
