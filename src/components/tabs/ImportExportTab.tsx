import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  downloadStudentTemplate,
  exportFullBackupJSON,
  exportGradesToExcel,
  exportStudentsToExcel,
  exportTeachersToExcel,
  importStudentsFromRows,
  parseExcelFile,
} from '../../utils/excel';
import {
  FileSpreadsheet,
  Upload,
  Download,
  Database,
  CheckCircle,
  AlertCircle,
  FileText,
  RefreshCw,
  HelpCircle,
  Layers,
  Trash2,
} from 'lucide-react';
import { ClearDataModal } from '../ClearDataModal';

export const ImportExportTab: React.FC = () => {
  const {
    db,
    importStudentsBatch,
    restoreDatabase,
    resetDatabase,
    selectedKelas,
    selectedSemester,
    selectedTahunAjaran,
    addToast,
    isSaving,
  } = useApp();

  // Excel Import state
  const [importedFileInfo, setImportedFileInfo] = useState<{
    fileName: string;
    sheetNames: string[];
    selectedSheet: string;
    sheets: Record<string, any[]>;
    previewRows: any[];
  } | null>(null);

  const [importSummary, setImportSummary] = useState<{
    addedCount: number;
    updatedCount: number;
    errors: string[];
  } | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);

  // File selection handler
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsProcessing(true);
      const parsed = await parseExcelFile(file);
      const firstSheet = parsed.sheetNames[0] || '';
      const preview = parsed.sheets[firstSheet] || [];

      setImportedFileInfo({
        fileName: file.name,
        sheetNames: parsed.sheetNames,
        selectedSheet: firstSheet,
        sheets: parsed.sheets,
        previewRows: preview.slice(0, 5),
      });
      setImportSummary(null);
      setIsProcessing(false);
      addToast('info', `File "${file.name}" berhasil dibaca. Terdapat ${parsed.sheetNames.length} sheet.`);
    } catch (err: any) {
      setIsProcessing(false);
      addToast('error', `Gagal membaca file Excel/CSV: ${err.message}`);
    }
  };

  const handleSheetChange = (sheetName: string) => {
    if (!importedFileInfo) return;
    const preview = importedFileInfo.sheets[sheetName] || [];
    setImportedFileInfo({
      ...importedFileInfo,
      selectedSheet: sheetName,
      previewRows: preview.slice(0, 5),
    });
  };

  // Execute student import
  const handleExecuteStudentImport = async () => {
    if (!importedFileInfo) return;
    const targetRows = importedFileInfo.sheets[importedFileInfo.selectedSheet] || [];
    if (targetRows.length === 0) {
      addToast('error', 'Sheet yang dipilih tidak memiliki baris data!');
      return;
    }

    setIsProcessing(true);
    const defaultLoc = [db.school.desa, db.school.kecamatan, db.school.kabupaten]
      .filter(Boolean)
      .join(', ');
    const result = importStudentsFromRows(targetRows, db.students, {
      tempatLahir: db.school.kabupaten || '-',
      alamat: defaultLoc || db.school.alamat || '-',
    });

    if (result.added.length > 0 || result.updated.length > 0) {
      await importStudentsBatch([...result.added, ...result.updated]);
    }

    setImportSummary({
      addedCount: result.added.length,
      updatedCount: result.updated.length,
      errors: result.errors,
    });
    setIsProcessing(false);
  };

  // Restore DB from uploaded JSON backup
  const handleRestoreJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (!parsed.school || !Array.isArray(parsed.students)) {
          addToast('error', 'Format file cadangan tidak sesuai!');
          return;
        }

        await restoreDatabase(parsed);
      } catch (err: any) {
        addToast('error', `Gagal membaca file cadangan JSON: ${err.message}`);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-blue-600" />
          <span>Pusat Impor & Ekspor Data (Excel, CSV, & Cadangan Sistem)</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Dukungan impor file Excel (.xlsx), CSV, dan referensi XLSM dengan pencocokan kolom otomatis, unduh template, dan ekspor data resmi {db.school.nama || 'Sekolah Dasar'}.
        </p>
      </div>

      {/* Grid: 1. Impor Excel/CSV & 2. Unduh Template */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Impor Section */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Upload className="w-4 h-4 text-blue-600" />
              <span>1. Impor Data dari Excel / CSV / XLSM</span>
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">
              Auto-Mapping
            </span>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            Pilih file Excel (.xlsx, .csv, .xlsm) dari komputer atau HP Android Anda. Sistem akan membaca kolom NISN, Nama, Kelas, dan identitas siswa secara otomatis.
          </p>

          <label className="border-2 border-dashed border-blue-200 hover:border-blue-500 bg-blue-50/40 hover:bg-blue-50/80 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition">
            <Upload className="w-8 h-8 text-blue-600 mb-2 animate-bounce" />
            <span className="text-xs font-bold text-slate-800">
              Pilih File Excel / CSV / XLSM
            </span>
            <span className="text-[11px] text-slate-400 mt-0.5">
              Klik atau ketuk di sini untuk memilih berkas
            </span>
            <input
              type="file"
              accept=".xlsx,.csv,.xlsm,.xls"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {/* If file is loaded, show sheet selection and preview */}
          {importedFileInfo && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">Berkas: {importedFileInfo.fileName}</span>
                <span className="text-slate-500 text-[11px]">
                  {importedFileInfo.sheets[importedFileInfo.selectedSheet]?.length || 0} baris
                </span>
              </div>

              {importedFileInfo.sheetNames.length > 1 && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Pilih Lembar Kerja (Sheet):
                  </label>
                  <select
                    value={importedFileInfo.selectedSheet}
                    onChange={(e) => handleSheetChange(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-bold bg-white"
                  >
                    {importedFileInfo.sheetNames.map((s) => (
                      <option key={s} value={s}>
                        Sheet: {s} ({importedFileInfo.sheets[s]?.length || 0} baris)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Preview 3-5 rows */}
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Pratinjau Data Sumber (5 Baris Pertama):
                </span>
                <div className="table-responsive bg-white rounded-lg border border-slate-200 max-h-40 overflow-y-auto">
                  <table className="w-full text-[10px] text-left">
                    <thead className="bg-slate-100 font-bold">
                      <tr>
                        {Object.keys(importedFileInfo.previewRows[0] || {}).slice(0, 5).map((col) => (
                          <th key={col} className="p-1.5 border-b">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {importedFileInfo.previewRows.map((row, i) => (
                        <tr key={i} className="border-b last:border-none">
                          {Object.keys(importedFileInfo.previewRows[0] || {}).slice(0, 5).map((col) => (
                            <td key={col} className="p-1.5 text-slate-700">{row[col]}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <button
                onClick={handleExecuteStudentImport}
                disabled={isProcessing || isSaving}
                className="w-full py-2.5 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md transition flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                <span>
                  {isProcessing ? 'Memproses Data...' : 'Mulai Masukkan Data ke Sistem'}
                </span>
              </button>
            </div>
          )}

          {/* Import Summary Result */}
          {importSummary && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-2">
              <div className="font-bold flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Laporan Hasil Impor:</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                <li><strong>{importSummary.addedCount}</strong> data baru berhasil ditambahkan</li>
                <li><strong>{importSummary.updatedCount}</strong> data lama berhasil diperbarui</li>
                {importSummary.errors.length > 0 && (
                  <li className="text-rose-700 font-bold">
                    {importSummary.errors.length} baris dilewati / error
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        {/* Template Unduhan Section */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Download className="w-4 h-4 text-emerald-600" />
              <span>2. Unduh Template Excel Siap Pakai</span>
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700">
              Format Standar
            </span>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            Gunakan berkas template kosong ini agar format tabel dan nama kolom cocok dengan sistem saat diimpor kembali.
          </p>

          <div className="space-y-3">
            <div className="p-4 rounded-xl border border-slate-200 hover:border-emerald-300 transition flex items-center justify-between bg-slate-50/50">
              <div>
                <div className="font-bold text-xs text-slate-900">Template Impor Data Siswa</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Berisi kolom NIS, NISN, Nama, Tanggal Lahir, Orang Tua, dan Alamat
                </div>
              </div>
              <button
                onClick={() => downloadStudentTemplate(db.school.nama, db.school.kabupaten)}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh XLSX</span>
              </button>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 transition flex items-center justify-between bg-slate-50/50">
              <div>
                <div className="font-bold text-xs text-slate-900">Ekspor Seluruh Siswa ({db.students.length})</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Unduh seluruh daftar siswa aktif {db.school.nama || 'sekolah'} saat ini
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => exportStudentsToExcel(db.students, 'csv', db.school.nama)}
                  className="px-2.5 py-1.5 rounded-xl border bg-white text-slate-700 font-semibold text-xs hover:bg-slate-50"
                >
                  CSV
                </button>
                <button
                  onClick={() => exportStudentsToExcel(db.students, 'xlsx', db.school.nama)}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>XLSX</span>
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 hover:border-indigo-300 transition flex items-center justify-between bg-slate-50/50">
              <div>
                <div className="font-bold text-xs text-slate-900">Ekspor Data Guru &amp; PTK ({db.teachers.length})</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Daftar guru kelas, wali kelas 1-6, dan guru mata pelajaran
                </div>
              </div>
              <button
                onClick={() => exportTeachersToExcel(db.teachers, 'xlsx', db.school.nama)}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh XLSX</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Cadangan & Pemulihan Sistem Lengkap */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Database className="w-4 h-4 text-purple-600" />
            <span>3. Pencadangan & Pemulihan Basis Data (Backup & Restore)</span>
          </h3>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-50 text-purple-700">
            Keamanan Data
          </span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Amankan seluruh data sekolah, guru, siswa, capaian nilai, dan pengaturan rapor dalam satu file cadangan terenkripsi ringan. Anda dapat memulihkannya kapan saja di komputer atau perangkat lain.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {/* Unduh Backup */}
          <div className="p-4 rounded-xl bg-purple-50/50 border border-purple-200/80 space-y-2 flex flex-col justify-between">
            <div>
              <span className="font-bold text-xs text-purple-900 block">Cadangkan Sekarang</span>
              <p className="text-[11px] text-purple-700 leading-relaxed mt-1">
                Unduh salinan lengkap database ke komputer atau memori HP Anda.
              </p>
            </div>
            <button
              onClick={() => exportFullBackupJSON(db)}
              className="w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs transition flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh File Cadangan</span>
            </button>
          </div>

          {/* Pulihkan Backup */}
          <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200/80 space-y-2 flex flex-col justify-between">
            <div>
              <span className="font-bold text-xs text-blue-900 block">Pulihkan dari Cadangan</span>
              <p className="text-[11px] text-blue-700 leading-relaxed mt-1">
                Unggah file JSON cadangan yang pernah Anda unduh sebelumnya.
              </p>
            </div>
            <label className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Pilih Berkas Cadangan</span>
              <input type="file" accept=".json" onChange={handleRestoreJson} className="hidden" />
            </label>
          </div>

          {/* Reset ke Awal */}
          <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/80 space-y-2 flex flex-col justify-between">
            <div>
              <span className="font-bold text-xs text-amber-900 block">Reset ke Data Bawaan</span>
              <p className="text-[11px] text-amber-700 leading-relaxed mt-1">
                Kembalikan basis data ke data awal bawaan sistem TP 2026/2027.
              </p>
            </div>
            <button
              onClick={() => setShowResetConfirm(true)}
              className="w-full py-2 rounded-xl bg-white border border-amber-300 hover:bg-amber-100 text-amber-800 font-bold text-xs transition flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Database</span>
            </button>
          </div>

          {/* Kosongkan Data Simpan */}
          <div className="p-4 rounded-xl bg-rose-50/50 border border-rose-200/80 space-y-2 flex flex-col justify-between">
            <div>
              <span className="font-bold text-xs text-rose-900 block">Kosongkan Data Simpan</span>
              <p className="text-[11px] text-rose-700 leading-relaxed mt-1">
                Hapus data simpan nilai/siswa/cache lokal dengan satu klik.
              </p>
            </div>
            <button
              onClick={() => setShowClearModal(true)}
              className="w-full py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition flex items-center justify-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Kosongkan Data Simpan</span>
            </button>
          </div>
        </div>
      </div>

      {/* Reset confirmation modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl animate-scale-up space-y-4">
            <h3 className="font-black text-base text-slate-900 text-rose-600 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <span>Konfirmasi Reset Database</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Tindakan ini akan mengembalikan data sekolah, pendidik, siswa, dan nilai ke susunan awal bawaan sistem. Pastikan Anda telah mengunduh cadangan jika ingin menyimpan data saat ini.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Batal
              </button>
              <button
                onClick={async () => {
                  await resetDatabase();
                  setShowResetConfirm(false);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-xs"
              >
                Ya, Reset Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
      <ClearDataModal isOpen={showClearModal} onClose={() => setShowClearModal(false)} />
    </div>
  );
};
