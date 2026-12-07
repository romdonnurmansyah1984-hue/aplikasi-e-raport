import React, { useState } from 'react';
import {
  Smartphone,
  Monitor,
  FileSpreadsheet,
  Database,
  Globe,
  CheckCircle2,
  HelpCircle,
  Download,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { downloadStudentTemplate } from '../../utils/excel';
import { useApp } from '../../context/AppContext';

export const GuideTab: React.FC = () => {
  const { db } = useApp();
  const schoolName = db.school.nama || 'Sekolah Dasar';
  const [openSection, setOpenSection] = useState<string>('android');

  const toggleSection = (id: string) => {
    setOpenSection(openSection === id ? '' : id);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <span>Panduan Penggunaan & Panduan Teknis Lengkap</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Petunjuk langkah demi langkah pengoperasian Aplikasi Rapor Digital {schoolName} melalui HP Android, Komputer Windows, Impor Excel, Penggunaan Sekolah Lain, dan Pencadangan.
        </p>
      </div>

      <div className="space-y-4">
        {/* 1. Panduan Android PWA */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <button
            onClick={() => toggleSection('android')}
            className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-slate-50 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">
                  1. Panduan Pemasangan & Penggunaan di HP Android (PWA)
                </h3>
                <p className="text-xs text-slate-500">
                  Cara memasang aplikasi di layar utama Android agar seperti aplikasi Play Store asli
                </p>
              </div>
            </div>
            {openSection === 'android' ? (
              <ChevronUp className="w-5 h-5 text-slate-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-400" />
            )}
          </button>

          {openSection === 'android' && (
            <div className="p-5 pt-0 border-t border-slate-100 text-xs text-slate-700 space-y-3 leading-relaxed">
              <p>Aplikasi ini dibangun dengan teknologi Progressive Web App (PWA) yang ringan, cepat, dan dapat digunakan secara offline:</p>
              <ol className="list-decimal list-inside space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <li>
                  Buka tautan aplikasi ini di peramban <strong>Google Chrome</strong> pada HP Android Anda.
                </li>
                <li>
                  Ketuk tombol hijau <strong>"Pasang Aplikasi (PWA)"</strong> yang terdapat di bagian atas layar aplikasi, atau ketuk <strong>Titik Tiga (⋮)</strong> di pojok kanan atas Chrome.
                </li>
                <li>
                  Pilih menu <strong>"Tambahkan ke Layar Utama" (Add to Home Screen)</strong> atau <strong>"Instal Aplikasi"</strong>.
                </li>
                <li>
                  Ikon <strong>Rapor Digital {schoolName}</strong> akan muncul di daftar aplikasi HP Anda.
                </li>
                <li>
                  Buka aplikasi melalui ikon tersebut; aplikasi akan terbuka layar penuh (fullscreen) tanpa bar alamat browser sehingga nyaman untuk mengetik nilai dan mengelola siswa.
                </li>
              </ol>
            </div>
          )}
        </div>

        {/* 2. Panduan Komputer & Laptop Windows (Desktop Icon & Akses Offline) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <button
            onClick={() => toggleSection('windows')}
            className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-slate-50 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                <Monitor className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">
                  2. Panduan Memasang Icon di Desktop Laptop &amp; Penggunaan Offline Tanpa Internet
                </h3>
                <p className="text-xs text-slate-500">
                  Cara membuat icon pintasan di Desktop Windows agar bisa dibuka langsung dan bekerja luring tanpa kuota
                </p>
              </div>
            </div>
            {openSection === 'windows' ? (
              <ChevronUp className="w-5 h-5 text-slate-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-400" />
            )}
          </button>

          {openSection === 'windows' && (
            <div className="p-5 pt-0 border-t border-slate-100 text-xs text-slate-700 space-y-3.5 leading-relaxed">
              <p>
                Aplikasi ini mendukung teknologi <strong>Progressive Web App (PWA) Desktop</strong>. Anda dapat menginstalnya ke laptop seperti program Windows mandiri (Word, Excel) dengan icon resmi <strong>Rapor Digital</strong> di Desktop.
              </p>

              <div className="space-y-2.5">
                <div className="font-bold text-slate-900 text-xs uppercase tracking-wide">
                  Langkah-Langkah Memasang Icon di Desktop Laptop:
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="font-bold text-blue-900 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] flex items-center justify-center font-bold">A</span>
                    <span>Cara 1: Klik Tombol "Pasang di Desktop Laptop"</span>
                  </div>
                  <p className="text-[11px] text-slate-600 pl-7">
                    Klik tombol hijau <strong>"Pasang di Desktop Laptop"</strong> di bilah atas aplikasi ini. Dialog instalasi akan muncul dan meminta konfirmasi. Klik <strong>"Instal"</strong>.
                  </p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="font-bold text-blue-900 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] flex items-center justify-center font-bold">B</span>
                    <span>Cara 2: Melalui Bilah Alamat (Address Bar Chrome / Edge)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 pl-7">
                    Pada Google Chrome atau Microsoft Edge, perhatikan ujung kanan kolom URL/alamat web di atas. Klik ikon komputer kecil bertuliskan <strong>"Instal Rapor Digital"</strong>.
                  </p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="font-bold text-blue-900 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] flex items-center justify-center font-bold">C</span>
                    <span>Cara 3: Melalui Menu Browser (Titik Tiga ⋮)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 pl-7">
                    Klik ikon <strong>Titik Tiga (⋮)</strong> di kanan atas Chrome &rarr; pilih <strong>"Simpan dan Bagikan" (Save and Share)</strong> &rarr; pilih <strong>"Instal Rapor Digital"</strong> &rarr; Centang <strong>"Buat Pintasan di Desktop"</strong> &rarr; Klik <strong>Instal</strong>.
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-950 space-y-1.5">
                <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Cara Mengakses Tanpa Internet (Mode Offline):</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-[11px] text-emerald-800">
                  <li>Tutup browser. Matikan koneksi Wi-Fi laptop Anda untuk menguji.</li>
                  <li>Buka icon <strong>"Rapor Digital"</strong> yang ada di Desktop Laptop.</li>
                  <li>Aplikasi akan langsung terbuka seketika tanpa perlu internet sama sekali.</li>
                  <li>Seluruh data siswa, guru, rekap nilai, cetak rapor PDF, dan ekspor Excel tetap dapat digunakan 100% normal.</li>
                  <li>Saat laptop kembali tersambung ke internet, perubahan data akan disinkronkan secara otomatis.</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* 3. Panduan Impor & Ekspor Excel */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <button
            onClick={() => toggleSection('excel')}
            className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-slate-50 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">
                  3. Panduan Impor & Ekspor Data Excel / CSV
                </h3>
                <p className="text-xs text-slate-500">
                  Tata cara mengimpor ratusan siswa dan format nilai tanpa error
                </p>
              </div>
            </div>
            {openSection === 'excel' ? (
              <ChevronUp className="w-5 h-5 text-slate-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-400" />
            )}
          </button>

          {openSection === 'excel' && (
            <div className="p-5 pt-0 border-t border-slate-100 text-xs text-slate-700 space-y-3 leading-relaxed">
              <div className="flex items-center justify-between pb-2 border-b">
                <span>Unduh contoh format berkas resmi:</span>
                <button
                  onClick={() => downloadStudentTemplate(db.school.nama, db.school.kabupaten)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh Template Siswa (.XLSX)</span>
                </button>
              </div>

              <div className="space-y-2">
                <p><strong>Ketentuan Header Kolom Excel untuk Siswa:</strong></p>
                <div className="p-3 bg-slate-50 rounded-xl font-mono text-[11px] border border-slate-200">
                  NIS | NISN | Nama Lengkap | Jenis Kelamin | Tempat Lahir | Tanggal Lahir | Nama Ayah | Nama Ibu | Alamat | Kelas | Status
                </div>
                <p><strong>Petunjuk untuk File Referensi XLSM (Excel Macro):</strong></p>
                <p className="text-slate-600">
                  Aplikasi ini membaca langsung berkas workbook XLSM melalui SheetJS, mengekstrak data dari sheet yang Anda pilih, dan memetakan ke database web tanpa memerlukan aktivasi macro VBA di komputer pengguna.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 4. Panduan Cetak Rapor & PDF */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <button
            onClick={() => toggleSection('print')}
            className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-slate-50 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">
                  4. Panduan Pencetakan Rapor & Ekspor PDF
                </h3>
                <p className="text-xs text-slate-500">
                  Pengaturan kertas A4, margin standar, dan cetak massal satu kelas
                </p>
              </div>
            </div>
            {openSection === 'print' ? (
              <ChevronUp className="w-5 h-5 text-slate-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-400" />
            )}
          </button>

          {openSection === 'print' && (
            <div className="p-5 pt-0 border-t border-slate-100 text-xs text-slate-700 space-y-3 leading-relaxed">
              <ol className="list-decimal list-inside space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <li>Buka menu <strong>Rapor Digital</strong>.</li>
                <li>Pilih Kelas (1 s.d. 6) dan Semester (1 atau 2).</li>
                <li>
                  Untuk mencetak seluruh siswa di kelas sekaligus, pilih mode <strong>"Semua Siswa"</strong>. Halaman rapor setiap siswa akan otomatis dipisahkan (page-break) dengan rapi.
                </li>
                <li>
                  Klik tombol biru <strong>"Cetak Rapor Ini (PDF)"</strong>.
                </li>
                <li>
                  Pada jendela cetak browser:
                  <ul className="list-disc list-inside ml-4 mt-1 space-y-1 font-medium">
                    <li>Tujuan: <strong>Simpan sebagai PDF (Save as PDF)</strong> atau pilih printer fisik.</li>
                    <li>Ukuran Kertas: <strong>A4</strong>.</li>
                    <li>Margin: <strong>Default</strong> atau <strong>Minimum</strong>.</li>
                    <li>Centang opsi <strong>Grafik Latar Belakang (Background Graphics)</strong> agar warna tabel tercetak sempurna.</li>
                  </ul>
                </li>
              </ol>
            </div>
          )}
        </div>

        {/* 5. Panduan Deployment & Keamanan */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <button
            onClick={() => toggleSection('deploy')}
            className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-slate-50 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">
                  5. Panduan Deployment & Keamanan Akses
                </h3>
                <p className="text-xs text-slate-500">
                  Menjalankan aplikasi di server sekolah atau cloud hosting agar dapat diakses semua guru
                </p>
              </div>
            </div>
            {openSection === 'deploy' ? (
              <ChevronUp className="w-5 h-5 text-slate-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-400" />
            )}
          </button>

          {openSection === 'deploy' && (
            <div className="p-5 pt-0 border-t border-slate-100 text-xs text-slate-700 space-y-3 leading-relaxed">
              <p>Aplikasi ini dirancang sebagai aplikasi web full-stack siap produksi:</p>
              <div className="bg-slate-900 text-slate-100 p-4 rounded-xl font-mono text-[11px] space-y-2">
                <div># 1. Bangun aplikasi (Build frontend)</div>
                <div className="text-emerald-400">npm run build</div>
                <div className="mt-2"># 2. Jalankan server (Production start)</div>
                <div className="text-emerald-400">npm start</div>
              </div>
              <p>
                Server berjalan di port 3000 dan dapat dihubungkan ke domain sekolah atau Cloud Run. Data otomatis tersimpan persisten di direktori <code>/data/database.json</code> dengan rolling backup otomatis setiap perubahan.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
