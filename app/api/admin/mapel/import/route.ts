import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import ExcelJS from "exceljs";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Mapel from "@/models/Mapel";

export const runtime = "nodejs";

function normalizeNama(nama: string) {
  return nama.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("id-ID");
}

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return !!session && ["superadmin", "admin"].includes((session.user as any).role);
}

// GET: unduh template Excel isi mapel.
export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Data Mapel");
  worksheet.columns = [{ header: "Nama Mapel", key: "nama", width: 45 }];
  worksheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  worksheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF3D6687" },
  };
  worksheet.views = [{ state: "frozen", ySplit: 1 }];
  worksheet.autoFilter = "A1:A1";
  // Contoh isi, boleh dihapus/diganti sebelum diunggah.
  worksheet.addRows([
    { nama: "Matematika" },
    { nama: "Bahasa Indonesia" },
    { nama: "Pemrograman Web dan Perangkat Bergerak" },
  ]);

  const buffer = await workbook.xlsx.writeBuffer();
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="template-data-mapel.xlsx"',
    },
  });
}

// POST: impor mapel dari file Excel (kolom pertama = nama mapel).
// Mapel yang sudah ada atau dobel di file dilewati.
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
    return NextResponse.json({ message: "File Excel belum berisi data mapel" }, { status: 400 });
  }

  const namaDariFile: string[] = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // baris header
    const nilai = row.getCell(1).value;
    const nama =
      typeof nilai === "string"
        ? nilai
        : nilai && typeof nilai === "object" && "text" in nilai
          ? String((nilai as any).text)
          : nilai != null
            ? String(nilai)
            : "";
    const bersih = nama.normalize("NFKC").trim().replace(/\s+/g, " ");
    if (bersih) namaDariFile.push(bersih);
  });

  if (namaDariFile.length === 0) {
    return NextResponse.json(
      { message: "Tidak ada nama mapel di file. Isi nama mapel di kolom pertama mulai baris kedua." },
      { status: 400 }
    );
  }

  await connectDB();
  const existing = await Mapel.find().select("nama").lean();
  const sudahAda = new Set(existing.map((item) => normalizeNama(item.nama)));

  const baru: string[] = [];
  let dilewati = 0;
  for (const nama of namaDariFile) {
    const kunci = normalizeNama(nama);
    if (sudahAda.has(kunci)) {
      dilewati++;
      continue;
    }
    sudahAda.add(kunci);
    baru.push(nama);
  }

  if (baru.length > 0) {
    await Mapel.insertMany(
      baru.map((nama) => ({ nama })),
      { ordered: false }
    ).catch(() => {
      // Abaikan duplikat yang lolos dari cek di atas.
    });
  }

  return NextResponse.json({ dibuat: baru.length, dilewati });
}
