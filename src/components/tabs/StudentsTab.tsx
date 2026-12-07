import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Student } from '../../types';
import { exportStudentsToExcel } from '../../utils/excel';
import {
  Users,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Download,
  Upload,
  ArrowRightLeft,
  X,
  FileSpreadsheet,
} from 'lucide-react';

export const StudentsTab: React.FC = () => {
  const {
    db,
    addStudent,
    updateStudent,
    deleteStudent,
    selectedKelas,
    setSelectedKelas,
    setActiveTab,
    isSaving,
    addToast,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterKelas, setFilterKelas] = useState<number | 'all'>(selectedKelas);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Bulk move class state
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [targetMoveClass, setTargetMoveClass] = useState<number>(2);

  const defaultAddress =
    [db.school.desa, db.school.kecamatan, db.school.kabupaten].filter(Boolean).join(', ') ||
    db.school.alamat ||
    '';

  const initialForm: Student = {
    id: '',
    nis: '',
    nisn: '',
    nama: '',
    jenisKelamin: 'L',
    tempatLahir: db.school.kabupaten || '',
    tanggalLahir: '2019-01-01',
    namaAyah: '',
    namaIbu: '',
    alamat: defaultAddress,
    kelas: typeof filterKelas === 'number' ? filterKelas : 1,
    rombel: '1',
    tahunMasuk: '2026',
    status: 'Aktif',
    keterangan: '',
  };

  const [form, setForm] = useState<Student>(initialForm);

  const handleOpenAdd = () => {
    setEditingStudent(null);
    const targetKls = typeof filterKelas === 'number' ? filterKelas : 1;
    setForm({
      ...initialForm,
      id: `std-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      kelas: targetKls,
      rombel: `${targetKls}`,
      nis: `26270${targetKls}${Math.floor(Math.random() * 90 + 10)}`,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (s: Student) => {
    setEditingStudent(s);
    setForm(s);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nama.trim()) {
      addToast('error', 'Nama lengkap siswa wajib diisi');
      return;
    }
    if (!form.nisn.trim()) {
      addToast('error', 'NISN siswa wajib diisi');
      return;
    }

    if (editingStudent) {
      const ok = await updateStudent(form);
      if (ok) setIsModalOpen(false);
    } else {
      const ok = await addStudent(form);
      if (ok) setIsModalOpen(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteStudent(id);
    setDeleteConfirmId(null);
  };

  const handleToggleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedStudentIds(filteredStudents.map((s) => s.id));
    } else {
      setSelectedStudentIds([]);
    }
  };

  const handleToggleSelectStudent = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleExecuteMoveClass = async () => {
    if (selectedStudentIds.length === 0) return;
    for (const sid of selectedStudentIds) {
      const target = db.students.find((s) => s.id === sid);
      if (target) {
        await updateStudent({
          ...target,
          kelas: targetMoveClass,
          rombel: `${targetMoveClass}`,
        });
      }
    }
    addToast('success', `${selectedStudentIds.length} siswa berhasil dipindahkan ke Kelas ${targetMoveClass}`);
    setSelectedStudentIds([]);
    setShowMoveModal(false);
  };

  const filteredStudents = db.students.filter((s) => {
    const matchKelas = filterKelas === 'all' || s.kelas === filterKelas;
    const matchStatus = filterStatus === 'all' || s.status === filterStatus;
    const matchSearch =
      s.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.nisn.includes(searchTerm) ||
      s.nis.includes(searchTerm);
    return matchKelas && matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            <span>Data Induk Peserta Didik (Siswa)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Total {db.students.length} siswa terdaftar di {db.school.nama || 'Sekolah Dasar'}. Pengelolaan identitas stabil untuk riwayat rapor.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedStudentIds.length > 0 && (
            <button
              onClick={() => setShowMoveModal(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Pindah Kelas ({selectedStudentIds.length})</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('impor-ekspor')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition"
          >
            <Upload className="w-3.5 h-3.5 text-blue-600" />
            <span>Impor Excel</span>
          </button>

          <button
            onClick={() => exportStudentsToExcel(filteredStudents, 'xlsx', db.school.nama)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            <span>Ekspor ({filteredStudents.length})</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Siswa</span>
          </button>
        </div>
      </div>

      {/* Class filter pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => {
            setFilterKelas('all');
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
            filterKelas === 'all'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Semua Kelas ({db.students.length})
        </button>
        {[1, 2, 3, 4, 5, 6].map((k) => {
          const count = db.students.filter((s) => s.kelas === k).length;
          const isSelected = filterKelas === k;
          return (
            <button
              key={k}
              onClick={() => {
                setFilterKelas(k);
                setSelectedKelas(k);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>Kelas {k}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                  isSelected ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Filter row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="sm:col-span-2 flex items-center gap-2 px-2">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama lengkap, NIS, atau NISN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs text-slate-800 outline-hidden bg-transparent"
          />
        </div>

        <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l pt-2 sm:pt-0 sm:pl-3 border-slate-100">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full text-xs font-medium text-slate-700 bg-transparent outline-hidden cursor-pointer"
          >
            <option value="all">Semua Status</option>
            <option value="Aktif">Status: Aktif</option>
            <option value="Pindah">Status: Pindah</option>
            <option value="Lulus">Status: Lulus</option>
            <option value="Keluar">Status: Keluar</option>
          </select>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="table-responsive">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold">
                <th className="py-3 px-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={
                      filteredStudents.length > 0 &&
                      selectedStudentIds.length === filteredStudents.length
                    }
                    onChange={handleToggleSelectAll}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </th>
                <th className="py-3 px-3 w-10 text-center">No</th>
                <th className="py-3 px-4">Nama Lengkap Siswa</th>
                <th className="py-3 px-3">L/P</th>
                <th className="py-3 px-3">NISN</th>
                <th className="py-3 px-3">NIS</th>
                <th className="py-3 px-3 text-center">Kelas</th>
                <th className="py-3 px-4">Tempat, Tgl Lahir</th>
                <th className="py-3 px-4">Nama Orang Tua</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map((std, idx) => (
                <tr
                  key={std.id}
                  className={`hover:bg-slate-50/60 transition ${
                    selectedStudentIds.includes(std.id) ? 'bg-blue-50/40' : ''
                  }`}
                >
                  <td className="py-3 px-3 text-center">
                    <input
                      type="checkbox"
                      checked={selectedStudentIds.includes(std.id)}
                      onChange={() => handleToggleSelectStudent(std.id)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </td>
                  <td className="py-3 px-3 text-center text-slate-400 font-medium">{idx + 1}</td>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    <div>{std.nama}</div>
                    <div className="text-[10px] text-slate-400 font-normal line-clamp-1">{std.alamat}</div>
                  </td>
                  <td className="py-3 px-3 font-semibold">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] ${
                        std.jenisKelamin === 'L'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {std.jenisKelamin}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono font-medium text-slate-700">{std.nisn}</td>
                  <td className="py-3 px-3 font-mono text-slate-500 text-[11px]">{std.nis}</td>
                  <td className="py-3 px-3 text-center">
                    <span className="inline-block px-2 py-0.5 rounded-md font-bold text-[11px] bg-slate-100 text-slate-800">
                      Kls {std.kelas}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600 text-[11px]">
                    {std.tempatLahir}, {std.tanggalLahir}
                  </td>
                  <td className="py-3 px-4 text-slate-600 text-[11px]">
                    <div>Ayah: {std.namaAyah}</div>
                    <div>Ibu: {std.namaIbu}</div>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        std.status === 'Aktif'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {std.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(std)}
                        className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition"
                        title="Edit Siswa"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(std.id)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                        title="Hapus Siswa"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-400">
                    Tidak ditemukan data siswa untuk kriteria yang dipilih.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bulk Move Class Modal */}
      {showMoveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl animate-scale-up space-y-4">
            <h3 className="font-black text-base text-slate-900 flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5 text-indigo-600" />
              <span>Pindahkan Siswa Terpilih</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Pindahkan <strong>{selectedStudentIds.length}</strong> siswa ke kelas lain tanpa menghapus identitas maupun riwayat rapor.
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Pilih Kelas Tujuan:</label>
              <select
                value={targetMoveClass}
                onChange={(e) => setTargetMoveClass(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-xs"
              >
                {[1, 2, 3, 4, 5, 6].map((k) => (
                  <option key={k} value={k}>
                    Kelas {k}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowMoveModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Batal
              </button>
              <button
                onClick={handleExecuteMoveClass}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs"
              >
                Terapkan Perpindahan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl animate-scale-up space-y-4">
            <h3 className="font-black text-base text-slate-900">Konfirmasi Hapus Siswa</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Apakah Anda yakin ingin menghapus data siswa ini? Seluruh nilai terkait akan dibersihkan. Anda dapat memulihkan melalui cadangan database kapan saja.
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

      {/* Add / Edit Student Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-2xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-200 animate-scale-up max-h-[90vh] flex flex-col">
            <div className="bg-gradient-to-r from-blue-700 to-blue-600 px-6 py-4 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-base">
                  {editingStudent ? 'Edit Data Peserta Didik' : 'Tambah Peserta Didik Baru'}
                </h3>
                <p className="text-xs text-blue-100">
                  {db.school.nama || 'Sekolah Dasar'} TP {db.school.tahunAjaranAktif || '2026/2027'}
                </p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-blue-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    Nama Lengkap Siswa (Sesuai Akta Kelahiran) *
                  </label>
                  <input
                    type="text"
                    value={form.nama}
                    onChange={(e) => setForm({ ...form, nama: e.target.value })}
                    required
                    placeholder="Contoh: Muhammad Alif Pratama"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">NISN (10 Digit) *</label>
                  <input
                    type="text"
                    value={form.nisn}
                    onChange={(e) => setForm({ ...form, nisn: e.target.value })}
                    required
                    placeholder="Contoh: 0165421001"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden font-mono text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">NIS (Nomor Induk Siswa)</label>
                  <input
                    type="text"
                    value={form.nis}
                    onChange={(e) => setForm({ ...form, nis: e.target.value })}
                    placeholder="Contoh: 26270101"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden font-mono text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Jenis Kelamin</label>
                  <select
                    value={form.jenisKelamin}
                    onChange={(e) => setForm({ ...form, jenisKelamin: e.target.value as 'L' | 'P' })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900 font-bold"
                  >
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kelas</label>
                  <select
                    value={form.kelas}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        kelas: Number(e.target.value),
                        rombel: `${e.target.value}`,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900 font-bold"
                  >
                    {[1, 2, 3, 4, 5, 6].map((k) => (
                      <option key={k} value={k}>
                        Kelas {k}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tempat Lahir</label>
                  <input
                    type="text"
                    value={form.tempatLahir}
                    onChange={(e) => setForm({ ...form, tempatLahir: e.target.value })}
                    placeholder="Contoh: Kota / Kabupaten tempat lahir"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tanggal Lahir</label>
                  <input
                    type="date"
                    value={form.tanggalLahir}
                    onChange={(e) => setForm({ ...form, tanggalLahir: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nama Ayah Kandung</label>
                  <input
                    type="text"
                    value={form.namaAyah}
                    onChange={(e) => setForm({ ...form, namaAyah: e.target.value })}
                    placeholder="Nama lengkap ayah"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nama Ibu Kandung / Wali</label>
                  <input
                    type="text"
                    value={form.namaIbu}
                    onChange={(e) => setForm({ ...form, namaIbu: e.target.value })}
                    placeholder="Nama lengkap ibu / wali"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Alamat Tempat Tinggal</label>
                  <input
                    type="text"
                    value={form.alamat}
                    onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                    placeholder="Contoh: Jl. Pendidikan No. 10, RT 01 RW 02"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Status Siswa</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900 font-medium"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Pindah">Pindah</option>
                    <option value="Lulus">Lulus</option>
                    <option value="Keluar">Keluar</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tahun Masuk</label>
                  <input
                    type="text"
                    value={form.tahunMasuk}
                    onChange={(e) => setForm({ ...form, tahunMasuk: e.target.value })}
                    placeholder="Contoh: 2026"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
                  />
                </div>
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
                  {isSaving ? 'Menyimpan...' : 'Simpan Siswa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
