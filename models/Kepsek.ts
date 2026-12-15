import { Schema, models, model } from "mongoose";

const KepsekSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    // NIP untuk login pegawai (pengganti email). Sparse supaya akun lama
    // yang belum punya NIP tidak bentrok di index unik.
    nip: { type: String, unique: true, sparse: true, trim: true },
    password: { type: String, required: true },
  },
  { timestamps: true }
);

const Kepsek = models.Kepsek || model("Kepsek", KepsekSchema);
export default Kepsek;
