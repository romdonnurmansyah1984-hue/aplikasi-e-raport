import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { SchoolProfile } from '../../types';
import {
  School,
  Save,
  UserCheck,
  Building2,
  Upload,
  Trash2,
  Image as ImageIcon,
  X,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';

async function resizeImageToDataUrl(file: File, maxSize = 240): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export const SchoolTab: React.FC = () => {
  const { db, updateSchool, setupNewSchool, isSaving, addToast, currentUser } = useApp();
  const [form, setForm] = useState<SchoolProfile>(db.school);

  // Sync form when db.school changes (e.g., reset/restore/setup)
  useEffect(() => {
    setForm(db.school);
  }, [db.school]);

  // Setup New School Modal state
  const [showNewSchoolModal, setShowNewSchoolModal] = useState(false);
  const [newSchoolForm, setNewSchoolForm] = useState<SchoolProfile>({
    nama: '',
    npsn: '',
    alamat: '',
    desa: '',
    kecamatan: '',
    kabupaten: '',
    provinsi: '',
    kodePos: '',
    namaKepalaSekolah: '',
    nipKepalaSekolah: '',
    logoUrl: '',
    tahunAjaranAktif: db.school.tahunAjaranAktif || '2026/2027',
    semesterAktif: db.school.semesterAktif || '2',
    titimangsaSmt1: '',
    titimangsaSmt2: '',
  });
  const [operatorName, setOperatorName] = useState('');
  const [clearOldData, setClearOldData] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSchool(form);
  };

  const handleLogoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'current' | 'wizard'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      addToast('error', 'Ukuran gambar logo maksimal 5 MB.');
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file, 240);
      if (target === 'current') {
        setForm((prev) => ({ ...prev, logoUrl: dataUrl }));
      } else {
        setNewSchoolForm((prev) => ({ ...prev, logoUrl: dataUrl }));
      }
      addToast('info', 'Logo berhasil dimuat. Jangan lupa simpan perubahan.');
    } catch (err: any) {
      addToast('error', err.message || 'Gagal memuat gambar logo');
    }
  };

  const handleOpenNewSchoolWizard = () => {
    setNewSchoolForm({
      nama: '',
      npsn: '',
      alamat: '',
      desa: '',
      kecamatan: '',
      kabupaten: '',
      provinsi: '',
      kodePos: '',
      namaKepalaSekolah: '',
      nipKepalaSekolah: '',
      logoUrl: '',
      tahunAjaranAktif: db.school.tahunAjaranAktif || '2026/2027',
      semesterAktif: db.school.semesterAktif || '2',
      titimangsaSmt1: '19 Desember 2026',
      titimangsaSmt2: '26 Juni 2027',
    });
    setOperatorName('');
    setClearOldData(true);
    setShowNewSchoolModal(true);
  };

  const handleSubmitNewSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchoolForm.nama.trim()) {
      addToast('error', 'Nama sekolah wajib diisi.');
      return;
    }
    const cityPrefix = newSchoolForm.kabupaten ? `${newSchoolForm.kabupaten}, ` : '';
    const finalizedSchool: SchoolProfile = {
      ...newSchoolForm,
      titimangsaSmt1:
        newSchoolForm.titimangsaSmt1.trim() || `${cityPrefix}19 Desember 2026`,
      titimangsaSmt2:
        newSchoolForm.titimangsaSmt2.trim() || `${cityPrefix}26 Juni 2027`,
    };

    const ok = await setupNewSchool({
      school: finalizedSchool,
      operatorName: operatorName.trim() || `Operator ${finalizedSchool.nama}`,
      clearExistingData: clearOldData,
    });
    if (ok) {
      setShowNewSchoolModal(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <School className="w-5 h-5 text-blue-600" />
            <span>Pengaturan Identitas Sekolah &amp; Kepala Sekolah</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Informasi di halaman ini otomatis tercantum pada header aplikasi, kop rapor, lembar identitas, dan tanda tangan cetak.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenNewSchoolWizard}
          className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs shadow-md transition active:scale-95"
        >
          <Building2 className="w-4 h-4" />
          <span>Gunakan untuk Sekolah Lain</span>
        </button>
      </div>

      {/* Info Banner Multi-Sekolah */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-emerald-50/70 border border-blue-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="font-extrabold text-slate-900">
              Aplikasi Mendukung Sekolah Dasar Lain di Seluruh Indonesia
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
              Sekolah aktif saat ini: <strong>{db.school.nama}</strong>. Jika ingin menggunakan aplikasi ini untuk sekolah lain, klik <strong>"Gunakan untuk Sekolah Lain"</strong> untuk mengganti seluruh identitas, kop rapor, logo, dan mengosongkan data lama sekaligus.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Identitas Satuan Pendidikan */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900 border-b pb-2">
            1. Identitas Satuan Pendidikan &amp; Logo
          </h3>

          {/* Logo Sekolah Upload */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {form.logoUrl ? (
                <img
                  src={form.logoUrl}
                  alt="Logo Sekolah"
                  className="w-14 h-14 rounded-xl object-contain bg-white border border-slate-200 p-1 shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-xl bg-white border border-dashed border-slate-300 flex items-center justify-center text-slate-400 shrink-0">
                  <ImageIcon className="w-6 h-6" />
                </div>
              )}
              <div>
                <div className="text-xs font-bold text-slate-800">Logo Sekolah / Logo Daerah (Opsional)</div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Akan ditampilkan di kop surat cetak rapor dan bilah navigasi aplikasi.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer flex items-center gap-1.5 transition">
                <Upload className="w-3.5 h-3.5 text-blue-600" />
                <span>{form.logoUrl ? 'Ganti Logo' : 'Unggah Logo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleLogoUpload(e, 'current')}
                  className="hidden"
                />
              </label>
              {form.logoUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, logoUrl: '' })}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center gap-1 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Nama Sekolah</label>
              <input
                type="text"
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
                required
                placeholder="Contoh: SDN 1 Sukamaju"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden font-semibold text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">NPSN</label>
              <input
                type="text"
                value={form.npsn}
                onChange={(e) => setForm({ ...form, npsn: e.target.value })}
                placeholder="Contoh: 20226020"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden font-semibold text-slate-900"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Alamat Lengkap</label>
              <input
                type="text"
                value={form.alamat}
                onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                required
                placeholder="Jl. Pendidikan No. 1, Desa ..., Kec. ..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Desa / Kelurahan</label>
              <input
                type="text"
                value={form.desa}
                onChange={(e) => setForm({ ...form, desa: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Kecamatan</label>
              <input
                type="text"
                value={form.kecamatan}
                onChange={(e) => setForm({ ...form, kecamatan: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Kabupaten / Kota</label>
              <input
                type="text"
                value={form.kabupaten}
                onChange={(e) => setForm({ ...form, kabupaten: e.target.value })}
                placeholder="Contoh: Garut atau Kota Bandung"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Provinsi</label>
              <input
                type="text"
                value={form.provinsi}
                onChange={(e) => setForm({ ...form, provinsi: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Kode Pos</label>
              <input
                type="text"
                value={form.kodePos}
                onChange={(e) => setForm({ ...form, kodePos: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Kepala Sekolah */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900 border-b pb-2 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-blue-600" />
            <span>2. Kepala Sekolah</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Nama Kepala Sekolah</label>
              <input
                type="text"
                value={form.namaKepalaSekolah}
                onChange={(e) => setForm({ ...form, namaKepalaSekolah: e.target.value })}
                required
                placeholder="Contoh: Drs. Ahmad Suryadi, M.Pd."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden font-bold text-slate-900"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Nama resmi yang tertera pada lembar pengesahan rapor.
              </span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                NIP Kepala Sekolah (Opsional)
              </label>
              <input
                type="text"
                value={form.nipKepalaSekolah}
                onChange={(e) => setForm({ ...form, nipKepalaSekolah: e.target.value })}
                placeholder="Kosongkan jika belum tersedia"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Boleh dikosongkan sesuai ketentuan agar tidak mengarang NIP.
              </span>
            </div>
          </div>
        </div>

        {/* Tahun Ajaran, Semester & Titimangsa Tanggal Rapor */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900 border-b pb-2">
            3. Tahun Ajaran &amp; Titimangsa Penerbitan Rapor
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Tahun Ajaran Aktif</label>
              <input
                type="text"
                value={form.tahunAjaranAktif}
                onChange={(e) => setForm({ ...form, tahunAjaranAktif: e.target.value })}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden font-bold text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Semester Aktif</label>
              <select
                value={form.semesterAktif}
                onChange={(e) => setForm({ ...form, semesterAktif: e.target.value as '1' | '2' })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden font-bold text-slate-900"
              >
                <option value="1">Semester 1 (Ganjil)</option>
                <option value="2">Semester 2 (Genap)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Titimangsa Tanggal Cetak Semester 1
              </label>
              <input
                type="text"
                value={form.titimangsaSmt1}
                onChange={(e) => setForm({ ...form, titimangsaSmt1: e.target.value })}
                placeholder="Contoh: Bandung, 19 Desember 2026"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Titimangsa Tanggal Cetak Semester 2
              </label>
              <input
                type="text"
                value={form.titimangsaSmt2}
                onChange={(e) => setForm({ ...form, titimangsaSmt2: e.target.value })}
                placeholder="Contoh: Bandung, 26 Juni 2027"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition active:scale-95 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
          </button>
        </div>
      </form>

      {/* Setup Sekolah Lain Modal */}
      {showNewSchoolModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-200 animate-scale-up max-h-[92vh] flex flex-col">
            <div className="bg-gradient-to-r from-emerald-700 to-teal-600 px-6 py-4 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5" />
                <div>
                  <h3 className="font-bold text-base">Setup Aplikasi untuk Sekolah Lain</h3>
                  <p className="text-xs text-emerald-100">
                    Sesuaikan identitas sekolah baru agar kop rapor, header, dan file ekspor memakai data sekolah Anda
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowNewSchoolModal(false)}
                className="text-emerald-100 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitNewSchool} className="p-6 overflow-y-auto space-y-4 text-xs">
              {currentUser.role !== 'admin' && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Anda dapat langsung menyimpan konfigurasi sekolah baru ini. Pastikan data cadangan sekolah sebelumnya sudah diunduh jika masih diperlukan.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nama Sekolah *</label>
                  <input
                    type="text"
                    required
                    value={newSchoolForm.nama}
                    onChange={(e) => setNewSchoolForm({ ...newSchoolForm, nama: e.target.value })}
                    placeholder="Contoh: SDN 1 HARAPAN JAYA"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">NPSN</label>
                  <input
                    type="text"
                    value={newSchoolForm.npsn}
                    onChange={(e) => setNewSchoolForm({ ...newSchoolForm, npsn: e.target.value })}
                    placeholder="8 digit NPSN sekolah"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-hidden"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Alamat Lengkap Sekolah *</label>
                  <input
                    type="text"
                    required
                    value={newSchoolForm.alamat}
                    onChange={(e) => setNewSchoolForm({ ...newSchoolForm, alamat: e.target.value })}
                    placeholder="Jl. Merdeka No. 10..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Desa / Kelurahan</label>
                  <input
                    type="text"
                    value={newSchoolForm.desa}
                    onChange={(e) => setNewSchoolForm({ ...newSchoolForm, desa: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kecamatan</label>
                  <input
                    type="text"
                    value={newSchoolForm.kecamatan}
                    onChange={(e) => setNewSchoolForm({ ...newSchoolForm, kecamatan: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kabupaten / Kota *</label>
                  <input
                    type="text"
                    required
                    value={newSchoolForm.kabupaten}
                    onChange={(e) => setNewSchoolForm({ ...newSchoolForm, kabupaten: e.target.value })}
                    placeholder="Contoh: Garut / Kota Bandung"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Provinsi</label>
                  <input
                    type="text"
                    value={newSchoolForm.provinsi}
                    onChange={(e) => setNewSchoolForm({ ...newSchoolForm, provinsi: e.target.value })}
                    placeholder="Contoh: Jawa Barat"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nama Kepala Sekolah *</label>
                  <input
                    type="text"
                    required
                    value={newSchoolForm.namaKepalaSekolah}
                    onChange={(e) =>
                      setNewSchoolForm({ ...newSchoolForm, namaKepalaSekolah: e.target.value })
                    }
                    placeholder="Nama lengkap & gelar"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">NIP Kepala Sekolah (Opsional)</label>
                  <input
                    type="text"
                    value={newSchoolForm.nipKepalaSekolah}
                    onChange={(e) =>
                      setNewSchoolForm({ ...newSchoolForm, nipKepalaSekolah: e.target.value })
                    }
                    placeholder="Kosongkan jika tidak ada"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nama Operator / Admin Sekolah</label>
                  <input
                    type="text"
                    value={operatorName}
                    onChange={(e) => setOperatorName(e.target.value)}
                    placeholder="Contoh: Operator Sekolah / Nama Anda"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Logo Sekolah (Opsional)</label>
                  <div className="flex items-center gap-2">
                    <label className="flex-1 px-3 py-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 cursor-pointer flex items-center justify-center gap-1.5 font-semibold text-slate-700">
                      <Upload className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{newSchoolForm.logoUrl ? 'Logo Terpilih ✓' : 'Pilih Gambar Logo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleLogoUpload(e, 'wizard')}
                        className="hidden"
                      />
                    </label>
                    {newSchoolForm.logoUrl && (
                      <img
                        src={newSchoolForm.logoUrl}
                        alt="Preview Logo"
                        className="w-9 h-9 rounded-lg object-contain border border-slate-200"
                      />
                    )}
                  </div>
                </div>
              </div>

              <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50/70 border border-rose-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={clearOldData}
                  onChange={(e) => setClearOldData(e.target.checked)}
                  className="mt-0.5 rounded border-rose-300 text-rose-600 focus:ring-rose-500"
                />
                <div>
                  <div className="font-bold text-rose-900">
                    Mulai Bersih (Kosongkan data siswa, guru, nilai &amp; rapor sekolah sebelumnya)
                  </div>
                  <div className="text-[11px] text-rose-700 mt-0.5">
                    Mata pelajaran Kurikulum Merdeka &amp; rumus penilaian tetap dipertahankan agar sekolah baru bisa langsung mengimpor siswa/guru dan menginput nilai.
                  </div>
                </div>
              </label>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewSchoolModal(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition disabled:opacity-50"
                >
                  {isSaving ? 'Menerapkan...' : 'Terapkan Sekolah Baru'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
