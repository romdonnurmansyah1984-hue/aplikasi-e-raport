import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Users,
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  FileText,
  TrendingUp,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Printer,
  Calculator,
  UploadCloud,
  Laptop,
  WifiOff,
  Building2,
} from 'lucide-react';

export const DashboardTab: React.FC = () => {
  const {
    db,
    selectedSemester,
    selectedTahunAjaran,
    setActiveTab,
    setSelectedKelas,
  } = useApp();

  // Compute live statistics based on selected tahun ajaran and semester
  const totalStudents = db.students.length;
  const totalTeachers = db.teachers.length;

  const studentsByClass = [1, 2, 3, 4, 5, 6].map((k) => ({
    kelas: k,
    count: db.students.filter((s) => s.kelas === k).length,
  }));

  // Count complete vs incomplete students in active semester
  let completeCount = 0;
  let incompleteCount = 0;
  let publishedCount = 0;

  for (const std of db.students) {
    const applicableSubjects = db.subjects.filter((s) => s.kelasTarget.includes(std.kelas));
    const studentGrades = db.grades.filter(
      (g) =>
        g.studentId === std.id &&
        g.semester === selectedSemester &&
        g.tahunAjaran === selectedTahunAjaran
    );

    const hasAllSubjects =
      applicableSubjects.length > 0 &&
      applicableSubjects.every((sbj) => {
        const grd = studentGrades.find((g) => g.subjectId === sbj.id);
        return grd && grd.nilaiAkhir !== null && grd.nilaiAkhir > 0;
      });

    if (hasAllSubjects) {
      completeCount++;
    } else {
      incompleteCount++;
    }

    const meta = db.raporMetas.find(
      (r) =>
        r.studentId === std.id &&
        r.semester === selectedSemester &&
        r.tahunAjaran === selectedTahunAjaran
    );
    if (meta?.isPublished) {
      publishedCount++;
    }
  }

  // Class completion percentages
  const classProgress = [1, 2, 3, 4, 5, 6].map((k) => {
    const classStudents = db.students.filter((s) => s.kelas === k);
    const applicableSubjects = db.subjects.filter((s) => s.kelasTarget.includes(k));
    const totalExpectedSlots = classStudents.length * applicableSubjects.length;

    let filledSlots = 0;
    for (const std of classStudents) {
      for (const sbj of applicableSubjects) {
        const g = db.grades.find(
          (grd) =>
            grd.studentId === std.id &&
            grd.subjectId === sbj.id &&
            grd.semester === selectedSemester &&
            grd.tahunAjaran === selectedTahunAjaran
        );
        if (g && g.nilaiAkhir !== null && g.nilaiAkhir > 0) {
          filledSlots++;
        }
      }
    }

    const percentage = totalExpectedSlots > 0 ? Math.round((filledSlots / totalExpectedSlots) * 100) : 0;
    return {
      kelas: k,
      totalStudents: classStudents.length,
      percentage,
      filledSlots,
      totalExpectedSlots,
    };
  });

  return (
    <div className="space-y-6">
      {/* Top Welcome & Period Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 text-white p-5 sm:p-7 shadow-lg shadow-blue-500/10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-semibold mb-2">
              <Calendar className="w-3.5 h-3.5" />
              <span>Tahun Ajaran {selectedTahunAjaran} • Semester {selectedSemester === '1' ? '1 (Ganjil)' : '2 (Genap)'}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Aplikasi Rapor Digital {db.school.nama || 'Sekolah Dasar'}
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-2xl leading-relaxed">
              Selamat datang di sistem manajemen penilaian dan rapor Kurikulum Merdeka resmi {db.school.nama || 'Sekolah Dasar'}
              {db.school.kabupaten ? `, ${db.school.kabupaten}` : ''}. Kelola data siswa, input capaian kompetensi, dan cetak rapor secara terpadu.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              onClick={() => setActiveTab('sekolah')}
              className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold text-xs transition flex items-center gap-1.5"
              title="Ubah identitas atau gunakan untuk sekolah lain"
            >
              <Building2 className="w-4 h-4" />
              <span>Atur / Ganti Sekolah</span>
            </button>
            <button
              onClick={() => setActiveTab('nilai')}
              className="px-4 py-2 rounded-xl bg-white text-blue-700 font-bold text-xs shadow-md hover:bg-blue-50 transition flex items-center gap-2"
            >
              <Calculator className="w-4 h-4" />
              <span>Input Nilai Siswa</span>
            </button>
            <button
              onClick={() => setActiveTab('rapor')}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-white font-bold text-xs shadow-md hover:bg-emerald-600 transition flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Rapor</span>
            </button>
          </div>
        </div>
      </div>

      {/* PWA Desktop & Offline Quick Status Banner */}
      <div className="rounded-2xl border p-4 sm:p-5 transition bg-white shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-700 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Laptop className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-sm text-slate-900">
                Pintasan Icon di Desktop Laptop &amp; Akses Offline
              </h3>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                <WifiOff className="w-3 h-3" /> Tanpa Internet
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Aplikasi Rapor {db.school.nama || 'Sekolah Dasar'} dapat di-install langsung ke Desktop Windows. Dapat dibuka dan digunakan menginput nilai kapan saja tanpa perlu koneksi internet.
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('panduan')}
          className="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs border border-blue-200 transition"
        >
          <span>Petunjuk &amp; Pasang Desktop</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Siswa</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-slate-900">{totalStudents}</div>
          <div className="mt-1 text-xs text-slate-500 font-medium">Terbagi dalam 6 kelas (Kls 1-6)</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Guru & PTK</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-slate-900">{totalTeachers}</div>
          <div className="mt-1 text-xs text-slate-500 font-medium">6 Wali Kelas & Guru Mapel</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nilai Lengkap</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-emerald-600">{completeCount}</div>
          <div className="mt-1 text-xs text-slate-500 font-medium">
            {incompleteCount} siswa belum lengkap
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Rapor Diterbitkan</span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-purple-700">{publishedCount}</div>
          <div className="mt-1 text-xs text-slate-500 font-medium">Siap dibagikan ke wali murid</div>
        </div>
      </div>

      {/* Progress Pengisian Nilai per Kelas */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              <span>Status Pengisian Nilai per Kelas</span>
            </h3>
            <p className="text-xs text-slate-500">
              Semester {selectedSemester} Tahun Ajaran {selectedTahunAjaran}
            </p>
          </div>
          <button
            onClick={() => setActiveTab('nilai')}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            <span>Buka Pengisian</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {classProgress.map((cp) => (
            <div
              key={cp.kelas}
              onClick={() => {
                setSelectedKelas(cp.kelas);
                setActiveTab('nilai');
              }}
              className="p-4 rounded-xl border border-slate-200/70 hover:border-blue-300 hover:shadow-xs transition cursor-pointer bg-slate-50/50"
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm text-slate-900">Kelas {cp.kelas}</span>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                    cp.percentage === 100
                      ? 'bg-emerald-100 text-emerald-800'
                      : cp.percentage > 50
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {cp.percentage}%
                </span>
              </div>

              <div className="w-full bg-slate-200 rounded-full h-2 mt-2.5 overflow-hidden">
                <div
                  className={`h-2 rounded-full transition-all duration-500 ${
                    cp.percentage === 100
                      ? 'bg-emerald-500'
                      : cp.percentage > 50
                      ? 'bg-blue-600'
                      : 'bg-amber-500'
                  }`}
                  style={{ width: `${cp.percentage}%` }}
                />
              </div>

              <div className="mt-2 text-[11px] text-slate-500 flex justify-between">
                <span>{cp.totalStudents} Siswa</span>
                <span>
                  {cp.filledSlots} / {cp.totalExpectedSlots} nilai terisi
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grid: Siswa per Kelas & Aktivitas Terakhir */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Siswa per kelas */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              <span>Jumlah Siswa per Kelas</span>
            </h3>
            <button
              onClick={() => setActiveTab('siswa')}
              className="text-xs font-bold text-blue-600 hover:text-blue-800"
            >
              Lihat Semua
            </button>
          </div>

          <div className="space-y-2">
            {studentsByClass.map((sc) => (
              <div
                key={sc.kelas}
                onClick={() => {
                  setSelectedKelas(sc.kelas);
                  setActiveTab('siswa');
                }}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">
                    {sc.kelas}
                  </div>
                  <span className="text-xs font-bold text-slate-800">Kelas {sc.kelas} SD</span>
                </div>
                <span className="text-xs font-extrabold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                  {sc.count} Siswa
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Log / Aktivitas Terakhir */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>Log Aktivitas Terakhir</span>
            </h3>
            <span className="text-xs text-slate-400">Pencatatan Otomatis</span>
          </div>

          {db.logs && db.logs.length > 0 ? (
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {db.logs.slice(0, 7).map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 text-xs flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-slate-900 flex items-center gap-2">
                      <span>{log.action}</span>
                      <span className="text-[10px] font-normal text-slate-500">
                        oleh {log.user}
                      </span>
                    </div>
                    <div className="text-slate-600 mt-0.5">{log.detail}</div>
                  </div>
                  <div className="text-[10px] text-slate-400 shrink-0 mt-0.5">
                    {new Date(log.timestamp).toLocaleTimeString('id-ID', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-xs text-slate-400">
              Belum ada riwayat aktivitas.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
