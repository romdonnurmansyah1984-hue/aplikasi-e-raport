export interface SchoolProfile {
  nama: string;
  npsn: string;
  alamat: string;
  desa: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  kodePos: string;
  namaKepalaSekolah: string;
  nipKepalaSekolah: string;
  logoUrl?: string;
  tahunAjaranAktif: string;
  semesterAktif: '1' | '2';
  titimangsaSmt1: string;
  titimangsaSmt2: string;
}

export type UserRole = 'admin' | 'kepala_sekolah' | 'guru';

export interface User {
  id: string;
  username: string;
  password?: string;
  nama: string;
  role: UserRole;
  kelasDiampu?: number; // 1-6
  nip?: string;
}

export interface Teacher {
  id: string;
  nip: string;
  nama: string;
  gelar: string;
  jabatan: 'Guru Kelas' | 'Guru Mapel' | 'Kepala Sekolah' | 'Tenaga Administrasi';
  mapel?: string;
  kelasDiampu?: number; // 1-6
  statusAktif: boolean;
  keterangan: string;
}

export interface Student {
  id: string;
  nis: string;
  nisn: string;
  nama: string;
  jenisKelamin: 'L' | 'P';
  tempatLahir: string;
  tanggalLahir: string; // YYYY-MM-DD
  namaAyah: string;
  namaIbu: string;
  alamat: string;
  kelas: number; // 1-6
  rombel: string; // A / 1
  tahunMasuk: string;
  status: 'Aktif' | 'Pindah' | 'Lulus' | 'Keluar';
  keterangan: string;
}

export interface LingkupMateri {
  id: string;
  kode: string; // misal 1-PAI-01 atau LM1
  judul: string; // Elemen CP atau judul ringkas
  elemen?: string; // Elemen CP resmi BSKAP 046/2025 / BKPDM 020/2026
  capaian: string; // Kalimat Tujuan Pembelajaran siap salin e-Rapor
}

export interface ClassLingkupMateri {
  smt1: LingkupMateri[];
  smt2: LingkupMateri[];
}

export interface Subject {
  id: string;
  kode: string;
  nama: string;
  kelompok: 'Wajib' | 'Muatan Lokal' | 'Pilihan';
  kelasTarget: number[]; // [1, 2, 3, 4, 5, 6]
  kktp: number; // Kriteria Ketercapaian Tujuan Pembelajaran, misal 75
  acuanCp?: string; // Referensi CP resmi (misal Kepka BSKAP 046/H/KR/2025)
  lingkupMateriSmt1: LingkupMateri[];
  lingkupMateriSmt2: LingkupMateri[];
  lingkupMateriByClass?: Record<number, ClassLingkupMateri>;
}

export interface TPSlotScore {
  tpId: string;
  score: number | null;
}

export interface GradeRecord {
  id: string;
  studentId: string;
  tahunAjaran: string;
  semester: '1' | '2';
  kelas: number;
  subjectId: string;
  tpScores: TPSlotScore[];
  rataTp: number | null;
  sasScore: number | null;
  nilaiAkhir: number | null;
  deskripsiTinggi: string;
  deskripsiRendah: string;
  statusLengkap: boolean;
  updatedAt: string;
}

export interface StudentExtracurricular {
  id: string;
  namaKegiatan: string;
  predikat: 'Sangat Baik' | 'Baik' | 'Cukup';
  keterangan: string;
}

export interface StudentAttendance {
  sakit: number;
  izin: number;
  tanpaKeterangan: number;
}

export interface StudentPhysical {
  tinggiBadan?: number;
  beratBadan?: number;
  pendengaran?: string;
  penglihatan?: string;
  gigi?: string;
}

export interface RaporMeta {
  id: string;
  studentId: string;
  tahunAjaran: string;
  semester: '1' | '2';
  kelas: number;
  catatanWaliKelas: string;
  statusKenaikan?: 'Naik ke Kelas ' | 'Tinggal di Kelas ' | 'Lulus dari Satuan Pendidikan' | 'Belum Ditentukan';
  targetKelasKenaikan?: number;
  attendance: StudentAttendance;
  ekstrakurikuler: StudentExtracurricular[];
  physical?: StudentPhysical;
  isPublished: boolean;
  publishedAt?: string;
  isApprovedByKepsek: boolean;
  approvedAt?: string;
}

export interface AssessmentRule {
  bobotTP: number; // default 60%
  bobotSAS: number; // default 40%
  pembulatan: 'bulat' | 'desimal1' | 'desimal2';
  kktpDefault: number;
}

export interface AcademicYearConfig {
  id: string;
  nama: string; // "2026/2027"
  status: 'Aktif' | 'Arsip';
  semesterAktif: '1' | '2';
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  detail: string;
}

export interface AppDatabase {
  version: number;
  school: SchoolProfile;
  users: User[];
  teachers: Teacher[];
  students: Student[];
  subjects: Subject[];
  grades: GradeRecord[];
  raporMetas: RaporMeta[];
  rules: AssessmentRule;
  academicYears: AcademicYearConfig[];
  logs: AuditLog[];
  lastSavedAt: string;
}
