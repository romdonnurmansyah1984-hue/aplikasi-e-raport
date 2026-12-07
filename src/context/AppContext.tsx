import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  AppDatabase,
  AssessmentRule,
  GradeRecord,
  RaporMeta,
  SchoolProfile,
  Student,
  Subject,
  Teacher,
  User,
  AuditLog,
} from '../types';
import { initialAppDatabase } from '../data/initialData';
import { upgradeSubjectsWithOfficialTpCp } from '../data/officialTpBank';

function ensureOfficialSubjects(data: AppDatabase): AppDatabase {
  if (!data || !Array.isArray(data.subjects)) return data;
  const needsUpgrade = data.subjects.some(
    (s) =>
      !s.lingkupMateriByClass &&
      ['PAI', 'PANCASILA', 'PP', 'BINDO', 'BIN', 'MAT', 'MTK', 'IPAS', 'PJOK', 'SENI', 'SR', 'BING', 'BIG', 'BSUNDA', 'PLH'].includes(
        (s.kode || '').toUpperCase()
      )
  );
  if (!needsUpgrade) return data;
  return {
    ...data,
    subjects: upgradeSubjectsWithOfficialTpCp(data.subjects),
  };
}

export type ActiveTab =
  | 'dashboard'
  | 'sekolah'
  | 'guru'
  | 'siswa'
  | 'mapel'
  | 'nilai'
  | 'rapor'
  | 'impor-ekspor'
  | 'pengaturan'
  | 'panduan';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface AppContextType {
  db: AppDatabase;
  currentUser: User;
  setCurrentUser: (u: User) => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedKelas: number;
  setSelectedKelas: (k: number) => void;
  selectedSemester: '1' | '2';
  setSelectedSemester: (s: '1' | '2') => void;
  selectedTahunAjaran: string;
  setSelectedTahunAjaran: (t: string) => void;
  isSaving: boolean;
  isOnline: boolean;
  toasts: ToastMessage[];
  addToast: (type: 'success' | 'error' | 'info', text: string) => void;
  removeToast: (id: string) => void;
  updateSchool: (profile: Partial<SchoolProfile>) => Promise<boolean>;
  setupNewSchool: (options: {
    school: SchoolProfile;
    operatorName?: string;
    clearExistingData: boolean;
  }) => Promise<boolean>;
  addStudent: (student: Student) => Promise<boolean>;
  updateStudent: (student: Student) => Promise<boolean>;
  deleteStudent: (id: string) => Promise<boolean>;
  importStudentsBatch: (newStudents: Student[]) => Promise<boolean>;
  addTeacher: (teacher: Teacher) => Promise<boolean>;
  updateTeacher: (teacher: Teacher) => Promise<boolean>;
  deleteTeacher: (id: string) => Promise<boolean>;
  addSubject: (subject: Subject) => Promise<boolean>;
  updateSubject: (subject: Subject) => Promise<boolean>;
  deleteSubject: (id: string) => Promise<boolean>;
  syncOfficialTpCp: () => Promise<boolean>;
  saveGrade: (grade: GradeRecord) => Promise<boolean>;
  saveBatchGrades: (grades: GradeRecord[]) => Promise<boolean>;
  updateRaporMeta: (meta: RaporMeta) => Promise<boolean>;
  updateRules: (rules: AssessmentRule) => Promise<boolean>;
  resetDatabase: () => Promise<boolean>;
  clearSavedData: (scope?: 'grades' | 'all') => Promise<boolean>;
  restoreDatabase: (newDb: AppDatabase) => Promise<boolean>;
  reloadData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'rapor_sdn3godog_db_v2';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<AppDatabase>(() => {
    // Try localStorage cache first for immediate load
    const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.school && parsed.students) {
          return ensureOfficialSubjects(parsed);
        }
      } catch (e) {
        // ignore
      }
    }
    return ensureOfficialSubjects(initialAppDatabase);
  });

  const [currentUser, setCurrentUser] = useState<User>(() => initialAppDatabase.users[0]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedKelas, setSelectedKelas] = useState<number>(1);
  const [selectedSemester, setSelectedSemester] = useState<'1' | '2'>('2');
  const [selectedTahunAjaran, setSelectedTahunAjaran] = useState<string>('2026/2027');
  const [isSaving, setIsSaving] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: 'success' | 'error' | 'info', text: string) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync with server on initial mount
  const reloadData = async () => {
    try {
      const res = await fetch('/api/data');
      if (res.ok) {
        const serverData = await res.json();
        if (serverData && serverData.school) {
          const normalized = ensureOfficialSubjects(serverData);
          setDb(normalized);
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(normalized));
        }
      }
    } catch (err) {
      console.warn('Working in offline/local mode:', err);
    }
  };

  useEffect(() => {
    reloadData();

    const handleOnline = async () => {
      setIsOnline(true);
      addToast('info', 'Koneksi terhubung kembali. Memeriksa sinkronisasi data...');
      // Sync any pending changes saved while offline
      const pending = localStorage.getItem('rapor_pending_sync');
      if (pending === 'true') {
        try {
          const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
          if (cached) {
            const dataToSync = JSON.parse(cached);
            await fetch('/api/save', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(dataToSync),
            });
            localStorage.removeItem('rapor_pending_sync');
            addToast('success', 'Semua perubahan saat offline berhasil disinkronkan ke server!');
          }
        } catch (syncErr) {
          console.warn('Sync pending failed, will retry next time:', syncErr);
        }
      } else {
        reloadData();
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
      addToast('info', 'Mode offline aktif. Anda tetap dapat menginput nilai & mencetak rapor.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Save database helper
  const persistDb = async (newDb: AppDatabase, actionName: string, actionDetail: string): Promise<boolean> => {
    setIsSaving(true);

    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: currentUser.nama,
      action: actionName,
      detail: actionDetail,
    };

    const finalDb: AppDatabase = {
      ...newDb,
      logs: [newLog, ...(newDb.logs || []).slice(0, 49)],
      lastSavedAt: new Date().toISOString(),
    };

    // 1. Immediately update state and localStorage for instant UI responsiveness
    setDb(finalDb);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(finalDb));

    // 2. Synchronize to server filesystem
    try {
      const res = await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalDb),
      });

      if (res.ok) {
        setIsSaving(false);
        return true;
      } else {
        throw new Error('Server returned error status');
      }
    } catch (err) {
      console.warn('Gagal sinkron ke server, data aman di memori lokal:', err);
      localStorage.setItem('rapor_pending_sync', 'true');
      setIsSaving(false);
      return true; // Still true because client state and local storage are preserved
    }
  };

  // CRUD actions
  const updateSchool = async (profile: Partial<SchoolProfile>) => {
    const nextSchool = {
      ...db.school,
      ...profile,
    };
    // Sync Kepala Sekolah account in users list so user switcher stays accurate for any school
    const nextUsers = db.users.map((u) =>
      u.id === 'usr-kepsek' || u.role === 'kepala_sekolah'
        ? {
            ...u,
            nama: nextSchool.namaKepalaSekolah || u.nama,
            nip: nextSchool.nipKepalaSekolah ?? u.nip,
          }
        : u
    );

    const updated: AppDatabase = {
      ...db,
      school: nextSchool,
      users: nextUsers,
    };
    const success = await persistDb(
      updated,
      'Ubah Data Sekolah',
      `Memperbarui identitas sekolah (${nextSchool.nama}) dan kepala sekolah`
    );
    if (success) {
      addToast('success', `Data sekolah ${nextSchool.nama} berhasil disimpan`);
    }
    return success;
  };

  const setupNewSchool = async ({
    school,
    operatorName,
    clearExistingData,
  }: {
    school: SchoolProfile;
    operatorName?: string;
    clearExistingData: boolean;
  }) => {
    const adminBase = db.users.find((u) => u.role === 'admin') || initialAppDatabase.users[0];
    const kepsekBase =
      db.users.find((u) => u.role === 'kepala_sekolah') || initialAppDatabase.users[1];

    const updatedAdmin: User = {
      ...adminBase,
      nama: operatorName?.trim() || adminBase.nama || `Operator ${school.nama}`,
    };
    const updatedKepsek: User = {
      ...kepsekBase,
      nama: school.namaKepalaSekolah || 'Kepala Sekolah',
      nip: school.nipKepalaSekolah || '',
    };

    const nextUsers: User[] = clearExistingData
      ? [updatedAdmin, updatedKepsek]
      : db.users.map((u) => {
          if (u.id === updatedAdmin.id) return updatedAdmin;
          if (u.id === updatedKepsek.id) return updatedKepsek;
          return u;
        });

    const nextDb: AppDatabase = {
      ...db,
      school,
      users: nextUsers,
      teachers: clearExistingData ? [] : db.teachers,
      students: clearExistingData ? [] : db.students,
      grades: clearExistingData ? [] : db.grades,
      raporMetas: clearExistingData ? [] : db.raporMetas,
    };

    if (clearExistingData) {
      setCurrentUser(updatedAdmin);
    }
    setSelectedSemester(school.semesterAktif || '2');
    setSelectedTahunAjaran(school.tahunAjaranAktif || '2026/2027');

    const success = await persistDb(
      nextDb,
      'Setup Sekolah Baru',
      `Mengatur aplikasi untuk ${school.nama}${clearExistingData ? ' (memulai dengan data baru)' : ''}`
    );
    if (success) {
      addToast(
        'success',
        `Aplikasi berhasil dikonfigurasi untuk ${school.nama}!`
      );
    }
    return success;
  };

  const addStudent = async (student: Student) => {
    // Check duplicate NISN
    if (db.students.some((s) => s.nisn === student.nisn)) {
      addToast('error', `NISN ${student.nisn} sudah terdaftar pada siswa lain!`);
      return false;
    }

    const updated = {
      ...db,
      students: [student, ...db.students],
    };
    const success = await persistDb(updated, 'Tambah Siswa', `Menambahkan siswa: ${student.nama} (Kelas ${student.kelas})`);
    if (success) {
      addToast('success', `Siswa ${student.nama} berhasil ditambahkan`);
    }
    return success;
  };

  const updateStudent = async (student: Student) => {
    // Check duplicate NISN with other students
    if (db.students.some((s) => s.id !== student.id && s.nisn === student.nisn)) {
      addToast('error', `NISN ${student.nisn} sudah dipakai oleh siswa lain!`);
      return false;
    }

    const updated = {
      ...db,
      students: db.students.map((s) => (s.id === student.id ? student : s)),
    };
    const success = await persistDb(updated, 'Ubah Siswa', `Memperbarui data siswa: ${student.nama}`);
    if (success) {
      addToast('success', `Data siswa ${student.nama} berhasil diperbarui`);
    }
    return success;
  };

  const deleteStudent = async (id: string) => {
    const target = db.students.find((s) => s.id === id);
    const updated = {
      ...db,
      students: db.students.filter((s) => s.id !== id),
      // Clean grades & rapor meta
      grades: db.grades.filter((g) => g.studentId !== id),
      raporMetas: db.raporMetas.filter((r) => r.studentId !== id),
    };
    const success = await persistDb(updated, 'Hapus Siswa', `Menghapus siswa: ${target?.nama || id}`);
    if (success) {
      addToast('success', `Siswa ${target?.nama || ''} telah dihapus`);
    }
    return success;
  };

  const importStudentsBatch = async (newStudents: Student[]) => {
    const existingMap = new Map(db.students.map((s) => [s.nisn, s]));
    const merged = [...db.students];

    let addedCount = 0;
    let updatedCount = 0;

    for (const item of newStudents) {
      if (existingMap.has(item.nisn)) {
        const idx = merged.findIndex((s) => s.nisn === item.nisn);
        if (idx !== -1) {
          merged[idx] = { ...merged[idx], ...item };
          updatedCount++;
        }
      } else {
        merged.push(item);
        addedCount++;
      }
    }

    const updated = {
      ...db,
      students: merged,
    };

    const success = await persistDb(
      updated,
      'Impor Data Siswa',
      `Impor ${newStudents.length} siswa (${addedCount} baru, ${updatedCount} diperbarui)`
    );
    if (success) {
      addToast('success', `Berhasil mengimpor: ${addedCount} data baru, ${updatedCount} diperbarui`);
    }
    return success;
  };

  const addTeacher = async (teacher: Teacher) => {
    const updated = {
      ...db,
      teachers: [...db.teachers, teacher],
    };
    const success = await persistDb(updated, 'Tambah Guru', `Menambahkan guru: ${teacher.nama}`);
    if (success) {
      addToast('success', `Guru ${teacher.nama} berhasil ditambahkan`);
    }
    return success;
  };

  const updateTeacher = async (teacher: Teacher) => {
    const updated = {
      ...db,
      teachers: db.teachers.map((t) => (t.id === teacher.id ? teacher : t)),
    };
    const success = await persistDb(updated, 'Ubah Data Guru', `Memperbarui data guru: ${teacher.nama}`);
    if (success) {
      addToast('success', `Data guru ${teacher.nama} berhasil diperbarui`);
    }
    return success;
  };

  const deleteTeacher = async (id: string) => {
    const target = db.teachers.find((t) => t.id === id);
    const updated = {
      ...db,
      teachers: db.teachers.filter((t) => t.id !== id),
    };
    const success = await persistDb(updated, 'Hapus Guru', `Menghapus guru: ${target?.nama || id}`);
    if (success) {
      addToast('success', `Guru ${target?.nama || ''} telah dihapus`);
    }
    return success;
  };

  const addSubject = async (subject: Subject) => {
    const updated = {
      ...db,
      subjects: [...db.subjects, subject],
    };
    const success = await persistDb(updated, 'Tambah Mata Pelajaran', `Menambahkan mapel: ${subject.nama}`);
    if (success) {
      addToast('success', `Mata pelajaran ${subject.nama} berhasil ditambahkan`);
    }
    return success;
  };

  const updateSubject = async (subject: Subject) => {
    const updated = {
      ...db,
      subjects: db.subjects.map((s) => (s.id === subject.id ? subject : s)),
    };
    const success = await persistDb(updated, 'Ubah Mata Pelajaran', `Memperbarui mapel: ${subject.nama}`);
    if (success) {
      addToast('success', `Mata pelajaran ${subject.nama} berhasil diperbarui`);
    }
    return success;
  };

  const deleteSubject = async (id: string) => {
    const target = db.subjects.find((s) => s.id === id);
    const updated = {
      ...db,
      subjects: db.subjects.filter((s) => s.id !== id),
      grades: db.grades.filter((g) => g.subjectId !== id),
    };
    const success = await persistDb(updated, 'Hapus Mata Pelajaran', `Menghapus mapel: ${target?.nama || id}`);
    if (success) {
      addToast('success', `Mata pelajaran ${target?.nama || ''} telah dihapus`);
    }
    return success;
  };

  const syncOfficialTpCp = async () => {
    const upgradedSubjects = upgradeSubjectsWithOfficialTpCp(db.subjects);
    const updated: AppDatabase = {
      ...db,
      subjects: upgradedSubjects,
    };
    const success = await persistDb(
      updated,
      'Sinkronisasi Bank TP/CP',
      'Memperbarui TP/CP mata pelajaran ke referensi Kemendikdasmen (BSKAP 046/2025 & PAI 020/2026)'
    );
    if (success) {
      addToast(
        'success',
        'Bank TP/CP berhasil disinkronkan dengan referensi Kemendikdasmen (CP 046/2025 & PAI 020/2026)'
      );
    }
    return success;
  };

  const saveGrade = async (grade: GradeRecord) => {
    const exists = db.grades.some((g) => g.id === grade.id);
    let newGrades: GradeRecord[];
    if (exists) {
      newGrades = db.grades.map((g) => (g.id === grade.id ? grade : g));
    } else {
      newGrades = [...db.grades, grade];
    }

    const updated = {
      ...db,
      grades: newGrades,
    };

    const success = await persistDb(updated, 'Simpan Nilai', `Menyimpan nilai siswa untuk semester ${grade.semester}`);
    return success;
  };

  const saveBatchGrades = async (batch: GradeRecord[]) => {
    const batchMap = new Map(batch.map((b) => [b.id, b]));
    const newGrades = db.grades.map((g) => (batchMap.has(g.id) ? batchMap.get(g.id)! : g));

    // add ones that didn't exist in db.grades
    for (const b of batch) {
      if (!newGrades.some((g) => g.id === b.id)) {
        newGrades.push(b);
      }
    }

    const updated = {
      ...db,
      grades: newGrades,
    };

    const success = await persistDb(updated, 'Simpan Nilai Massal', `Menyimpan ${batch.length} nilai sekaligus`);
    if (success) {
      addToast('success', `${batch.length} nilai siswa berhasil disimpan`);
    }
    return success;
  };

  const updateRaporMeta = async (meta: RaporMeta) => {
    const exists = db.raporMetas.some((r) => r.id === meta.id);
    let newMetas: RaporMeta[];
    if (exists) {
      newMetas = db.raporMetas.map((r) => (r.id === meta.id ? meta : r));
    } else {
      newMetas = [...db.raporMetas, meta];
    }

    const updated = {
      ...db,
      raporMetas: newMetas,
    };

    const success = await persistDb(updated, 'Ubah Data Rapor', `Memperbarui catatan wali kelas/kehadiran siswa`);
    if (success) {
      addToast('success', 'Catatan wali kelas dan kehadiran siswa berhasil disimpan');
    }
    return success;
  };

  const updateRules = async (rules: AssessmentRule) => {
    const updated = {
      ...db,
      rules,
    };
    const success = await persistDb(updated, 'Ubah Pengaturan Penilaian', 'Memperbarui formula bobot TP dan SAS');
    if (success) {
      addToast('success', 'Pengaturan bobot dan pembulatan nilai berhasil diperbarui');
    }
    return success;
  };

  const resetDatabase = async () => {
    try {
      const res = await fetch('/api/reset', { method: 'POST' });
      if (res.ok) {
        const json = await res.json();
        setDb(json.data || initialAppDatabase);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(json.data || initialAppDatabase));
        addToast('success', 'Data berhasil direset ke data awal bawaan sistem');
        return true;
      }
    } catch (e) {
      // fallback local
      setDb(initialAppDatabase);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initialAppDatabase));
      addToast('success', 'Data lokal berhasil direset');
      return true;
    }
    return false;
  };

  const clearSavedData = async (scope: 'grades' | 'all' = 'all') => {
    setIsSaving(true);
    // Clear local storage caches
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    localStorage.removeItem('rapor_sdn3godog_db_v1');
    localStorage.removeItem('rapor_pending_sync');

    const clearedLocal: AppDatabase =
      scope === 'grades'
        ? {
            ...db,
            grades: [],
            raporMetas: [],
            logs: [
              {
                id: `log-${Date.now()}`,
                timestamp: new Date().toISOString(),
                user: currentUser.nama,
                action: 'Kosongkan Data Nilai & Rapor',
                detail: 'Seluruh data simpan nilai dan catatan rapor telah dikosongkan.',
              },
              ...(db.logs || []).slice(0, 49),
            ],
            lastSavedAt: new Date().toISOString(),
          }
        : {
            ...db,
            teachers: [],
            students: [],
            grades: [],
            raporMetas: [],
            logs: [
              {
                id: `log-${Date.now()}`,
                timestamp: new Date().toISOString(),
                user: currentUser.nama,
                action: 'Kosongkan Data Simpan',
                detail: 'Seluruh data simpan (siswa, guru, nilai, dan rapor) telah dikosongkan.',
              },
            ],
            lastSavedAt: new Date().toISOString(),
          };

    try {
      const res = await fetch('/api/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope, user: currentUser.nama }),
      });

      if (res.ok) {
        const json = await res.json();
        const nextDb = json.data || clearedLocal;
        setDb(nextDb);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextDb));
        setIsSaving(false);
        addToast(
          'success',
          scope === 'grades'
            ? 'Data simpan nilai dan rapor berhasil dikosongkan!'
            : 'Seluruh data simpan berhasil dikosongkan!'
        );
        return true;
      }
      throw new Error('Server returned error');
    } catch (e) {
      // Fallback offline: apply locally and mark pending sync
      setDb(clearedLocal);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(clearedLocal));
      localStorage.setItem('rapor_pending_sync', 'true');
      setIsSaving(false);
      addToast(
        'success',
        scope === 'grades'
          ? 'Data simpan nilai lokal dikosongkan (akan sinkron saat online).'
          : 'Data simpan lokal dikosongkan (akan sinkron saat online).'
      );
      return true;
    }
  };

  const restoreDatabase = async (newDb: AppDatabase) => {
    const success = await persistDb(newDb, 'Pemulihan Cadangan', 'Memulihkan basis data dari file cadangan');
    if (success) {
      addToast('success', 'Basis data berhasil dipulihkan dari cadangan');
    }
    return success;
  };

  return (
    <AppContext.Provider
      value={{
        db,
        currentUser,
        setCurrentUser,
        activeTab,
        setActiveTab,
        selectedKelas,
        setSelectedKelas,
        selectedSemester,
        setSelectedSemester,
        selectedTahunAjaran,
        setSelectedTahunAjaran,
        isSaving,
        isOnline,
        toasts,
        addToast,
        removeToast,
        updateSchool,
        setupNewSchool,
        addStudent,
        updateStudent,
        deleteStudent,
        importStudentsBatch,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        addSubject,
        updateSubject,
        deleteSubject,
        syncOfficialTpCp,
        saveGrade,
        saveBatchGrades,
        updateRaporMeta,
        updateRules,
        resetDatabase,
        clearSavedData,
        restoreDatabase,
        reloadData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
