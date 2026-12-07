import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { exportFullBackupJSON } from '../utils/excel';
import { Trash2, AlertTriangle, Download, X, FileX2, ShieldAlert } from 'lucide-react';

interface ClearDataModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ClearDataModal: React.FC<ClearDataModalProps> = ({ isOpen, onClose }) => {
  const { db, currentUser, clearSavedData, isSaving, addToast } = useApp();
  const [clearingScope, setClearingScope] = useState<'grades' | 'all' | null>(null);

  if (!isOpen) return null;

  const isAdmin = currentUser.role === 'admin';

  const handleClear = async (scope: 'grades' | 'all') => {
    if (!isAdmin) {
      addToast('error', 'Hanya Administrator / Operator yang memiliki izin untuk mengosongkan data simpan.');
      return;
    }
    setClearingScope(scope);
    const ok = await clearSavedData(scope);
    setClearingScope(null);
    if (ok) {
      onClose();
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200 animate-scale-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-700 to-rose-600 px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Trash2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-base leading-tight">Kosongkan Data Simpan</h3>
              <p className="text-[11px] text-rose-100">
                Pembersihan satu klik basis data &amp; penyimpanan lokal
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-rose-100 hover:text-white hover:bg-white/10 transition"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-xs">
          {!isAdmin ? (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold">Akses Dibatasi</div>
                <p className="text-[11px] leading-relaxed">
                  Anda sedang masuk sebagai <strong>{currentUser.nama}</strong>. Silakan beralih ke akun <strong>Administrator / Operator</strong> melalui menu profil di pojok kanan atas untuk mengosongkan data simpan.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-950 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed">
                  Server otomatis membuat cadangan sebelum data dikosongkan. Anda juga dapat mengunduh cadangan ke perangkat terlebih dahulu sebelum melanjutkan.
                </div>
              </div>

              {/* Current saved data summary */}
              <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <div className="text-base font-black text-slate-900">{db.students.length}</div>
                  <div className="text-[10px] text-slate-500 font-semibold">Siswa</div>
                </div>
                <div>
                  <div className="text-base font-black text-slate-900">{db.teachers.length}</div>
                  <div className="text-[10px] text-slate-500 font-semibold">Guru</div>
                </div>
                <div>
                  <div className="text-base font-black text-slate-900">{db.grades.length}</div>
                  <div className="text-[10px] text-slate-500 font-semibold">Data Nilai</div>
                </div>
              </div>

              {/* Quick download backup */}
              <button
                type="button"
                onClick={() => exportFullBackupJSON(db)}
                className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition"
              >
                <Download className="w-3.5 h-3.5 text-blue-600" />
                <span>Unduh Cadangan Sebelum Kosongkan</span>
              </button>

              {/* 1-Click Actions */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleClear('grades')}
                  className="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <FileX2 className="w-4 h-4" />
                  <span>
                    {clearingScope === 'grades'
                      ? 'Mengosongkan Nilai...'
                      : '1-Klik Kosongkan Nilai & Rapor Saja'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleClear('all')}
                  className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>
                    {clearingScope === 'all'
                      ? 'Mengosongkan Semua Data...'
                      : '1-Klik Kosongkan Semua Data Simpan'}
                  </span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200 transition"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
};
