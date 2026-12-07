import React, { useState } from 'react';
import { useApp, ActiveTab } from '../context/AppContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  LayoutDashboard,
  FileText,
  Calculator,
  Users,
  GraduationCap,
  BookOpen,
  School,
  FileSpreadsheet,
  Settings,
  HelpCircle,
  X,
  Laptop,
  CheckCircle2,
  WifiOff,
  Trash2,
} from 'lucide-react';
import { ClearDataModal } from './ClearDataModal';

interface SidebarProps {
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isMobileOpen, onCloseMobile }) => {
  const { activeTab, setActiveTab, db } = useApp();
  const { isInstalled, isInstallable, install } = usePWAInstall();
  const [showClearModal, setShowClearModal] = useState(false);

  const menuItems: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number | string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'rapor', label: 'Rapor Digital', icon: FileText, badge: 'Cetak' },
    { id: 'nilai', label: 'Input Nilai Siswa', icon: Calculator },
    { id: 'siswa', label: 'Data Siswa', icon: Users, badge: db.students.length },
    { id: 'guru', label: 'Guru & Wali Kelas', icon: GraduationCap, badge: db.teachers.length },
    { id: 'mapel', label: 'Mata Pelajaran & TP', icon: BookOpen, badge: db.subjects.length },
    { id: 'sekolah', label: 'Data Sekolah & Kepsek', icon: School },
    { id: 'impor-ekspor', label: 'Impor & Ekspor Excel', icon: FileSpreadsheet },
    { id: 'pengaturan', label: 'Aturan Penilaian', icon: Settings },
    { id: 'panduan', label: 'Panduan Penggunaan', icon: HelpCircle },
  ];

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (onCloseMobile) onCloseMobile();
  };

  const getSchoolInitials = (name?: string) => {
    const words = (name || 'SD').trim().split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      return `${words[1].charAt(0)}${words[words.length - 1].charAt(0)}`.toUpperCase();
    }
    return (words[0] || 'SD').slice(0, 2).toUpperCase();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-200/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          {db.school.logoUrl ? (
            <img
              src={db.school.logoUrl}
              alt={`Logo ${db.school.nama}`}
              className="w-8 h-8 rounded-lg object-contain bg-white border border-slate-200 p-0.5 shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-blue-700 flex items-center justify-center text-white font-bold text-xs shadow-xs shrink-0">
              {getSchoolInitials(db.school.nama)}
            </div>
          )}
          <div className="min-w-0">
            <div className="font-extrabold text-slate-900 text-sm tracking-tight">RAPOR DIGITAL</div>
            <div className="text-[10px] font-semibold text-blue-700 truncate">
              {db.school.nama || 'Sekolah Dasar'}
              {db.school.kabupaten ? ` • ${db.school.kabupaten}` : ''}
            </div>
          </div>
        </div>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        <div className="px-3 py-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
          Menu Utama
        </div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-xs transition duration-150 ${
                isActive
                  ? 'bg-blue-600 text-white font-semibold shadow-sm shadow-blue-500/25'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                    isActive ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* One-Click Clear Saved Data Menu */}
        <button
          onClick={() => {
            setShowClearModal(true);
            if (onCloseMobile) onCloseMobile();
          }}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-semibold text-xs text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition duration-150 mt-1"
        >
          <div className="flex items-center gap-2.5">
            <Trash2 className="w-4 h-4 text-rose-600" />
            <span>Kosongkan Data Simpan</span>
          </div>
          <span className="text-[10px] px-1.5 py-0.5 rounded-md font-bold bg-rose-100 text-rose-700">
            1-Klik
          </span>
        </button>

        {/* Desktop PWA Status card in Sidebar */}
        <div className="pt-2">
          {isInstalled ? (
            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-950 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-emerald-900 text-[11px]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Icon Terpasang di Desktop</span>
              </div>
              <p className="text-[10px] text-emerald-700 leading-tight">
                Aplikasi siap digunakan kapan saja tanpa koneksi internet (Offline).
              </p>
            </div>
          ) : (
            <button
              onClick={() => handleSelectTab('panduan')}
              className="w-full text-left p-3 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/80 hover:border-blue-400 text-slate-800 text-xs space-y-1.5 transition group"
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-[11px] text-blue-900 flex items-center gap-1.5">
                  <Laptop className="w-3.5 h-3.5 text-blue-700" />
                  <span>Pasang di Laptop</span>
                </span>
                <span className="text-[9px] font-bold bg-blue-600 text-white px-1.5 py-0.5 rounded">
                  PWA
                </span>
              </div>
              <p className="text-[10px] text-slate-600 leading-tight">
                Simpan icon di Desktop Windows untuk akses luring (offline) tanpa internet.
              </p>
            </button>
          )}
        </div>
      </div>

      {/* Footer info */}
      <div className="p-3 border-t border-slate-200/80 bg-slate-50 text-[11px] text-slate-500">
        <div className="flex items-center justify-between font-semibold text-slate-700">
          <span>Tahun Ajaran</span>
          <span className="text-blue-700">{db.school.tahunAjaranAktif || '2026/2027'}</span>
        </div>
        <div className="flex items-center justify-between mt-1">
          <span>Semester Aktif</span>
          <span className="font-semibold text-slate-700">Semester {db.school.semesterAktif || '2'}</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="no-print hidden md:block w-64 shrink-0 h-[calc(100vh-4rem)] sticky top-16">
        {navContent}
      </aside>

      {/* Mobile drawer overlay */}
      {isMobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10 animate-slide-right">
            {navContent}
          </div>
        </div>
      )}

      <ClearDataModal isOpen={showClearModal} onClose={() => setShowClearModal(false)} />
    </>
  );
};
