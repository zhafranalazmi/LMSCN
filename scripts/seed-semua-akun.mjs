// Seed semua akun LMSCN dengan NIS/NIP acak.
//
// Cara pakai (dari root project, .env.local harus berisi MONGODB_URI):
//   npm run seed:semua
//       -> Membuat akun demo semua peran (superadmin, admin, kepsek,
//          kurikulum, guru, siswa) bila belum ada, dan mengisi NIS/NIP
//          acak ke akun guru/siswa/pegawai lama yang belum punya.
//          Akun lama TIDAK dihapus dan password lama tidak diubah,
//          kecuali akun demo yang password-nya direset ke SEED_PASSWORD.
//   npm run seed:semua -- --reset-akun
//       -> MENGHAPUS SEMUA akun yang sudah ada (superadmin, admin, guru,
//          siswa, kepsek, kurikulum), lalu membuat akun baru dari nol.
//          Data lain (materi, tugas, asesmen, nilai) tidak ikut terhapus,
//          tapi bisa jadi yatim karena pemilik akunnya sudah hilang.
//
// Password akun demo: env SEED_PASSWORD, default "123".
// Login: siswa pakai NIS, guru/pegawai pakai NIP (email juga masih bisa).
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { randomInt } from "node:crypto";

dotenv.config({ path: ".env.local" });

// ==== ATUR DI SINI ====
const JUMLAH_GURU = 12;
const SISWA_PER_KELAS = 5;
const PASSWORD_DEMO = process.env.SEED_PASSWORD || "123";
const JURUSAN_LIST = ["PPLG", "MPLB", "PM", "TJKT", "DKV", "Perhotelan"];
const TINGKAT_LIST = ["X", "XI", "XII"];
const MAPEL_LIST = [
  "Matematika",
  "Bahasa Indonesia",
  "Bahasa Inggris",
  "PPKn",
  "Pendidikan Agama",
  "PJOK",
  "Sejarah Indonesia",
  "IPAS",
  "Informatika",
  "Kewirausahaan",
  "Pemrograman Web dan Perangkat Bergerak",
  "Basis Data",
];
// =======================

const NAMA_DEPAN = [
  "Agus", "Ahmad", "Bambang", "Budi", "Cahya", "Citra", "Dewi", "Dian",
  "Eka", "Endang", "Fajar", "Fitri", "Galih", "Gita", "Gunawan", "Hana",
  "Hendra", "Hesti", "Irwan", "Juwita", "Kurnia", "Lina", "Muhammad",
  "Nadia", "Nurul", "Oki", "Putri", "Ratih", "Rizky", "Sari", "Slamet",
  "Taufik", "Titin", "Umi", "Vera", "Wahyu", "Yulia", "Yusuf", "Zahra",
];
const NAMA_BELAKANG = [
  "Pratama", "Wijaya", "Saputra", "Lestari", "Kusuma", "Ramadhan",
  "Utami", "Setiawan", "Handayani", "Nugraha", "Anggraini", "Firmansyah",
  "Maharani", "Hidayat", "Puspita", "Santoso", "Aditya", "Rahayu",
  "Permana", "Wulandari", "Siregar", "Halim", "Maulana", "Gunardi",
];

function namaAcak() {
  const depan = NAMA_DEPAN[randomInt(NAMA_DEPAN.length)];
  const belakang = NAMA_BELAKANG[randomInt(NAMA_BELAKANG.length)];
  return `${depan} ${belakang}`;
}

function digitAcak(panjang) {
  let hasil = String(randomInt(1, 10)); // digit pertama tidak boleh 0
  for (let i = 1; i < panjang; i += 1) hasil += String(randomInt(10));
  return hasil;
}

// NIS 10 digit, NIP 18 digit, unik terhadap database dan sesama hasil seed.
async function nomorUnik(model, field, panjang, terpakai) {
  for (let percobaan = 0; percobaan < 100; percobaan += 1) {
    const nomor = digitAcak(panjang);
    if (terpakai.has(nomor)) continue;
    const ada = await model.exists({ [field]: nomor });
    if (!ada) {
      terpakai.add(nomor);
      return nomor;
    }
  }
  throw new Error(`Gagal membuat ${field} unik setelah 100 percobaan`);
}

