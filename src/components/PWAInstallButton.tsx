import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useApp } from '../context/AppContext';
import {
  Download,
  Laptop,
  Smartphone,
  X,
  CheckCircle2,
  WifiOff,
  Sparkles,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';

export const PWAInstallButton: React.FC = () => {
  const { db } = useApp();
  const schoolName = db.school.nama || 'Sekolah Dasar';
  const { isInstallable, isInstalled, isIOS, isDesktop, install } = usePWAInstall();
  const [showDesktopGuide, setShowDesktopGuide] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showInstalledInfo, setShowInstalledInfo] = useState(false);

  const handleInstallClick = async () => {
    if (isInstallable) {
      const res = await install();
      if (res === 'manual') {
        if (isDesktop) {
          setShowDesktopGuide(true);
        } else if (isIOS) {
          setShowIOSGuide(true);
        }
      }
    } else {
      if (isDesktop) {
        setShowDesktopGuide(true);
      } else if (isIOS) {
        setShowIOSGuide(true);
      } else {
        setShowDesktopGuide(true);
      }
    }
  };

  // If already running as an installed standalone app
  if (isInstalled) {
    return (
      <>
        <button
          onClick={() => setShowInstalledInfo(true)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition shadow-2xs group"
          title="Aplikasi telah terpasang di Desktop/Laptop & siap digunakan offline"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="hidden sm:inline">Desktop App</span>
          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 bg-emerald-200/60 px-1.5 py-0.5 rounded font-mono">
            <WifiOff className="w-3 h-3" /> Offline OK
          </span>
        </button>

        {showInstalledInfo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 animate-scale-up space-y-4">
              <div className="flex items-center justify-between pb-3 border-b">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900">Aplikasi Desktop Terpasang</h3>
                    <p className="text-[11px] text-emerald-700 font-medium">Mode Offline Aktif Sepenuhnya</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowInstalledInfo(false)}
                  className="text-slate-400 hover:text-slate-600 p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="text-xs text-slate-600 space-y-3 leading-relaxed">
                <p>
                  Aplikasi <strong>Rapor Digital {schoolName}</strong> saat ini sedang berjalan sebagai <strong>Aplikasi Desktop Mandiri</strong>.
                </p>
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1.5">
                  <div className="font-bold flex items-center gap-1.5 text-emerald-900">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Dapat Digunakan Tanpa Jaringan Internet:</span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-emerald-800">
                    <li>Input nilai, ubah siswa, dan simpan rapor 100% tersimpan aman di laptop ini.</li>
                    <li>Cetak rapor ke printer atau simpan ke PDF dapat dilakukan secara luring (offline).</li>
                    <li>Ketika laptop kembali tersambung ke WiFi/internet, data akan otomatis sinkron ke server.</li>
                  </ul>
                </div>
              </div>

              <button
                onClick={() => setShowInstalledInfo(false)}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <button
        onClick={handleInstallClick}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition active:scale-95 group"
        title="Pasang aplikasi di Desktop Laptop agar dapat dibuka langsung tanpa internet"
      >
        {isDesktop ? (
          <Laptop className="w-3.5 h-3.5 group-hover:scale-110 transition shrink-0" />
        ) : (
          <Download className="w-3.5 h-3.5 group-hover:scale-110 transition shrink-0" />
        )}
        <span>{isDesktop ? 'Pasang di Desktop Laptop' : 'Pasang Aplikasi (PWA)'}</span>
      </button>

      {/* Desktop Installation Guide Modal */}
      {showDesktopGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 animate-scale-up space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold shrink-0">
                  <Laptop className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                    Pasang Icon di Desktop Laptop (PWA)
                  </h3>
                  <p className="text-[11px] text-blue-700 font-semibold">
                    Akses Langsung Tanpa Perlu Koneksi Internet
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowDesktopGuide(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-slate-700 space-y-3.5 leading-relaxed">
              <div className="p-3 bg-blue-50/80 rounded-xl border border-blue-200 text-blue-900 text-[11px] flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  Setelah dipasang, icon <strong>Rapor Digital {schoolName}</strong> akan muncul di <strong>Desktop Laptop Windows</strong> dan <strong>Start Menu</strong>. Anda bisa langsung mengklik icon tersebut kapan saja tanpa membuka browser dan <strong>tanpa memerlukan kuota/jaringan internet</strong>!
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">
                  Cara Memasang di Google Chrome &amp; Microsoft Edge:
                </h4>

                {/* Step 1 */}
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1">
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] flex items-center justify-center font-bold">1</span>
                    <span>Melalui Ikon URL Bar Browser (Paling Cepat)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 pl-7">
                    Lihat di ujung kanan kolom alamat web (URL bar) browser Anda di atas. Klik ikon komputer kecil bertuliskan <strong>"Instal aplikasi" / "Install app"</strong> atau tanda panah ke bawah.
                  </p>
                </div>

                {/* Step 2 */}
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1">
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] flex items-center justify-center font-bold">2</span>
                    <span>Melalui Menu Browser (Titik Tiga ⋮)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 pl-7">
                    Klik tombol <strong>Titik Tiga (⋮)</strong> di pojok kanan atas browser Chrome / Edge &rarr; pilih <strong>"Simpan dan Bagikan" (Save and Share)</strong> &rarr; pilih <strong>"Instal Rapor Digital"</strong>.
                  </p>
                </div>

                {/* Step 3 */}
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1">
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] flex items-center justify-center font-bold">3</span>
                    <span>Konfirmasi dan Centang "Buat Pintasan di Desktop"</span>
                  </div>
                  <p className="text-[11px] text-slate-600 pl-7">
                    Pada jendela pop-up konfirmasi, klik tombol <strong>"Instal"</strong>. Pastikan opsi <em>"Create Desktop shortcut" (Pintasan Desktop)</em> dan <em>"Pin to taskbar"</em> dicentang.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-[11px] space-y-1">
                <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Kelebihan Mode Offline PWA di Laptop:</span>
                </div>
                <p className="text-emerald-800">
                  Semua data siswa, 6 kelas, mata pelajaran, dan nilai otomatis tersimpan di memori lokal laptop. Guru dan operator dapat mengisi nilai di rumah atau di sekolah meskipun koneksi internet sedang mati total!
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowDesktopGuide(false)}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition"
              >
                Saya Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

      {/* iOS Installation Guide Modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl animate-scale-up space-y-4">
            <div className="flex items-center justify-between pb-3 border-b">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Pasang di iPhone / iPad</h3>
              </div>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-xs text-slate-600 space-y-3 leading-relaxed">
              <p>Untuk memasang Rapor Digital {schoolName} di layar utama iPhone/iPad:</p>
              <div className="p-3.5 bg-blue-50 rounded-xl text-blue-900 text-xs space-y-2">
                <p>1. Ketuk tombol <strong>Bagikan / Share</strong> (ikon kotak dengan panah atas) di toolbar Safari.</p>
                <p>2. Gulir ke bawah lalu pilih <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>.</p>
                <p>3. Ketuk <strong>Tambah</strong> di pojok kanan atas.</p>
              </div>
            </div>
            <button
              onClick={() => setShowIOSGuide(false)}
              className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
};
