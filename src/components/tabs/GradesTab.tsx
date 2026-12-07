import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { GradeRecord, LingkupMateri, TPSlotScore } from '../../types';
import {
  calculateNilaiAkhir,
  calculateRataTP,
  generateDescriptions,
  getSubjectLMs,
  validateScore,
} from '../../utils/gradeCalculation';
import { downloadGradeTemplate, exportGradesToExcel, parseExcelFile } from '../../utils/excel';
import {
  Calculator,
  Save,
  Search,
  Download,
  Upload,
  AlertCircle,
  RefreshCw,
  FileSpreadsheet,
  BookOpen,
} from 'lucide-react';

export const GradesTab: React.FC = () => {
  const {
    db,
    selectedKelas,
    setSelectedKelas,
    selectedSemester,
    setSelectedSemester,
    selectedTahunAjaran,
    saveBatchGrades,
    isSaving,
    addToast,
  } = useApp();

  // Filter applicable subjects for the selected class
  const applicableSubjects = db.subjects.filter((s) => s.kelasTarget.includes(selectedKelas));
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    applicableSubjects[0]?.id || ''
  );

  useEffect(() => {
    if (!applicableSubjects.some((s) => s.id === selectedSubjectId)) {
      if (applicableSubjects.length > 0) {
        setSelectedSubjectId(applicableSubjects[0].id);
      }
    }
  }, [selectedKelas, db.subjects]);

  const currentSubject = db.subjects.find((s) => s.id === selectedSubjectId);
  const classStudents = db.students.filter((s) => s.kelas === selectedKelas);

  // Active Lingkup Materi / Tujuan Pembelajaran per class & semester
  const activeLMs: LingkupMateri[] = getSubjectLMs(
    currentSubject,
    selectedKelas,
    selectedSemester
  );

  // Local working state of grades for instant typing and responsive formula calculations
  const [localGrades, setLocalGrades] = useState<Record<string, GradeRecord>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [filterMissing, setFilterMissing] = useState(false);
  const [showTpList, setShowTpList] = useState(false);

  // Populate local working state when subject, class, semester, or DB changes
  useEffect(() => {
    if (!currentSubject) return;

    const map: Record<string, GradeRecord> = {};
    for (const std of classStudents) {
      const rec = db.grades.find(
        (g) =>
          g.studentId === std.id &&
          g.subjectId === currentSubject.id &&
          g.semester === selectedSemester &&
          g.tahunAjaran === selectedTahunAjaran
      );

      if (rec) {
        // Ensure all active LMs have slots, with positional fallback for legacy tpIds
        const hasMatchingTpId = rec.tpScores.some((s) =>
          activeLMs.some((lm) => lm.id === s.tpId)
        );
        const tpScores: TPSlotScore[] = activeLMs.map((lm, idx) => {
          const slot = hasMatchingTpId
            ? rec.tpScores.find((s) => s.tpId === lm.id)
            : rec.tpScores[idx];
          return {
            tpId: lm.id,
            score: slot ? slot.score : null,
          };
        });
        map[std.id] = { ...rec, tpScores };
      } else {
        // Create blank grade record
        const tpScores: TPSlotScore[] = activeLMs.map((lm) => ({
          tpId: lm.id,
          score: null,
        }));
        map[std.id] = {
          id: `grd-${std.id}-${currentSubject.id}-${selectedSemester}`,
          studentId: std.id,
          tahunAjaran: selectedTahunAjaran,
          semester: selectedSemester,
          kelas: selectedKelas,
          subjectId: currentSubject.id,
          tpScores,
          rataTp: null,
          sasScore: null,
          nilaiAkhir: null,
          deskripsiTinggi: '',
          deskripsiRendah: '',
          statusLengkap: false,
          updatedAt: new Date().toISOString(),
        };
      }
    }
    setLocalGrades(map);
    setHasUnsavedChanges(false);
  }, [selectedKelas, selectedSemester, selectedTahunAjaran, selectedSubjectId, db.grades, db.subjects]);

  // Handle score change for Formatif TP
  const handleScoreChange = (
    studentId: string,
    tpId: string,
    rawVal: string
  ) => {
    const scoreVal = validateScore(rawVal);
    const prev = localGrades[studentId];
    if (!prev) return;

    const newTpScores = prev.tpScores.map((slot) =>
      slot.tpId === tpId ? { ...slot, score: scoreVal } : slot
    );

    const rataTp = calculateRataTP(newTpScores);
    const nilaiAkhir = calculateNilaiAkhir(rataTp, prev.sasScore, db.rules);
    const { deskripsiTinggi, deskripsiRendah } = generateDescriptions(
      newTpScores,
      activeLMs,
      currentSubject?.kktp || 75
    );

    const isComplete =
      newTpScores.every((s) => s.score !== null) && prev.sasScore !== null;

    setLocalGrades((prevMap) => ({
      ...prevMap,
      [studentId]: {
        ...prev,
        tpScores: newTpScores,
        rataTp,
        nilaiAkhir,
        deskripsiTinggi: prev.deskripsiTinggi || deskripsiTinggi,
        deskripsiRendah: prev.deskripsiRendah || deskripsiRendah,
        statusLengkap: isComplete,
        updatedAt: new Date().toISOString(),
      },
    }));
    setHasUnsavedChanges(true);
  };

  // Handle SAS change
  const handleSASChange = (studentId: string, rawVal: string) => {
    const sasScore = validateScore(rawVal);
    const prev = localGrades[studentId];
    if (!prev) return;

    const nilaiAkhir = calculateNilaiAkhir(prev.rataTp, sasScore, db.rules);
    const isComplete =
      prev.tpScores.every((s) => s.score !== null) && sasScore !== null;

    setLocalGrades((prevMap) => ({
      ...prevMap,
      [studentId]: {
        ...prev,
        sasScore,
        nilaiAkhir,
        statusLengkap: isComplete,
        updatedAt: new Date().toISOString(),
      },
    }));
    setHasUnsavedChanges(true);
  };

  // Handle Description custom tweak
  const handleDescriptionChange = (
    studentId: string,
    field: 'deskripsiTinggi' | 'deskripsiRendah',
    val: string
  ) => {
    setLocalGrades((prevMap) => {
      const prev = prevMap[studentId];
      if (!prev) return prevMap;
      return {
        ...prevMap,
        [studentId]: {
          ...prev,
          [field]: val,
          updatedAt: new Date().toISOString(),
        },
      };
    });
    setHasUnsavedChanges(true);
  };

  // Save all grades
  const handleSaveAll = async () => {
    const list = Object.values(localGrades);
    if (list.length === 0) return;

    const ok = await saveBatchGrades(list);
    if (ok) {
      setHasUnsavedChanges(false);
    }
  };

  // Auto-generate fresh descriptions for all students in current subject
  const handleRegenerateAllDescriptions = () => {
    setLocalGrades((prevMap) => {
      const updated: Record<string, GradeRecord> = {};
      for (const [sid, rec] of Object.entries(prevMap)) {
        const { deskripsiTinggi, deskripsiRendah } = generateDescriptions(
          rec.tpScores,
          activeLMs,
          currentSubject?.kktp || 75
        );
        updated[sid] = {
          ...rec,
          deskripsiTinggi,
          deskripsiRendah,
        };
      }
      return updated;
    });
    setHasUnsavedChanges(true);
    addToast('info', 'Deskripsi capaian seluruh siswa berhasil di-generate ulang sesuai nilai.');
  };

  // Quick Excel import for this subject
  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const parsed = await parseExcelFile(file);
      const rows = parsed.data;

      if (!rows || rows.length === 0) {
        addToast('error', 'File Excel kosong atau format tidak sesuai');
        return;
      }

      let matchedCount = 0;
      setLocalGrades((prevMap) => {
        const updated = { ...prevMap };

        for (const row of rows) {
          const nisn = String(row['NISN Siswa'] || row['NISN'] || row['nisn'] || '').trim();
          const targetStudent = classStudents.find((s) => s.nisn === nisn);
          if (!targetStudent) continue;

          const rec = updated[targetStudent.id];
          if (!rec) continue;

          const newTpScores = rec.tpScores.map((slot, idx) => {
            const lm = activeLMs[idx];
            const label = lm?.elemen || lm?.judul;
            const possibleCols = [
              lm?.kode ? `${lm.kode} (${label})` : '',
              lm?.kode ? `Nilai ${lm.kode}` : '',
              lm?.kode || '',
              `Nilai LM${idx + 1}`,
              `LM${idx + 1}`,
              `TP${idx + 1}`,
              `LM ${idx + 1}`,
              lm ? `LM${idx + 1} (${lm.judul})` : '',
            ].filter(Boolean);

            let val: any = undefined;
            for (const c of possibleCols) {
              if (row[c] !== undefined && row[c] !== '') {
                val = row[c];
                break;
              }
            }
            if (val === undefined && lm?.kode) {
              const matchingKey = Object.keys(row).find((k) =>
                k.toUpperCase().startsWith(lm.kode.toUpperCase())
              );
              if (matchingKey && row[matchingKey] !== '') {
                val = row[matchingKey];
              }
            }
            return {
              tpId: slot.tpId,
              score: val !== undefined ? validateScore(val) : slot.score,
            };
          });

          const rawSas =
            row['Nilai Sumatif Akhir Semester'] ||
            row['Sumatif Akhir Semester (SAS)'] ||
            row['SAS'] ||
            row['Nilai SAS'];
          const sasScore = rawSas !== undefined ? validateScore(rawSas) : rec.sasScore;

          const rataTp = calculateRataTP(newTpScores);
          const nilaiAkhir = calculateNilaiAkhir(rataTp, sasScore, db.rules);
          const { deskripsiTinggi, deskripsiRendah } = generateDescriptions(
            newTpScores,
            activeLMs,
            currentSubject?.kktp || 75
          );

          updated[targetStudent.id] = {
            ...rec,
            tpScores: newTpScores,
            rataTp,
            sasScore,
            nilaiAkhir,
            deskripsiTinggi: String(row['Deskripsi Capaian Tertinggi'] || deskripsiTinggi),
            deskripsiRendah: String(row['Deskripsi Perlu Peningkatan'] || deskripsiRendah),
            statusLengkap: newTpScores.every((s) => s.score !== null) && sasScore !== null,
          };
          matchedCount++;
        }
        return updated;
      });

      setHasUnsavedChanges(true);
      addToast('success', `Berhasil memuat nilai untuk ${matchedCount} siswa dari Excel.`);
    } catch (err: any) {
      addToast('error', `Gagal membaca file: ${err.message}`);
    }
  };

  const filteredStudents = classStudents.filter((std) => {
    const matchSearch =
      std.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      std.nisn.includes(searchTerm);

    if (filterMissing) {
      const rec = localGrades[std.id];
      const isMissing = !rec || !rec.statusLengkap || rec.nilaiAkhir === null;
      return matchSearch && isMissing;
    }
    return matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Header & Navigation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-blue-600" />
            <span>Penginputan & Pengolahan Nilai Kurikulum Merdeka</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Hitung otomatis Formatif Lingkup Materi, SAS, Nilai Akhir (Bobot: {db.rules.bobotTP}% LM + {db.rules.bobotSAS}% SAS), dan narasi capaian rapor.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasUnsavedChanges && (
            <span className="text-xs font-bold text-amber-600 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl flex items-center gap-1.5 animate-pulse">
              <AlertCircle className="w-4 h-4" />
              <span>Ada perubahan belum disimpan!</span>
            </span>
          )}

          <button
            onClick={handleSaveAll}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition active:scale-95 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Menyimpan...' : 'Simpan Semua Nilai'}</span>
          </button>
        </div>
      </div>

      {/* Selectors Bar: Kelas, Semester, and Mapel */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Kelas Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">1. Pilih Kelas</label>
            <div className="grid grid-cols-6 gap-1">
              {[1, 2, 3, 4, 5, 6].map((k) => (
                <button
                  key={k}
                  onClick={() => setSelectedKelas(k)}
                  className={`py-2 text-xs font-black rounded-xl transition ${
                    selectedKelas === k
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>

          {/* Semester Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">2. Pilih Semester</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setSelectedSemester('1')}
                className={`py-2 px-3 text-xs font-bold rounded-xl transition ${
                  selectedSemester === '1'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                Semester 1 (Ganjil)
              </button>
              <button
                onClick={() => setSelectedSemester('2')}
                className={`py-2 px-3 text-xs font-bold rounded-xl transition ${
                  selectedSemester === '2'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                Semester 2 (Genap)
              </button>
            </div>
          </div>

          {/* Mapel Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">3. Mata Pelajaran</label>
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="w-full py-2 px-3 rounded-xl border border-slate-300 font-bold text-xs text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 outline-hidden"
            >
              {applicableSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama} ({s.kode})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Toolbar: Search, Missing Filter, Template & Excel Import */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Cari nama atau NISN..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="text-xs text-slate-800 outline-hidden bg-transparent w-full"
              />
            </div>

            <button
              onClick={() => setFilterMissing(!filterMissing)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
                filterMissing
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Nilai Belum Lengkap</span>
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowTpList(!showTpList)}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1 transition ${
                showTpList
                  ? 'bg-blue-50 border-blue-300 text-blue-700 font-bold'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
              title="Tampilkan rincian Kode TP, Elemen CP, dan Kalimat Tujuan Pembelajaran kelas ini"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-600" />
              <span>Daftar TP ({activeLMs.length})</span>
            </button>

            <button
              onClick={handleRegenerateAllDescriptions}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center gap-1 transition"
              title="Perbarui otomatis narasi deskripsi sesuai nilai terbaru"
            >
              <RefreshCw className="w-3.5 h-3.5 text-blue-600" />
              <span>Auto Deskripsi</span>
            </button>

            {currentSubject && (
              <>
                <button
                  onClick={() =>
                    downloadGradeTemplate(classStudents, currentSubject, selectedKelas, selectedSemester)
                  }
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center gap-1 transition"
                  title="Unduh format template Excel untuk diisi offline"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Template Excel</span>
                </button>

                <label className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center gap-1 cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5 text-blue-600" />
                  <span>Impor Excel</span>
                  <input
                    type="file"
                    accept=".xlsx,.csv,.xlsm"
                    onChange={handleFileImport}
                    className="hidden"
                  />
                </label>

                <button
                  onClick={() =>
                    exportGradesToExcel(
                      db.grades,
                      db.students,
                      db.subjects,
                      selectedKelas,
                      selectedSemester,
                      selectedTahunAjaran,
                      db.school.nama
                    )
                  }
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center gap-1 transition"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-purple-600" />
                  <span>Rekap Kelas</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Collapsible TP / CP Reference Drawer */}
        {showTpList && currentSubject && (
          <div className="pt-3 border-t border-slate-100">
            <div className="bg-blue-50/60 border border-blue-200/80 rounded-xl p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-black text-blue-900">
                  Bank TP Kelas {selectedKelas} • Semester {selectedSemester} — {currentSubject.nama}
                </span>
                {currentSubject.acuanCp && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white text-blue-700 border border-blue-200">
                    {currentSubject.acuanCp}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {activeLMs.map((lm) => (
                  <div
                    key={lm.id}
                    className="bg-white rounded-lg border border-blue-100 px-3 py-2 text-[11px]"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-black text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded text-[10px]">
                        {lm.kode}
                      </span>
                      <span className="font-bold text-slate-700">{lm.elemen || lm.judul}</span>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{lm.capaian}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Grade Matrix Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="table-responsive">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                <th className="py-3 px-3 w-10 text-center">No</th>
                <th className="py-3 px-4 min-w-[180px]">Nama Siswa & NISN</th>
                {activeLMs.map((lm, idx) => (
                  <th key={lm.id} className="py-3 px-2 text-center min-w-[88px]">
                    <div className="font-extrabold text-blue-700 font-mono text-[11px]">
                      {lm.kode || `TP ${idx + 1}`}
                    </div>
                    <div
                      className="text-[10px] text-slate-500 font-normal line-clamp-1"
                      title={`${lm.elemen || lm.judul}: ${lm.capaian}`}
                    >
                      {lm.elemen || lm.judul}
                    </div>
                  </th>
                ))}
                <th className="py-3 px-2 text-center w-20 bg-blue-50/50">
                  <div className="font-extrabold text-blue-900">Rata LM</div>
                  <div className="text-[9px] text-blue-500 font-normal">({db.rules.bobotTP}%)</div>
                </th>
                <th className="py-3 px-2 text-center w-20 bg-indigo-50/50">
                  <div className="font-extrabold text-indigo-900">SAS</div>
                  <div className="text-[9px] text-indigo-500 font-normal">({db.rules.bobotSAS}%)</div>
                </th>
                <th className="py-3 px-2 text-center w-20 bg-emerald-50">
                  <div className="font-black text-emerald-900">NA</div>
                  <div className="text-[9px] text-emerald-600 font-bold">Rapor</div>
                </th>
                <th className="py-3 px-4 min-w-[280px]">Capaian Kompetensi Tertinggi & Terendah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map((std, idx) => {
                const rec = localGrades[std.id];
                if (!rec) return null;

                const isComplete = rec.statusLengkap;

                return (
                  <tr
                    key={std.id}
                    className={`hover:bg-slate-50/80 transition ${
                      !isComplete ? 'bg-amber-50/20' : ''
                    }`}
                  >
                    <td className="py-3 px-3 text-center text-slate-400 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{std.nama}</div>
                      <div className="text-[10px] text-slate-400 font-mono">NISN: {std.nisn}</div>
                    </td>

                    {/* Formative TP scores */}
                    {activeLMs.map((lm) => {
                      const slot = rec.tpScores.find((s) => s.tpId === lm.id);
                      const val = slot?.score !== null && slot?.score !== undefined ? slot.score : '';

                      return (
                        <td key={lm.id} className="py-2 px-2 text-center">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            placeholder="-"
                            value={val}
                            onChange={(e) => handleScoreChange(std.id, lm.id, e.target.value)}
                            className="w-14 text-center py-1.5 px-1 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-hidden font-bold text-xs"
                          />
                        </td>
                      );
                    })}

                    {/* Rata-Rata Formatif */}
                    <td className="py-3 px-2 text-center bg-blue-50/30 font-bold text-blue-900">
                      {rec.rataTp ?? <span className="text-slate-300">-</span>}
                    </td>

                    {/* SAS Score */}
                    <td className="py-2 px-2 text-center bg-indigo-50/30">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="-"
                        value={rec.sasScore !== null && rec.sasScore !== undefined ? rec.sasScore : ''}
                        onChange={(e) => handleSASChange(std.id, e.target.value)}
                        className="w-14 text-center py-1.5 px-1 rounded-lg border border-indigo-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-hidden font-bold text-xs text-indigo-950"
                      />
                    </td>

                    {/* Nilai Akhir */}
                    <td className="py-3 px-2 text-center bg-emerald-50">
                      <span
                        className={`text-sm font-black ${
                          rec.nilaiAkhir !== null
                            ? rec.nilaiAkhir >= (currentSubject?.kktp || 75)
                              ? 'text-emerald-700'
                              : 'text-amber-700'
                            : 'text-slate-300'
                        }`}
                      >
                        {rec.nilaiAkhir ?? '-'}
                      </span>
                    </td>

                    {/* Deskripsi Capaian */}
                    <td className="py-2 px-4 space-y-1.5">
                      <div>
                        <span className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-wide block">
                          Capaian Tertinggi:
                        </span>
                        <input
                          type="text"
                          value={rec.deskripsiTinggi}
                          onChange={(e) =>
                            handleDescriptionChange(std.id, 'deskripsiTinggi', e.target.value)
                          }
                          placeholder="Auto-generate dari LM tertinggi..."
                          className="w-full text-[11px] text-slate-800 bg-emerald-50/40 border border-emerald-200/80 rounded-lg px-2 py-1 outline-hidden focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wide block">
                          Perlu Peningkatan:
                        </span>
                        <input
                          type="text"
                          value={rec.deskripsiRendah}
                          onChange={(e) =>
                            handleDescriptionChange(std.id, 'deskripsiRendah', e.target.value)
                          }
                          placeholder="Auto-generate dari LM terendah..."
                          className="w-full text-[11px] text-slate-800 bg-amber-50/40 border border-amber-200/80 rounded-lg px-2 py-1 outline-hidden focus:ring-1 focus:ring-amber-500"
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={6 + activeLMs.length} className="py-12 text-center text-slate-400">
                    Tidak ada siswa di Kelas {selectedKelas} atau sesuai filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
