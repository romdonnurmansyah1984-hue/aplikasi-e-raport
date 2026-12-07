import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { RaporMeta, Student, Subject } from '../../types';
import {
  FileText,
  Printer,
  Download,
  Users,
  CheckCircle,
  AlertTriangle,
  Edit3,
  Calendar,
  X,
  Plus,
  Trash2,
} from 'lucide-react';

export const RaporTab: React.FC = () => {
  const {
    db,
    selectedKelas,
    setSelectedKelas,
    selectedSemester,
    setSelectedSemester,
    selectedTahunAjaran,
    updateRaporMeta,
    isSaving,
    addToast,
  } = useApp();

  const classStudents = db.students.filter((s) => s.kelas === selectedKelas);
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    classStudents[0]?.id || ''
  );

  // If selected student is not in current class, update it
  React.useEffect(() => {
    if (!classStudents.some((s) => s.id === selectedStudentId)) {
      if (classStudents.length > 0) {
        setSelectedStudentId(classStudents[0].id);
      }
    }
  }, [selectedKelas, classStudents]);

  // Mode: single student preview or bulk class print
  const [printMode, setPrintMode] = useState<'single' | 'bulk'>('single');
  const [isEditMetaOpen, setIsEditMetaOpen] = useState(false);

  // Active student and their homeroom teacher
  const currentStudent = classStudents.find((s) => s.id === selectedStudentId);
  const homeroomTeacher = db.teachers.find((t) => t.kelasDiampu === selectedKelas);
  const headmaster = db.school.namaKepalaSekolah || '(Kepala Sekolah Belum Diatur)';

  // Determine Fase Kurikulum Merdeka
  const getFase = (kelas: number) => {
    if (kelas <= 2) return 'Fase A';
    if (kelas <= 4) return 'Fase B';
    return 'Fase C';
  };

  // Titimangsa date
  const defaultCity = db.school.kabupaten || 'Kota';
  const titimangsa =
    selectedSemester === '1'
      ? db.school.titimangsaSmt1 || `${defaultCity}, 19 Desember 2026`
      : db.school.titimangsaSmt2 || `${defaultCity}, 26 Juni 2027`;

  const kabRaw = (db.school.kabupaten || '').trim();
  const pemdaHeader = kabRaw
    ? /^(kota|kabupaten|kab\.?)\b/i.test(kabRaw)
      ? `PEMERINTAH ${kabRaw.toUpperCase()}`
      : `PEMERINTAH KABUPATEN ${kabRaw.toUpperCase()}`
    : 'PEMERINTAH KABUPATEN / KOTA';

  const schoolShortAddress =
    [
      db.school.desa,
      db.school.kecamatan,
      db.school.kabupaten,
    ]
      .filter(Boolean)
      .join(', ') || db.school.alamat || '-';

  // Find or create active student's RaporMeta
  const activeMeta: RaporMeta = db.raporMetas.find(
    (r) =>
      r.studentId === selectedStudentId &&
      r.semester === selectedSemester &&
      r.tahunAjaran === selectedTahunAjaran
  ) || {
    id: `rm-${selectedStudentId}-${selectedSemester}`,
    studentId: selectedStudentId,
    tahunAjaran: selectedTahunAjaran,
    semester: selectedSemester,
    kelas: selectedKelas,
    catatanWaliKelas:
      selectedSemester === '2'
        ? `Tingkatkan terus prestasi dan kemandirian belajarmu. Selamat atas capaian gemilang di Tahun Ajaran ${selectedTahunAjaran}!`
        : `Ananda aktif dan bersemangat. Tingkatkan ketelitian dalam membaca dan mengerjakan tugas.`,
    statusKenaikan: selectedSemester === '2' ? (selectedKelas === 6 ? 'Lulus dari Satuan Pendidikan' : 'Naik ke Kelas ') : 'Belum Ditentukan',
    targetKelasKenaikan: selectedSemester === '2' && selectedKelas < 6 ? selectedKelas + 1 : undefined,
    attendance: { sakit: 0, izin: 1, tanpaKeterangan: 0 },
    ekstrakurikuler: [
      {
        id: 'ek-1',
        namaKegiatan: 'Pramuka Siaga / Penggalang',
        predikat: 'Sangat Baik',
        keterangan: 'Aktif, rajin, dan disiplin dalam baris-berbaris serta dasadarma.',
      },
    ],
    physical: {
      tinggiBadan: 115 + (selectedKelas - 1) * 6,
      beratBadan: 20 + (selectedKelas - 1) * 3,
      pendengaran: 'Normal',
      penglihatan: 'Normal',
      gigi: 'Baik',
    },
    isPublished: true,
    isApprovedByKepsek: true,
  };

  // Form state for editing Rapor Meta
  const [metaForm, setMetaForm] = useState<RaporMeta>(activeMeta);

  React.useEffect(() => {
    setMetaForm(activeMeta);
  }, [selectedStudentId, selectedSemester, selectedTahunAjaran, db.raporMetas]);

  const handleSaveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateRaporMeta(metaForm);
    setIsEditMetaOpen(false);
  };

  const handlePrint = () => {
    window.print();
  };

  // Render Rapor Sheet for a student
  const renderRaporSheet = (student: Student) => {
    const applicableSubjects = db.subjects.filter((s) => s.kelasTarget.includes(student.kelas));
    const meta = db.raporMetas.find(
      (r) =>
        r.studentId === student.id &&
        r.semester === selectedSemester &&
        r.tahunAjaran === selectedTahunAjaran
    ) || activeMeta;

    return (
      <div
        key={student.id}
        className="rapor-sheet bg-white p-6 sm:p-10 rounded-2xl border border-slate-200/90 shadow-sm print:p-0 print:border-none print:shadow-none mx-auto max-w-4xl text-black"
        style={{ fontFamily: "'Times New Roman', Times, serif" }}
      >
        {/* KOP RESMI SEKOLAH */}
        <div className="pb-3 border-b-4 border-double border-black rapor-header-border flex items-center justify-center gap-4 relative">
          {db.school.logoUrl && (
            <img
              src={db.school.logoUrl}
              alt={`Logo ${db.school.nama}`}
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0"
            />
          )}
          <div className="text-center flex-1">
            <div className="text-xs sm:text-sm font-bold tracking-wider uppercase">
              {pemdaHeader}
            </div>
            <div className="text-xs sm:text-sm font-bold tracking-wider uppercase">
              DINAS PENDIDIKAN
            </div>
            <div className="text-lg sm:text-xl font-extrabold tracking-wide uppercase mt-0.5">
              {db.school.nama || 'NAMA SATUAN PENDIDIKAN'}
            </div>
            <div className="text-[11px] sm:text-xs text-black italic mt-0.5">
              {db.school.alamat || '-'}
            </div>
            <div className="text-[10px] sm:text-[11px] font-bold">
              NPSN: {db.school.npsn || '-'}
              {db.school.kodePos ? ` • Kode Pos: ${db.school.kodePos}` : ''}
            </div>
          </div>
          {db.school.logoUrl && <div className="w-16 sm:w-20 shrink-0 hidden sm:block" />}
        </div>

        {/* JUDUL RAPOR */}
        <div className="text-center my-4">
          <h3 className="text-sm sm:text-base font-bold uppercase underline tracking-wide">
            LAPORAN HASIL BELAJAR (RAPOR)
          </h3>
          <span className="text-xs font-bold block mt-0.5">
            KURIKULUM MERDEKA
          </span>
        </div>

        {/* TABEL IDENTITAS SISWA & SEKOLAH */}
        <div className="grid grid-cols-2 gap-x-6 text-[11px] sm:text-xs mb-4 leading-relaxed">
          <div className="space-y-1">
            <div className="grid grid-cols-3">
              <span className="font-semibold">Nama Peserta Didik</span>
              <span className="col-span-2">: <strong>{student.nama}</strong></span>
            </div>
            <div className="grid grid-cols-3">
              <span className="font-semibold">NISN / NIS</span>
              <span className="col-span-2 font-mono">: {student.nisn} / {student.nis}</span>
            </div>
            <div className="grid grid-cols-3">
              <span className="font-semibold">Nama Sekolah</span>
              <span className="col-span-2">: {db.school.nama}</span>
            </div>
            <div className="grid grid-cols-3">
              <span className="font-semibold">Alamat Sekolah</span>
              <span className="col-span-2">: {schoolShortAddress}</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="grid grid-cols-3">
              <span className="font-semibold">Kelas / Fase</span>
              <span className="col-span-2">: <strong>{student.kelas}</strong> / {getFase(student.kelas)}</span>
            </div>
            <div className="grid grid-cols-3">
              <span className="font-semibold">Semester</span>
              <span className="col-span-2">
                : {selectedSemester === '1' ? '1 (Ganjil)' : '2 (Genap)'}
              </span>
            </div>
            <div className="grid grid-cols-3">
              <span className="font-semibold">Tahun Ajaran</span>
              <span className="col-span-2">: {selectedTahunAjaran}</span>
            </div>
          </div>
        </div>

        {/* TABEL NILAI CAPAIAN KOMPETENSI */}
        <div className="mb-4">
          <table className="w-full border-collapse border border-black text-[11px] sm:text-xs">
            <thead>
              <tr className="bg-slate-100 print:bg-slate-100 text-center font-bold">
                <th className="border border-black p-2 w-8">No</th>
                <th className="border border-black p-2 w-44 text-left">Mata Pelajaran</th>
                <th className="border border-black p-2 w-16">Nilai Akhir</th>
                <th className="border border-black p-2 text-left">Capaian Kompetensi</th>
              </tr>
            </thead>
            <tbody>
              {applicableSubjects.map((sbj, idx) => {
                const rec = db.grades.find(
                  (g) =>
                    g.studentId === student.id &&
                    g.subjectId === sbj.id &&
                    g.semester === selectedSemester &&
                    g.tahunAjaran === selectedTahunAjaran
                );

                return (
                  <tr key={sbj.id} className="align-top">
                    <td className="border border-black p-2 text-center font-bold">{idx + 1}</td>
                    <td className="border border-black p-2 font-bold">
                      {sbj.nama}
                      {sbj.kelompok === 'Muatan Lokal' && (
                        <span className="block text-[10px] font-normal italic text-slate-600">
                          (Muatan Lokal)
                        </span>
                      )}
                    </td>
                    <td className="border border-black p-2 text-center font-bold text-sm">
                      {rec?.nilaiAkhir !== null && rec?.nilaiAkhir !== undefined ? rec.nilaiAkhir : '-'}
                    </td>
                    <td className="border border-black p-2 space-y-1 text-[11px] leading-snug">
                      {rec?.deskripsiTinggi && (
                        <div>
                          <strong>{rec.deskripsiTinggi}</strong>
                        </div>
                      )}
                      {rec?.deskripsiRendah && (
                        <div className="italic text-slate-800">
                          {rec.deskripsiRendah}
                        </div>
                      )}
                      {!rec?.deskripsiTinggi && !rec?.deskripsiRendah && (
                        <span className="italic text-slate-400">Nilai belum diinput oleh guru.</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* EKSTRAKURIKULER & PRESENSI (Grid 2 Kolom) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-[11px] sm:text-xs">
          {/* Ekstrakurikuler */}
          <div>
            <table className="w-full border-collapse border border-black">
              <thead>
                <tr className="bg-slate-100 text-center font-bold">
                  <th className="border border-black p-1.5 w-8">No</th>
                  <th className="border border-black p-1.5 text-left">Kegiatan Ekstrakurikuler</th>
                  <th className="border border-black p-1.5 w-24">Predikat</th>
                  <th className="border border-black p-1.5 text-left">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {(meta.ekstrakurikuler || []).map((ek, i) => (
                  <tr key={ek.id || i}>
                    <td className="border border-black p-1.5 text-center">{i + 1}</td>
                    <td className="border border-black p-1.5 font-semibold">{ek.namaKegiatan}</td>
                    <td className="border border-black p-1.5 text-center font-bold">{ek.predikat}</td>
                    <td className="border border-black p-1.5 text-[10px] leading-tight">{ek.keterangan}</td>
                  </tr>
                ))}
                {(!meta.ekstrakurikuler || meta.ekstrakurikuler.length === 0) && (
                  <tr>
                    <td colSpan={4} className="border border-black p-2 text-center text-slate-400 italic">
                      -
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Ketidakhadiran */}
          <div>
            <table className="w-full border-collapse border border-black">
              <thead>
                <tr className="bg-slate-100 font-bold">
                  <th colSpan={2} className="border border-black p-1.5 text-center">
                    Ketidakhadiran
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-black p-1.5 font-medium">Sakit</td>
                  <td className="border border-black p-1.5 text-center font-bold w-20">
                    {meta.attendance?.sakit || 0} hari
                  </td>
                </tr>
                <tr>
                  <td className="border border-black p-1.5 font-medium">Izin</td>
                  <td className="border border-black p-1.5 text-center font-bold">
                    {meta.attendance?.izin || 0} hari
                  </td>
                </tr>
                <tr>
                  <td className="border border-black p-1.5 font-medium">Tanpa Keterangan</td>
                  <td className="border border-black p-1.5 text-center font-bold">
                    {meta.attendance?.tanpaKeterangan || 0} hari
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* CATATAN WALI KELAS */}
        <div className="border border-black p-3 mb-4 text-[11px] sm:text-xs">
          <div className="font-bold underline mb-1">Catatan Wali Kelas:</div>
          <div className="italic leading-relaxed">
            "{meta.catatanWaliKelas || 'Tingkatkan terus semangat belajar dan pertahankan akhlak terpuji.'}"
          </div>
        </div>

        {/* KEPUTUSAN KENAIKAN KELAS (Khusus Semester 2 Genap) */}
        {selectedSemester === '2' && (
          <div className="border border-black p-3 mb-5 text-[11px] sm:text-xs">
            <div className="font-bold mb-1">Keputusan Akhir Tahun Ajaran:</div>
            <div className="leading-relaxed">
              Berdasarkan pencapaian seluruh tujuan pembelajaran pada Tahun Ajaran {selectedTahunAjaran}, peserta didik dinyatakan:
              <div className="mt-1 font-bold text-sm">
                {student.kelas === 6 ? (
                  <span>[ ✓ ] LULUS DARI SATUAN PENDIDIKAN {(db.school.nama || 'SEKOLAH').toUpperCase()}</span>
                ) : (
                  <span>
                    [ ✓ ] NAIK KE KELAS {student.kelas + 1} ({getFase(student.kelas + 1)})
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* KOLOM TANDA TANGAN (Tiga Kolom Resmi) */}
        <div className="mt-6 text-[11px] sm:text-xs break-inside-avoid">
          <div className="flex justify-end mb-2">
            <span>{titimangsa}</span>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            {/* Orang Tua / Wali */}
            <div className="flex flex-col justify-between h-28">
              <div>
                <span>Mengetahui,</span>
                <div className="font-semibold">Orang Tua / Wali Siswa,</div>
              </div>
              <div className="font-bold underline">
                ...............................................
              </div>
            </div>

            {/* Wali Kelas */}
            <div className="flex flex-col justify-between h-28">
              <div>
                <span>Wali Kelas {student.kelas},</span>
              </div>
              <div>
                <div className="font-bold underline">
                  {homeroomTeacher?.nama || '(Wali Kelas Belum Diatur)'}
                </div>
                <div className="text-[10px] font-mono mt-0.5">
                  {homeroomTeacher?.nip ? `NIP. ${homeroomTeacher.nip}` : 'NIP. -'}
                </div>
              </div>
            </div>

            {/* Kepala Sekolah */}
            <div className="flex flex-col justify-between h-28">
              <div>
                <span>Mengetahui,</span>
                <div className="font-semibold">
                  Kepala Sekolah {db.school.nama || ''},
                </div>
              </div>
              <div>
                <div className="font-bold underline">{headmaster}</div>
                <div className="text-[10px] font-mono mt-0.5">
                  {db.school.nipKepalaSekolah ? `NIP. ${db.school.nipKepalaSekolah}` : 'NIP. -'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Controls: Class, Semester, and Actions (hidden on print) */}
      <div className="no-print bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <span>Cetak & Pratinjau Rapor Digital {db.school.nama || 'Sekolah'}</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Format standar Kurikulum Merdeka Sekolah Dasar Kemendikbudristek Tahun Ajaran {selectedTahunAjaran}.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditMetaOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition"
            >
              <Edit3 className="w-3.5 h-3.5 text-blue-600" />
              <span>Atur Catatan & Presensi</span>
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>{printMode === 'single' ? 'Cetak Rapor Ini (PDF)' : `Cetak Seluruh Kelas (${classStudents.length})`}</span>
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          {/* Kelas */}
          <div>
            <label className="block font-bold text-slate-600 mb-1">Pilih Kelas:</label>
            <select
              value={selectedKelas}
              onChange={(e) => setSelectedKelas(Number(e.target.value))}
              className="w-full py-2 px-3 rounded-xl border border-slate-300 font-bold text-slate-900 bg-slate-50"
            >
              {[1, 2, 3, 4, 5, 6].map((k) => (
                <option key={k} value={k}>
                  Kelas {k} ({db.students.filter((s) => s.kelas === k).length} Siswa)
                </option>
              ))}
            </select>
          </div>

          {/* Semester */}
          <div>
            <label className="block font-bold text-slate-600 mb-1">Semester:</label>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value as '1' | '2')}
              className="w-full py-2 px-3 rounded-xl border border-slate-300 font-bold text-slate-900 bg-slate-50"
            >
              <option value="1">Semester 1 (Ganjil)</option>
              <option value="2">Semester 2 (Genap)</option>
            </select>
          </div>

          {/* Mode cetak */}
          <div>
            <label className="block font-bold text-slate-600 mb-1">Mode Tampilan:</label>
            <div className="flex items-center bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => setPrintMode('single')}
                className={`flex-1 py-1 px-2 rounded-lg font-bold text-xs transition ${
                  printMode === 'single' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600'
                }`}
              >
                Siswa Tunggal
              </button>
              <button
                onClick={() => setPrintMode('bulk')}
                className={`flex-1 py-1 px-2 rounded-lg font-bold text-xs transition ${
                  printMode === 'bulk' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600'
                }`}
              >
                Semua Siswa
              </button>
            </div>
          </div>

          {/* Siswa selector (if single) */}
          {printMode === 'single' && (
            <div>
              <label className="block font-bold text-slate-600 mb-1">Pilih Peserta Didik:</label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full py-2 px-3 rounded-xl border border-slate-300 font-bold text-slate-900 bg-white"
              >
                {classStudents.map((std) => (
                  <option key={std.id} value={std.id}>
                    {std.nama} (NISN: {std.nisn})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Rapor Sheet Display Area */}
      <div className="space-y-8">
        {printMode === 'single' ? (
          currentStudent ? (
            renderRaporSheet(currentStudent)
          ) : (
            <div className="bg-white p-12 text-center rounded-2xl border text-slate-400">
              Tidak ada data siswa di Kelas {selectedKelas}.
            </div>
          )
        ) : (
          classStudents.map((std) => renderRaporSheet(std))
        )}
      </div>

      {/* Edit Catatan Wali Kelas, Presensi & Ekstrakurikuler Modal */}
      {isEditMetaOpen && currentStudent && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-2xs">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200 animate-scale-up max-h-[90vh] flex flex-col text-xs">
            <div className="bg-gradient-to-r from-blue-700 to-blue-600 px-6 py-4 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-base">Atur Catatan & Kehadiran Rapor</h3>
                <p className="text-xs text-blue-100">{currentStudent.nama} (Kelas {selectedKelas})</p>
              </div>
              <button onClick={() => setIsEditMetaOpen(false)} className="text-blue-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMeta} className="p-6 overflow-y-auto space-y-4 flex-1">
              {/* Presensi */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Ketidakhadiran (Hari)
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <span className="text-[11px] text-slate-500 block mb-0.5">Sakit:</span>
                    <input
                      type="number"
                      min={0}
                      value={metaForm.attendance.sakit}
                      onChange={(e) =>
                        setMetaForm({
                          ...metaForm,
                          attendance: {
                            ...metaForm.attendance,
                            sakit: Number(e.target.value),
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-300 font-bold text-center"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block mb-0.5">Izin:</span>
                    <input
                      type="number"
                      min={0}
                      value={metaForm.attendance.izin}
                      onChange={(e) =>
                        setMetaForm({
                          ...metaForm,
                          attendance: {
                            ...metaForm.attendance,
                            izin: Number(e.target.value),
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-300 font-bold text-center"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block mb-0.5">Alpa:</span>
                    <input
                      type="number"
                      min={0}
                      value={metaForm.attendance.tanpaKeterangan}
                      onChange={(e) =>
                        setMetaForm({
                          ...metaForm,
                          attendance: {
                            ...metaForm.attendance,
                            tanpaKeterangan: Number(e.target.value),
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-300 font-bold text-center"
                    />
                  </div>
                </div>
              </div>

              {/* Catatan Wali Kelas */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Catatan & Pesan Pembinaan Wali Kelas
                </label>
                <textarea
                  rows={3}
                  value={metaForm.catatanWaliKelas}
                  onChange={(e) =>
                    setMetaForm({ ...metaForm, catatanWaliKelas: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-hidden"
                  placeholder="Tulis pesan motivasi atau apresiasi perkembangan belajar..."
                />
              </div>

              {/* Ekstrakurikuler */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Ekstrakurikuler Pramuka / Wajib
                </label>
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={metaForm.ekstrakurikuler[0]?.namaKegiatan || 'Pramuka'}
                      onChange={(e) => {
                        const copy = [...metaForm.ekstrakurikuler];
                        if (copy[0]) copy[0].namaKegiatan = e.target.value;
                        setMetaForm({ ...metaForm, ekstrakurikuler: copy });
                      }}
                      placeholder="Nama Kegiatan"
                      className="px-3 py-1.5 rounded-xl border border-slate-300"
                    />
                    <select
                      value={metaForm.ekstrakurikuler[0]?.predikat || 'Sangat Baik'}
                      onChange={(e) => {
                        const copy = [...metaForm.ekstrakurikuler];
                        if (copy[0]) copy[0].predikat = e.target.value as any;
                        setMetaForm({ ...metaForm, ekstrakurikuler: copy });
                      }}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 font-bold"
                    >
                      <option value="Sangat Baik">Sangat Baik</option>
                      <option value="Baik">Baik</option>
                      <option value="Cukup">Cukup</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={metaForm.ekstrakurikuler[0]?.keterangan || ''}
                    onChange={(e) => {
                      const copy = [...metaForm.ekstrakurikuler];
                      if (copy[0]) copy[0].keterangan = e.target.value;
                      setMetaForm({ ...metaForm, ekstrakurikuler: copy });
                    }}
                    placeholder="Keterangan keaktifan..."
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              {/* Keputusan Kenaikan Kelas (Semester 2) */}
              {selectedSemester === '2' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Keputusan Kenaikan / Kelulusan
                  </label>
                  <select
                    value={metaForm.statusKenaikan || 'Naik ke Kelas '}
                    onChange={(e) =>
                      setMetaForm({ ...metaForm, statusKenaikan: e.target.value as any })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-900"
                  >
                    {selectedKelas < 6 ? (
                      <>
                        <option value="Naik ke Kelas ">Naik ke Kelas {selectedKelas + 1}</option>
                        <option value="Tinggal di Kelas ">Tinggal di Kelas {selectedKelas}</option>
                      </>
                    ) : (
                      <>
                        <option value="Lulus dari Satuan Pendidikan">
                          Lulus dari Satuan Pendidikan
                        </option>
                        <option value="Belum Ditentukan">Belum Lulus</option>
                      </>
                    )}
                  </select>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsEditMetaOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md transition disabled:opacity-50"
                >
                  {isSaving ? 'Menyimpan...' : 'Simpan Data Rapor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
