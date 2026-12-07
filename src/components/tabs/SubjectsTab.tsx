import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LingkupMateri, Subject } from '../../types';
import { OFFICIAL_MINISTRY_SUBJECT_BANK } from '../../data/officialTpBank';
import { getSubjectLMs } from '../../utils/gradeCalculation';
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  Layers,
  RefreshCw,
  Copy,
  FileCheck2,
} from 'lucide-react';

export const SubjectsTab: React.FC = () => {
  const {
    db,
    addSubject,
    updateSubject,
    deleteSubject,
    syncOfficialTpCp,
    isSaving,
    addToast,
  } = useApp();
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isLMModalOpen, setIsLMModalOpen] = useState(false);
  const [isBankModalOpen, setIsBankModalOpen] = useState(false);
  const [confirmSyncOpen, setConfirmSyncOpen] = useState(false);
  const [activeLMSemester, setActiveLMSemester] = useState<'1' | '2'>('1');
  const [activeLMKelas, setActiveLMKelas] = useState<number>(1);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const initialSubjectForm: Subject = {
    id: '',
    kode: '',
    nama: '',
    kelompok: 'Wajib',
    kelasTarget: [1, 2, 3, 4, 5, 6],
    kktp: 75,
    acuanCp: '',
    lingkupMateriSmt1: [],
    lingkupMateriSmt2: [],
    lingkupMateriByClass: {},
  };

  const [form, setForm] = useState<Subject>(initialSubjectForm);

  const handleOpenAdd = () => {
    setSelectedSubject(null);
    setForm({
      ...initialSubjectForm,
      id: `sbj-${Date.now()}`,
    });
    setIsEditModalOpen(true);
  };

  const handleOpenEdit = (s: Subject) => {
    setSelectedSubject(s);
    setForm(s);
    setIsEditModalOpen(true);
  };

  const handleOpenLM = (s: Subject) => {
    setSelectedSubject(s);
    setForm(s);
    setActiveLMKelas(s.kelasTarget[0] || 1);
    setIsLMModalOpen(true);
  };

  const handleSubmitSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nama.trim() || !form.kode.trim()) {
      addToast('error', 'Kode dan nama mata pelajaran wajib diisi');
      return;
    }

    if (selectedSubject) {
      await updateSubject(form);
    } else {
      await addSubject(form);
    }
    setIsEditModalOpen(false);
  };

  const handleToggleClass = (k: number) => {
    setForm((prev) => {
      const exists = prev.kelasTarget.includes(k);
      return {
        ...prev,
        kelasTarget: exists
          ? prev.kelasTarget.filter((c) => c !== k)
          : [...prev.kelasTarget, k].sort(),
      };
    });
  };

  const activeModalLMs: LingkupMateri[] = getSubjectLMs(
    form,
    activeLMKelas,
    activeLMSemester
  );

  const updateClassSemesterLMs = (updater: (list: LingkupMateri[]) => LingkupMateri[]) => {
    const existingByClass = form.lingkupMateriByClass || {};
    const currentBucket = existingByClass[activeLMKelas] || {
      smt1: form.lingkupMateriSmt1 || [],
      smt2: form.lingkupMateriSmt2 || [],
    };
    const nextList = updater(
      activeLMSemester === '1' ? currentBucket.smt1 : currentBucket.smt2
    );
    const nextBucket =
      activeLMSemester === '1'
        ? { ...currentBucket, smt1: nextList }
        : { ...currentBucket, smt2: nextList };

    const isPrimaryClass = activeLMKelas === (form.kelasTarget[0] || 1);

    setForm({
      ...form,
      lingkupMateriByClass: {
        ...existingByClass,
        [activeLMKelas]: nextBucket,
      },
      lingkupMateriSmt1:
        isPrimaryClass && activeLMSemester === '1' ? nextList : form.lingkupMateriSmt1,
      lingkupMateriSmt2:
        isPrimaryClass && activeLMSemester === '2' ? nextList : form.lingkupMateriSmt2,
    });
  };

  const handleAddLM = () => {
    const nextIdx = activeModalLMs.length + 1;
    const kodePrefix = `${activeLMKelas}-${form.kode.toUpperCase().slice(0, 4)}`;
    const nextNum = String(
      activeLMSemester === '2' ? activeModalLMs.length + 5 : nextIdx
    ).padStart(2, '0');
    const kode = `${kodePrefix}-${nextNum}`;
    const newLM: LingkupMateri = {
      id: kode.toLowerCase() + `-${Date.now()}`,
      kode,
      judul: `Elemen ${nextIdx}`,
      elemen: `Elemen ${nextIdx}`,
      capaian: `Menjelaskan dan mempraktikkan materi pembelajaran ${nextIdx}.`,
    };
    updateClassSemesterLMs((list) => [...list, newLM]);
  };

  const handleUpdateLM = (id: string, field: keyof LingkupMateri, val: string) => {
    updateClassSemesterLMs((list) =>
      list.map((lm) => {
        if (lm.id !== id) return lm;
        const updated: LingkupMateri = { ...lm, [field]: val };
        if (field === 'elemen') {
          updated.judul = val;
        } else if (field === 'judul' && !updated.elemen) {
          updated.elemen = val;
        }
        return updated;
      })
    );
  };

  const handleDeleteLM = (id: string) => {
    updateClassSemesterLMs((list) => list.filter((lm) => lm.id !== id));
  };

  const handleCopyTP = async (text: string, kode: string) => {
    try {
      await navigator.clipboard.writeText(text);
      addToast('success', `Kalimat TP ${kode} disalin (siap tempel ke e-Rapor)`);
    } catch {
      addToast('info', 'Salin manual dari kotak teks Tujuan Pembelajaran');
    }
  };

  const handleSaveLM = async () => {
    if (selectedSubject) {
      await updateSubject(form);
      setIsLMModalOpen(false);
    }
  };

  const handleAddFromBank = async (bankSubject: Subject) => {
    const alreadyExists = db.subjects.some(
      (s) =>
        s.id === bankSubject.id ||
        s.kode.toUpperCase() === bankSubject.kode.toUpperCase()
    );
    if (alreadyExists) {
      addToast('info', `${bankSubject.nama} sudah terdaftar pada daftar mata pelajaran aktif.`);
      return;
    }
    await addSubject(bankSubject);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <span>Mata Pelajaran & Bank TP / CP Kemendikdasmen</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Mengacu Keputusan Kepala BSKAP No. 046/H/KR/2025 & Keputusan Kepala BKPDM No. 020 Tahun 2026 (PAI) untuk {db.school.nama || 'Sekolah Dasar'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsBankModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition active:scale-95"
          >
            <FileCheck2 className="w-4 h-4" />
            <span>Bank TP/CP Kemendikdasmen</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Mata Pelajaran</span>
          </button>
        </div>
      </div>

      {/* Subject Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {db.subjects.map((sbj) => {
          const sampleClass = sbj.kelasTarget[0] || 1;
          const smt1Count = getSubjectLMs(sbj, sampleClass, '1').length;
          const smt2Count = getSubjectLMs(sbj, sampleClass, '2').length;
          const totalAllClasses = sbj.lingkupMateriByClass
            ? Object.values(sbj.lingkupMateriByClass).reduce(
                (acc, bucket) => acc + bucket.smt1.length + bucket.smt2.length,
                0
              )
            : smt1Count + smt2Count;

          return (
            <div
              key={sbj.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-xs transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-mono">
                      {sbj.kode}
                    </span>
                    <span
                      className={`ml-2 text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        sbj.kelompok === 'Muatan Lokal'
                          ? 'bg-amber-100 text-amber-800'
                          : sbj.kelompok === 'Pilihan'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {sbj.kelompok}
                    </span>
                    <h3 className="font-black text-sm text-slate-900 mt-1.5 leading-snug">
                      {sbj.nama}
                    </h3>
                    {sbj.acuanCp && (
                      <p className="text-[10px] text-slate-500 mt-0.5 font-medium">
                        {sbj.acuanCp}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleOpenEdit(sbj)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-50"
                      title="Edit Mata Pelajaran"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(sbj.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-50"
                      title="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Class target tags */}
                <div className="mt-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Kelas yang Mempelajari:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {[1, 2, 3, 4, 5, 6].map((k) => (
                      <span
                        key={k}
                        className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
                          sbj.kelasTarget.includes(k)
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        Kls {k}
                      </span>
                    ))}
                  </div>
                </div>

                {/* TP Counts */}
                <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600 flex justify-between">
                  <span>
                    Per kelas: <strong>{smt1Count}/{smt2Count} TP</strong>
                  </span>
                  <span>
                    Total Bank: <strong>{totalAllClasses} TP</strong>
                  </span>
                </div>
              </div>

              {/* Action to manage LM / TP */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-500">
                  KKTP: <strong className="text-slate-900">{sbj.kktp}</strong>
                </span>

                <button
                  onClick={() => handleOpenLM(sbj)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Atur TP Per Kelas</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bank TP/CP Kemendikdasmen Modal */}
      {isBankModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-2xs">
          <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden border border-slate-200 animate-scale-up max-h-[90vh] flex flex-col">
            <div className="bg-gradient-to-r from-emerald-700 to-teal-600 px-6 py-4 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-base">
                  Bank Tujuan Pembelajaran e-Rapor Kemendikdasmen (Kelas 1–6)
                </h3>
                <p className="text-xs text-emerald-100">
                  Kepka BSKAP No. 046/H/KR/2025 & Perubahan CP PAI Kepka BKPDM No. 020 Tahun 2026
                </p>
              </div>
              <button
                onClick={() => setIsBankModalOpen(false)}
                className="text-emerald-100 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-blue-950">
                    Sinkronisasi Massal TP/CP Mata Pelajaran Aktif
                  </p>
                  <p className="text-[11px] text-blue-800 mt-0.5 leading-relaxed">
                    Memperbarui TP Semester 1 & 2 Kelas 1–6 pada seluruh mata pelajaran yang cocok dengan kode resmi Kemendikdasmen (KKTP sekolah tetap dipertahankan).
                  </p>
                </div>
                <button
                  onClick={() => setConfirmSyncOpen(true)}
                  disabled={isSaving}
                  className="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-sm transition disabled:opacity-50"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Sinkronkan Semua TP/CP</span>
                </button>
              </div>

              {confirmSyncOpen && (
                <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 space-y-2">
                  <p className="font-bold text-amber-950">
                    Konfirmasi Sinkronisasi Bank TP/CP Kemendikdasmen
                  </p>
                  <p className="text-[11px] text-amber-900">
                    Daftar TP per kelas dan semester akan diperbarui sesuai dokumen referensi 046/2025 & PAI 020/2026. Data siswa, guru, dan skor nilai yang sudah tersimpan tidak akan dihapus.
                  </p>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      onClick={() => setConfirmSyncOpen(false)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 font-semibold"
                    >
                      Batal
                    </button>
                    <button
                      onClick={async () => {
                        await syncOfficialTpCp();
                        setConfirmSyncOpen(false);
                      }}
                      disabled={isSaving}
                      className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold"
                    >
                      Ya, Sinkronkan Sekarang
                    </button>
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-black text-slate-800 mb-2">
                  Daftar Mata Pelajaran dalam Bank Referensi (12 Mapel Nasional)
                </h4>
                <p className="text-[11px] text-slate-500 mb-3">
                  Catatan Kemendikdasmen: Pilih jenis Seni (Rupa/Musik/Tari/Teater) dan Koding & Kecerdasan Artifisial (Kelas 5–6) sesuai mata pelajaran yang diselenggarakan di sekolah.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {OFFICIAL_MINISTRY_SUBJECT_BANK.map((bankSbj) => {
                    const isActive = db.subjects.some(
                      (s) =>
                        s.id === bankSbj.id ||
                        s.kode.toUpperCase() === bankSbj.kode.toUpperCase()
                    );
                    return (
                      <div
                        key={bankSbj.id}
                        className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-[10px] px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                              {bankSbj.kode}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-500">
                              Kls {bankSbj.kelasTarget.join(',')}
                            </span>
                          </div>
                          <div className="font-bold text-slate-900 mt-1">{bankSbj.nama}</div>
                          <div className="text-[10px] text-slate-500">{bankSbj.acuanCp}</div>
                        </div>

                        {isActive ? (
                          <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                            <Check className="w-3 h-3" />
                            Aktif
                          </span>
                        ) : (
                          <button
                            onClick={() => handleAddFromBank(bankSbj)}
                            disabled={isSaving}
                            className="shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] transition"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Tambahkan</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end shrink-0">
              <button
                onClick={() => setIsBankModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl animate-scale-up space-y-4">
            <h3 className="font-black text-base text-slate-900">Konfirmasi Hapus Mata Pelajaran</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Apakah Anda yakin ingin menghapus mata pelajaran ini? Nilai terkait mapel ini akan dibersihkan.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Batal
              </button>
              <button
                onClick={async () => {
                  await deleteSubject(deleteConfirmId);
                  setDeleteConfirmId(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-xs"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Subject Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-2xs">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200 animate-scale-up">
            <div className="bg-gradient-to-r from-blue-700 to-blue-600 px-6 py-4 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">
                  {selectedSubject ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran Baru'}
                </h3>
                <p className="text-xs text-blue-100">
                  {db.school.nama || 'Sekolah Dasar'} TP {db.school.tahunAjaranAktif || '2026/2027'}
                </p>
              </div>
              <button onClick={() => setIsEditModalOpen(false)} className="text-blue-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitSubject} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Mata Pelajaran *</label>
                <input
                  type="text"
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  required
                  placeholder="Contoh: Pendidikan Pancasila"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden font-bold text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kode Singkat *</label>
                  <input
                    type="text"
                    value={form.kode}
                    onChange={(e) => setForm({ ...form, kode: e.target.value.toUpperCase() })}
                    required
                    placeholder="Contoh: PAI / MTK"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden font-mono font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kelompok Mapel</label>
                  <select
                    value={form.kelompok}
                    onChange={(e) => setForm({ ...form, kelompok: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900 font-bold"
                  >
                    <option value="Wajib">Wajib</option>
                    <option value="Muatan Lokal">Muatan Lokal</option>
                    <option value="Pilihan">Pilihan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Acuan CP (Opsional)
                </label>
                <input
                  type="text"
                  value={form.acuanCp || ''}
                  onChange={(e) => setForm({ ...form, acuanCp: e.target.value })}
                  placeholder="Kepka BSKAP No. 046/H/KR/2025"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  KKTP (Kriteria Ketercapaian Tujuan Pembelajaran)
                </label>
                <input
                  type="number"
                  value={form.kktp}
                  onChange={(e) => setForm({ ...form, kktp: Number(e.target.value) })}
                  min={0}
                  max={100}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Diberikan untuk Kelas:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3, 4, 5, 6].map((k) => {
                    const checked = form.kelasTarget.includes(k);
                    return (
                      <button
                        type="button"
                        key={k}
                        onClick={() => handleToggleClass(k)}
                        className={`flex items-center justify-between p-2 rounded-xl border font-bold text-xs transition ${
                          checked
                            ? 'bg-blue-50 border-blue-500 text-blue-700'
                            : 'bg-white border-slate-200 text-slate-500'
                        }`}
                      >
                        <span>Kelas {k}</span>
                        {checked && <Check className="w-4 h-4 text-blue-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md transition disabled:opacity-50"
                >
                  {isSaving ? 'Menyimpan...' : 'Simpan Mapel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Lingkup Materi (LM / TP) Per-Class Modal */}
      {isLMModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-2xs">
          <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden border border-slate-200 animate-scale-up max-h-[90vh] flex flex-col">
            <div className="bg-gradient-to-r from-blue-700 to-blue-600 px-6 py-4 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-base">
                  Kelola Tujuan Pembelajaran (TP) Per Kelas & Semester
                </h3>
                <p className="text-xs text-blue-100">
                  {form.nama} ({form.kode}) {form.acuanCp ? `• ${form.acuanCp}` : ''}
                </p>
              </div>
              <button onClick={() => setIsLMModalOpen(false)} className="text-blue-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Class & Semester Switcher inside LM Modal */}
            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 space-y-2.5 shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-500 mr-1">Kelas:</span>
                  {(form.kelasTarget.length > 0 ? form.kelasTarget : [1, 2, 3, 4, 5, 6]).map(
                    (k) => (
                      <button
                        key={k}
                        onClick={() => setActiveLMKelas(k)}
                        className={`px-2.5 py-1 rounded-lg font-bold text-xs transition ${
                          activeLMKelas === k
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        Kls {k}
                      </button>
                    )
                  )}
                </div>

                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                  Fase {activeLMKelas <= 2 ? 'A' : activeLMKelas <= 4 ? 'B' : 'C'}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveLMSemester('1')}
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs transition ${
                      activeLMSemester === '1'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-white border text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Semester 1 (Ganjil)
                  </button>
                  <button
                    onClick={() => setActiveLMSemester('2')}
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs transition ${
                      activeLMSemester === '2'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-white border text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Semester 2 (Genap)
                  </button>
                </div>

                <button
                  onClick={handleAddLM}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah TP</span>
                </button>
              </div>
            </div>

            {/* LM List */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
              <p className="text-slate-500 text-[11px] leading-relaxed">
                Sesuai petunjuk e-Rapor Kemendikdasmen: Kode TP dan Elemen CP digunakan untuk pengelolaan internal, sedangkan kolom <strong>Tujuan Pembelajaran (siap salin)</strong> dirangkai otomatis menjadi narasi capaian rapor.
              </p>

              {activeModalLMs.map((lm, idx) => (
                <div
                  key={lm.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 relative"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 flex-1">
                      <input
                        type="text"
                        value={lm.kode}
                        onChange={(e) => handleUpdateLM(lm.id, 'kode', e.target.value)}
                        placeholder={`TP-${idx + 1}`}
                        className="w-24 font-mono font-extrabold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-1 rounded-md text-[11px] outline-hidden"
                      />
                      <input
                        type="text"
                        value={lm.elemen || lm.judul}
                        onChange={(e) => handleUpdateLM(lm.id, 'elemen', e.target.value)}
                        placeholder="Elemen CP..."
                        className="flex-1 min-w-[160px] font-bold text-slate-900 bg-white border border-slate-200 rounded-md px-2 py-1 focus:border-blue-500 outline-hidden"
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCopyTP(lm.capaian, lm.kode)}
                        className="text-slate-500 hover:text-blue-600 p-1.5 rounded-lg hover:bg-blue-50 flex items-center gap-1 text-[11px] font-semibold"
                        title="Salin kalimat TP untuk ditempel ke e-Rapor"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteLM(lm.id)}
                        className="text-slate-400 hover:text-rose-600 p-1.5"
                        title="Hapus TP"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Tujuan Pembelajaran (siap salin):
                    </label>
                    <textarea
                      value={lm.capaian}
                      onChange={(e) => handleUpdateLM(lm.id, 'capaian', e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 outline-hidden text-slate-800"
                      placeholder="Membaca, menulis, dan membandingkan..."
                    />
                  </div>
                </div>
              ))}

              {activeModalLMs.length === 0 && (
                <div className="text-center py-8 text-slate-400">
                  Belum ada Tujuan Pembelajaran untuk Kelas {activeLMKelas} Semester {activeLMSemester}. Klik "Tambah TP" di atas.
                </div>
              )}
            </div>

            {/* Modal footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsLMModalOpen(false)}
                className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 text-xs transition"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={handleSaveLM}
                disabled={isSaving}
                className="px-5 py-2 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white text-xs shadow-md transition disabled:opacity-50"
              >
                {isSaving ? 'Menyimpan...' : 'Simpan TP Kelas Ini'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
