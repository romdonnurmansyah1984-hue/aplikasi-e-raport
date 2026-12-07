import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PWAInstallButton } from './PWAInstallButton';
import {
  GraduationCap,
  Calendar,
  CloudCheck,
  CloudOff,
  RefreshCw,
  UserCheck,
  Menu,
  ChevronDown,
} from 'lucide-react';

export const Header: React.FC<{ onOpenMobileMenu?: () => void }> = ({ onOpenMobileMenu }) => {
  const {
    db,
    currentUser,
    setCurrentUser,
    selectedSemester,
    setSelectedSemester,
    selectedTahunAjaran,
    setSelectedTahunAjaran,
    isSaving,
    isOnline,
    addToast,
  } = useApp();

  const [showUserModal, setShowUserModal] = useState(false);

  return (
    <>
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Left: Mobile hamburger + School identity */}
            <div className="flex items-center gap-3">
              <button
                onClick={onOpenMobileMenu}
                className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition"
                aria-label="Buka Menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                {db.school.logoUrl ? (
                  <img
                    src={db.school.logoUrl}
                    alt={`Logo ${db.school.nama}`}
                    className="w-10 h-10 rounded-xl object-contain bg-white border border-slate-200 p-0.5 shadow-sm shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 to-blue-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="font-black text-slate-900 text-sm sm:text-base leading-tight tracking-tight">
                      {db.school.nama || 'Sekolah Dasar'}
                    </h1>
                    {db.school.npsn && (
                      <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                        NPSN: {db.school.npsn}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 hidden sm:block font-medium">
                    {[
                      db.school.kecamatan ? `Kec. ${db.school.kecamatan}` : '',
                      db.school.kabupaten || '',
                    ]
                      .filter(Boolean)
                      .join(', ') || db.school.provinsi || 'Indonesia'}{' '}
                    • Kurikulum Merdeka
                  </p>
                </div>
              </div>
            </div>

            {/* Center/Right: Academic Year & Semester selector */}
            <div className="hidden lg:flex items-center gap-2 bg-slate-100/80 p-1 rounded-xl border border-slate-200/60 text-xs">
              <div className="flex items-center gap-1.5 px-2.5 py-1 text-slate-600 font-medium">
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                <span>TP:</span>
              </div>
              <select
                value={selectedTahunAjaran}
                onChange={(e) => setSelectedTahunAjaran(e.target.value)}
                className="bg-white rounded-lg px-2.5 py-1 font-semibold text-slate-800 border border-slate-200 shadow-2xs focus:ring-2 focus:ring-blue-500 outline-hidden cursor-pointer"
              >
                {db.academicYears.map((ay) => (
                  <option key={ay.id} value={ay.nama}>
                    {ay.nama} {ay.status === 'Aktif' ? '(Aktif)' : ''}
                  </option>
                ))}
              </select>

              <div className="flex items-center bg-white rounded-lg p-0.5 border border-slate-200 shadow-2xs">
                <button
                  onClick={() => setSelectedSemester('1')}
                  className={`px-2.5 py-1 rounded-md font-semibold text-xs transition ${
                    selectedSemester === '1'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Smt 1 (Ganjil)
                </button>
                <button
                  onClick={() => setSelectedSemester('2')}
                  className={`px-2.5 py-1 rounded-md font-semibold text-xs transition ${
                    selectedSemester === '2'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Smt 2 (Genap)
                </button>
              </div>
            </div>

            {/* Right: Sync status, PWA install, and User persona */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Server Sync / Offline badge */}
              <div className="hidden sm:flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600">
                {isSaving ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 text-amber-500 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : isOnline ? (
                  <>
                    <CloudCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Tersimpan</span>
                  </>
                ) : (
                  <>
                    <CloudOff className="w-3.5 h-3.5 text-rose-500" />
                    <span className="text-rose-600">Offline</span>
                  </>
                )}
              </div>

              {/* PWA Install Button */}
              <PWAInstallButton />

              {/* User Persona Switcher */}
              <button
                onClick={() => setShowUserModal(true)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 shadow-2xs transition group"
                title="Ganti Pengguna / Peran Akun"
              >
                <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                  {currentUser.nama.charAt(0)}
                </div>
                <div className="text-left hidden md:block">
                  <div className="text-xs font-bold text-slate-900 leading-tight">
                    {currentUser.nama}
                  </div>
                  <div className="text-[10px] text-slate-500 capitalize">
                    {currentUser.role === 'admin'
                      ? 'Administrator'
                      : currentUser.role === 'kepala_sekolah'
                      ? 'Kepala Sekolah'
                      : `Wali Kelas ${currentUser.kelasDiampu || ''}`}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* User Switcher Modal */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200 animate-scale-up">
            <div className="bg-gradient-to-r from-blue-700 to-blue-600 px-6 py-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-lg">Pilih Akun / Hak Akses</h3>
                  <p className="text-xs text-blue-100">
                    Beralih akun untuk menguji fitur operator, kepsek, atau guru kelas
                  </p>
                </div>
                <UserCheck className="w-6 h-6 text-blue-200" />
              </div>
            </div>

            <div className="p-4 max-h-[70vh] overflow-y-auto space-y-2">
              {db.users.map((usr) => (
                <div
                  key={usr.id}
                  onClick={() => {
                    setCurrentUser(usr);
                    setShowUserModal(false);
                    addToast('info', `Beralih ke akun ${usr.nama} (${usr.role})`);
                  }}
                  className={`flex items-center justify-between p-3 rounded-xl border transition cursor-pointer ${
                    currentUser.id === usr.id
                      ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-500/20'
                      : 'hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${
                        usr.role === 'admin'
                          ? 'bg-purple-100 text-purple-700'
                          : usr.role === 'kepala_sekolah'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {usr.nama.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-800">{usr.nama}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-2">
                        <span>@{usr.username}</span>
                        <span>•</span>
                        <span className="capitalize font-medium text-slate-600">
                          {usr.role === 'admin'
                            ? 'Operator Sekolah'
                            : usr.role === 'kepala_sekolah'
                            ? 'Kepala Sekolah'
                            : `Wali Kelas ${usr.kelasDiampu || ''}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {currentUser.id === usr.id && (
                    <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-blue-600 text-white">
                      Aktif
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="p-4 border-t bg-slate-50 flex justify-end">
              <button
                onClick={() => setShowUserModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-200 transition"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