// Skema disamakan dengan folder models/ supaya menulis ke koleksi yang
// sama dengan yang dibaca lib/auth.ts saat login.
const akunPegawai = {
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  nip: { type: String, unique: true, sparse: true, trim: true },
  password: { type: String, required: true },
};
const SuperAdmin = mongoose.model(
  "SuperAdmin",
  new mongoose.Schema(akunPegawai, { timestamps: true })
);
const Admin = mongoose.model(
  "Admin",
  new mongoose.Schema(akunPegawai, { timestamps: true })
);
const Kepsek = mongoose.model(
  "Kepsek",
  new mongoose.Schema(akunPegawai, { timestamps: true })
);
const Kurikulum = mongoose.model(
  "Kurikulum",
  new mongoose.Schema(akunPegawai, { timestamps: true })
);
const Guru = mongoose.model(
  "Guru",
  new mongoose.Schema(
    {
      ...akunPegawai,
      mapel: { type: [String], default: [] },
      kelasDiampu: { type: [String], default: [] },
      pengajaran: {
        type: [
          new mongoose.Schema(
            {
              mapel: { type: String, required: true },
              kelas: { type: [String], default: [] },
            },
            { _id: false }
          ),
        ],
        default: undefined,
      },
    },
    { timestamps: true }
  )
);
const Siswa = mongoose.model(
  "Siswa",
  new mongoose.Schema(
    {
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      nis: { type: String, unique: true, sparse: true, trim: true },
      password: { type: String, required: true },
      jurusan: { type: String, required: true },
      kelas: { type: String, required: true },
    },
    { timestamps: true }
  )
);
const Kelas = mongoose.model(
  "Kelas",
  new mongoose.Schema(
    {
      nama: { type: String, required: true },
      tingkat: { type: String, required: true },
      jurusan: { type: String, required: true },
    },
    { timestamps: true }
  )
);
const Mapel = mongoose.model(
  "Mapel",
  new mongoose.Schema(
    { nama: { type: String, required: true, unique: true } },
    { timestamps: true }
  )
);

const MODEL_AKUN = [
  ["superadmin", SuperAdmin],
  ["admin", Admin],
  ["kepsek", Kepsek],
  ["kurikulum", Kurikulum],
  ["guru", Guru],
  ["siswa", Siswa],
];

async function pastikanKelasDanMapel() {
  for (const nama of MAPEL_LIST) {
    await Mapel.updateOne({ nama }, { $setOnInsert: { nama } }, { upsert: true });
  }
  const kelasList = [];
  for (const tingkat of TINGKAT_LIST) {
    for (const jurusan of JURUSAN_LIST) {
      const nama = `${tingkat} ${jurusan} 1`;
      await Kelas.updateOne(
        { nama },
        { $setOnInsert: { nama, tingkat, jurusan } },
        { upsert: true }
      );
      kelasList.push({ nama, tingkat, jurusan });
    }
  }
  return kelasList;
}

