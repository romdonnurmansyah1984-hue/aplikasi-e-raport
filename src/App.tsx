import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { NotificationToast } from './components/NotificationToast';

import { DashboardTab } from './components/tabs/DashboardTab';
import { SchoolTab } from './components/tabs/SchoolTab';
import { TeachersTab } from './components/tabs/TeachersTab';
import { StudentsTab } from './components/tabs/StudentsTab';
import { SubjectsTab } from './components/tabs/SubjectsTab';
import { GradesTab } from './components/tabs/GradesTab';
import { RaporTab } from './components/tabs/RaporTab';
import { ImportExportTab } from './components/tabs/ImportExportTab';
import { SettingsTab } from './components/tabs/SettingsTab';
import { GuideTab } from './components/tabs/GuideTab';

const MainLayout: React.FC = () => {
  const { db, activeTab, isOnline } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  React.useEffect(() => {
    const schoolTitle = db.school?.nama?.trim();
    document.title = schoolTitle
      ? `Rapor Digital ${schoolTitle}`
      : 'Aplikasi Rapor Digital Sekolah Dasar';
  }, [db.school?.nama]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Header */}
      <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />

      {/* Offline Status Alert if disconnected */}
      {!isOnline && (
        <div className="no-print bg-amber-500 text-white text-xs font-bold py-1.5 px-4 text-center shadow-xs flex items-center justify-center gap-2">
          <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
          <span>Mode Offline: Internet terputus. Data Anda tersimpan aman di perangkat ini dan akan otomatis tersinkron saat internet tersambung kembali.</span>
        </div>
      )}

      {/* Main Container */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Sidebar */}
        <Sidebar
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        {/* Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto pb-24 md:pb-8">
          {activeTab === 'dashboard' && <DashboardTab />}
          {activeTab === 'sekolah' && <SchoolTab />}
          {activeTab === 'guru' && <TeachersTab />}
          {activeTab === 'siswa' && <StudentsTab />}
          {activeTab === 'mapel' && <SubjectsTab />}
          {activeTab === 'nilai' && <GradesTab />}
          {activeTab === 'rapor' && <RaporTab />}
          {activeTab === 'impor-ekspor' && <ImportExportTab />}
          {activeTab === 'pengaturan' && <SettingsTab />}
          {activeTab === 'panduan' && <GuideTab />}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav onOpenMenuDrawer={() => setIsMobileMenuOpen(true)} />

      {/* Toast Notifications */}
      <NotificationToast />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
