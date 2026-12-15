import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import Admin from "@/models/Admin";
import Guru from "@/models/Guru";
import Siswa from "@/models/Siswa";
import Kepsek from "@/models/Kepsek";
import Kurikulum from "@/models/Kurikulum";
import SuperAdmin from "@/models/SuperAdmin";

type Role = "superadmin" | "admin" | "guru" | "siswa" | "kepsek" | "kurikulum";

// Daftar semua model per-role. Login memakai NIS (siswa) atau NIP (guru);
// peran lain (admin/kepsek/kurikulum/superadmin) dan akun lama yang belum
// punya NIS/NIP tetap bisa masuk memakai email, supaya tidak terkunci.
const ROLE_MODELS: { role: Role; model: any }[] = [
  { role: "superadmin", model: SuperAdmin },
  { role: "admin", model: Admin },
  { role: "guru", model: Guru },
  { role: "siswa", model: Siswa },
  { role: "kepsek", model: Kepsek },
  { role: "kurikulum", model: Kurikulum },
];

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        identifier: { label: "NIS / NIP", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.identifier || !credentials?.password) {
          throw new Error("NIS/NIP dan password wajib diisi");
        }

        await connectDB();

        const identifier = credentials.identifier.trim();
        let foundUser: any = null;
        let foundRole: Role | null = null;

        // 1) NIS siswa / NIP pegawai (guru, admin, kepsek, kurikulum,
        //    superadmin).
        const byNis = await Siswa.findOne({ nis: identifier });
        if (byNis) {
          foundUser = byNis;
          foundRole = "siswa";
        } else {
          for (const { role, model } of ROLE_MODELS) {
            if (role === "siswa") continue;
            const byNip = await model.findOne({ nip: identifier });
            if (byNip) {
              foundUser = byNip;
              foundRole = role;
              break;
            }
          }
        }

        // 2) Email: untuk admin/kepsek/kurikulum/superadmin dan akun
        //    guru/siswa lama yang belum diisi NIS/NIP-nya oleh admin.
        if (!foundUser) {
          const email = identifier.toLowerCase();
          for (const { role, model } of ROLE_MODELS) {
            const user = await model.findOne({ email });
            if (user) {
              foundUser = user;
              foundRole = role;
              break;
            }
          }
        }

        if (!foundUser || !foundRole) {
          throw new Error("NIS/NIP atau password salah");
        }

        const isValid = await bcrypt.compare(credentials.password, foundUser.password);
        if (!isValid) {
          throw new Error("NIS/NIP atau password salah");
        }

        const kelasDiampu =
          foundRole === "guru"
            ? [
                ...new Set<string>(
                  (foundUser.pengajaran ?? []).flatMap(
                    (item: any) => item.kelas ?? []
                  )
                ),
              ]
            : undefined;

        return {
          id: foundUser._id.toString(),
          name: foundUser.name,
          email: foundUser.email,
          role: foundRole,
          nis: foundUser.nis,
          nip: foundUser.nip,
          jurusan: foundUser.jurusan,
          kelas: foundUser.kelas,
          kelasDiampu: kelasDiampu?.length ? kelasDiampu.join(", ") : undefined,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.nis = (user as any).nis;
        token.nip = (user as any).nip;
        token.jurusan = (user as any).jurusan;
        token.kelas = (user as any).kelas;
        token.kelasDiampu = (user as any).kelasDiampu;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.sub;
        (session.user as any).role = token.role;
        (session.user as any).nis = token.nis;
        (session.user as any).nip = token.nip;
        (session.user as any).jurusan = token.jurusan;
        (session.user as any).kelas = token.kelas;
        (session.user as any).kelasDiampu = token.kelasDiampu;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};