// Isi NIS/NIP acak ke akun lama yang belum punya (mode tanpa reset).
async function isiNomorAkunLama(terpakaiNis, terpakaiNip) {
  let terisi = 0;
  const siswaTanpaNis = await Siswa.find({
    $or: [{ nis: { $exists: false } }, { nis: null }, { nis: "" }],
  }).select("_id");
  for (const siswa of siswaTanpaNis) {
    const nis = await nomorUnik(Siswa, "nis", 10, terpakaiNis);
    await Siswa.updateOne({ _id: siswa._id }, { $set: { nis } });
    terisi += 1;
  }
  for (const [, model] of MODEL_AKUN) {
    if (model === Siswa) continue;
    const tanpaNip = await model
      .find({ $or: [{ nip: { $exists: false } }, { nip: null }, { nip: "" }] })
      .select("_id");
    for (const akun of tanpaNip) {
      const nip = await nomorUnik(model, "nip", 18, terpakaiNip);
      await model.updateOne({ _id: akun._id }, { $set: { nip } });
      terisi += 1;
    }
  }
  return terisi;
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI belum diisi di .env.local");
  const resetAkun = process.argv.includes("--reset-akun");

  await mongoose.connect(uri);
  console.log("Terhubung ke MongoDB:", mongoose.connection.name);

  try {
    if (resetAkun) {
      console.log("Mode --reset-akun: menghapus SEMUA akun yang sudah ada...");
      for (const [peran, model] of MODEL_AKUN) {
        const hasil = await model.deleteMany({});
        console.log(`  ${peran}: ${hasil.deletedCount} akun terhapus`);
      }
    }

    const kelasList = await pastikanKelasDanMapel();
    const hashedPassword = await bcrypt.hash(PASSWORD_DEMO, 10);
    const terpakaiNis = new Set();
    const terpakaiNip = new Set();

    if (!resetAkun) {
      const terisi = await isiNomorAkunLama(terpakaiNis, terpakaiNip);
      if (terisi > 0) {
        console.log(`NIS/NIP acak terisi ke ${terisi} akun lama yang belum punya.`);
      }
    }

    const ringkasan = [];

    // Akun pegawai satu per peran.
    const pegawaiDemo = [
      ["superadmin", SuperAdmin, "Super Admin", "superadmin@citranegara.sch.id"],
      ["admin", Admin, "Admin Sekolah", "admin@citranegara.sch.id"],
      ["kepsek", Kepsek, "Kepala Sekolah", "kepsek@citranegara.sch.id"],
      ["kurikulum", Kurikulum, "Waka Kurikulum", "kurikulum@citranegara.sch.id"],
    ];
    for (const [peran, model, name, email] of pegawaiDemo) {
      const lama = await model.findOne({ email }).select("nip");
      const nip = lama?.nip || (await nomorUnik(model, "nip", 18, terpakaiNip));
      await model.findOneAndUpdate(
        { email },
        { name, email, nip, password: hashedPassword },
        { upsert: true, setDefaultsOnInsert: true }
      );
      ringkasan.push({ peran, name, email, nomor: nip });
    }

    // Guru dengan NIP acak + penugasan mapel/kelas.
    for (let i = 1; i <= JUMLAH_GURU; i += 1) {
      const email = `guru${i}@citranegara.sch.id`;
      const mapel = MAPEL_LIST[(i - 1) % MAPEL_LIST.length];
      const kelasDiampu = [
        kelasList[(i - 1) % kelasList.length].nama,
        kelasList[(i + 5) % kelasList.length].nama,
      ];
      const lama = await Guru.findOne({ email }).select("nip name");
      const nip = lama?.nip || (await nomorUnik(Guru, "nip", 18, terpakaiNip));
      const name = lama?.name || namaAcak();
      await Guru.findOneAndUpdate(
        { email },
        {
          name,
          email,
          nip,
          password: hashedPassword,
          mapel: [mapel],
          kelasDiampu,
          pengajaran: [{ mapel, kelas: kelasDiampu }],
        },
        { upsert: true, setDefaultsOnInsert: true }
      );
      ringkasan.push({ peran: "guru", name, email, nomor: nip, info: mapel });
    }

    // Siswa dengan NIS acak, tersebar ke semua kelas contoh.
    let nomorSiswa = 0;
    for (const kelas of kelasList) {
      for (let i = 0; i < SISWA_PER_KELAS; i += 1) {
        nomorSiswa += 1;
        const email = `siswa${nomorSiswa}@siswa.citranegara.sch.id`;
        const lama = await Siswa.findOne({ email }).select("nis name");
        const nis = lama?.nis || (await nomorUnik(Siswa, "nis", 10, terpakaiNis));
        const name = lama?.name || namaAcak();
        await Siswa.findOneAndUpdate(
          { email },
          {
            name,
            email,
            nis,
            password: hashedPassword,
            jurusan: kelas.jurusan,
            kelas: kelas.nama,
          },
          { upsert: true, setDefaultsOnInsert: true }
        );
        ringkasan.push({
          peran: "siswa",
          name,
          email,
          nomor: nis,
          info: kelas.nama,
        });
      }
    }

    console.log("\n=== Akun demo siap login ===");
    console.log(`Password semua akun demo: ${PASSWORD_DEMO}`);
    console.log("Siswa login pakai NIS, guru/pegawai login pakai NIP.\n");
    for (const akun of ringkasan) {
      const label = akun.peran === "siswa" ? "NIS" : "NIP";
      console.log(
        `${akun.peran.padEnd(11)} ${label} ${akun.nomor}  ${akun.name} <${akun.email}>${akun.info ? ` (${akun.info})` : ""}`
      );
    }
    console.log(
      `\nTotal: ${ringkasan.length} akun demo (${JUMLAH_GURU} guru, ${nomorSiswa} siswa, 4 pegawai).`
    );
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error("Seed gagal:", error.message);
  process.exit(1);
});
