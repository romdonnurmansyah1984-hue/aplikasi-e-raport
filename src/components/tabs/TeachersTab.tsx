import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Teacher } from '../../types';
import { exportTeachersToExcel } from '../../utils/excel';
import {
  GraduationCap,
  Plus,
  Search,
  Edit2,
  Trash2,
  Download,
  X,
  UserCheck,
} from 'lucide-react';

export const TeachersTab: React.FC = () => {
  const { db, addTeacher, updateTeacher, deleteTeacher, isSaving } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const initialForm: Teacher = {
    id: '',
    nip: '',
    nama: '',
    gelar: '',
    jabatan: 'Guru Kelas',
    kelasDiampu: undefined,
    mapel: '',
    statusAktif: true,
    keterangan: '',
  };

  const [form, setForm] = useState<Teacher>(initialForm);

  const handleOpenAdd = () => {
    setEditingTeacher(null);
    setForm({
      ...initialForm,
      id: `tch-${Date.now()}`,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (t: Teacher) => {
    setEditingTeacher(t);
    setForm(t);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTeacher) {
      await updateTeacher(form);
    } else {
      await addTeacher(form);
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    await deleteTeacher(id);
    setDeleteConfirmId(null);
  };

  const filteredTeachers = db.teachers.filter(
    (t) =>
      t.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.nip && t.nip.includes(searchTerm)) ||
      t.jabatan.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-blue-600" />
            <span>Data Pendidik & Tenaga Kependidikan (Guru & Wali Kelas)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Atur guru kelas dan penugasan wali kelas untuk Kelas 1 s.d. 6 {db.school.nama || 'Sekolah Dasar'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportTeachersToExcel(db.teachers, 'xlsx', db.school.nama)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>Ekspor Excel</span>
          </button>
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Guru / PTK</span>
          </button>
        </div>
      </div>

      {/* Wali Kelas Quick Overview Summary */}
      <div className="bg-blue-50/70 border border-blue-200/80 rounded-2xl p-4">
        <div className="text-xs font-bold text-blue-900 mb-2 flex items-center gap-1.5">
          <UserCheck className="w-4 h-4 text-blue-700" />
          <span>Daftar Wali Kelas Terpilih (Otomatis tercetak di rapor masing-masing kelas):</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {[1, 2, 3, 4, 5, 6].map((k) => {
            const wali = db.teachers.find((t) => t.kelasDiampu === k);
            return (
              <div key={k} className="bg-white p-2.5 rounded-xl border border-blue-200/60 shadow-2xs text-xs">
                <span className="font-extrabold text-blue-800 block text-[11px]">Kelas {k}</span>
                <span className="font-bold text-slate-900 line-clamp-1 mt-0.5" title={wali?.nama || 'Belum diatur'}>
                  {wali?.nama || '—'}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  {wali?.nip ? `NIP: ${wali.nip}` : 'NIP: (Belum ada)'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Search Input */}
      <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <Search className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
        <input
          type="text"
          placeholder="Cari nama guru, NIP, atau jabatan..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full text-xs text-slate-800 outline-hidden bg-transparent"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="text-xs text-slate-400 hover:text-slate-600 px-2 py-1"
          >
            Bersihkan
          </button>
        )}
      </div>

      {/* Teachers Table (Mobile scrollable) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="table-responsive">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold">
                <th className="py-3 px-4 w-12 text-center">No</th>
                <th className="py-3 px-4">Nama Lengkap & Gelar</th>
                <th className="py-3 px-4">NIP</th>
                <th className="py-3 px-4">Jabatan / Jenis PTK</th>
                <th className="py-3 px-4">Penugasan Wali Kelas</th>
                <th className="py-3 px-4">Mata Pelajaran</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTeachers.map((t, idx) => (
                <tr key={t.id} className="hover:bg-slate-50/60 transition">
                  <td className="py-3 px-4 text-center text-slate-400 font-medium">{idx + 1}</td>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    <div>{t.nama}</div>
                    {t.gelar && <span className="text-[10px] text-slate-400 font-normal">Gelar: {t.gelar}</span>}
                  </td>
                  <td className="py-3 px-4 text-slate-600 font-mono text-[11px]">
                    {t.nip || <span className="text-slate-400 italic">(belum ada)</span>}
                  </td>
                  <td className="py-3 px-4 text-slate-700 font-medium">{t.jabatan}</td>
                  <td className="py-3 px-4">
                    {t.kelasDiampu ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md font-bold text-[11px] bg-blue-100 text-blue-800">
                        Wali Kelas {t.kelasDiampu}
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-600">{t.mapel || '-'}</td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        t.statusAktif ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {t.statusAktif ? 'Aktif' : 'Non-Aktif'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(t)}
                        className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition"
                        title="Edit Data Guru"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(t.id)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                        title="Hapus Guru"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredTeachers.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Tidak ditemukan data guru yang sesuai.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl animate-scale-up space-y-4">
            <h3 className="font-black text-base text-slate-900">Konfirmasi Hapus Guru</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Apakah Anda yakin ingin menghapus data pendidik ini? Tindakan ini dapat dibatalkan melalui fitur pemulihan cadangan.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-xs"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-2xs">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200 animate-scale-up">
            <div className="bg-gradient-to-r from-blue-700 to-blue-600 px-6 py-4 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">
                  {editingTeacher ? 'Edit Data Pendidik / Guru' : 'Tambah Pendidik / Guru Baru'}
                </h3>
                <p className="text-xs text-blue-100">
                  {db.school.nama || 'Sekolah Dasar'} TP {db.school.tahunAjaranAktif || '2026/2027'}
                </p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-blue-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Lengkap &amp; Gelar *</label>
                <input
                  type="text"
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  required
                  placeholder="Contoh: Budi Santoso, S.Pd."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden font-bold text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">NIP (Opsional)</label>
                  <input
                    type="text"
                    value={form.nip}
                    onChange={(e) => setForm({ ...form, nip: e.target.value })}
                    placeholder="Kosongkan jika belum ada"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Gelar</label>
                  <input
                    type="text"
                    value={form.gelar}
                    onChange={(e) => setForm({ ...form, gelar: e.target.value })}
                    placeholder="Contoh: S.Pd."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Jabatan / Jenis PTK</label>
                  <select
                    value={form.jabatan}
                    onChange={(e) => setForm({ ...form, jabatan: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900 font-medium"
                  >
                    <option value="Guru Kelas">Guru Kelas</option>
                    <option value="Guru Mapel">Guru Mapel</option>
                    <option value="Kepala Sekolah">Kepala Sekolah</option>
                    <option value="Tenaga Administrasi">Tenaga Administrasi</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Penugasan Wali Kelas</label>
                  <select
                    value={form.kelasDiampu || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        kelasDiampu: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900 font-semibold"
                  >
                    <option value="">Bukan Wali Kelas</option>
                    <option value="1">Wali Kelas 1</option>
                    <option value="2">Wali Kelas 2</option>
                    <option value="3">Wali Kelas 3</option>
                    <option value="4">Wali Kelas 4</option>
                    <option value="5">Wali Kelas 5</option>
                    <option value="6">Wali Kelas 6</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Mata Pelajaran yang Diampu (Jika Guru Mapel)</label>
                <input
                  type="text"
                  value={form.mapel || ''}
                  onChange={(e) => setForm({ ...form, mapel: e.target.value })}
                  placeholder="Contoh: Pendidikan Agama Islam / PJOK"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Keterangan</label>
                <input
                  type="text"
                  value={form.keterangan || ''}
                  onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                  placeholder="Catatan tambahan..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md transition disabled:opacity-50"
                >
                  {isSaving ? 'Menyimpan...' : 'Simpan Pendidik'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
