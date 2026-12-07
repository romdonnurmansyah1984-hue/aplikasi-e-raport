import * as XLSX from 'xlsx';
import { AppDatabase, GradeRecord, Student, Subject, Teacher } from '../types';
import { getSubjectLMs } from './gradeCalculation';

export async function parseExcelFile(file: File): Promise<{
  sheetNames: string[];
  data: any[];
  sheets: Record<string, any[]>;
}> {
  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  const sheetNames = workbook.SheetNames;
  const sheets: Record<string, any[]> = {};

  for (const name of sheetNames) {
    const sheet = workbook.Sheets[name];
    sheets[name] = XLSX.utils.sheet_to_json(sheet, { defval: '' });
  }

  const primaryData = sheetNames.length > 0 ? sheets[sheetNames[0]] : [];
  return { sheetNames, data: primaryData, sheets };
}

function toFileSlug(name?: string): string {
  const cleaned = (name || 'Sekolah')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || 'Sekolah';
}

export function exportStudentsToExcel(
  students: Student[],
  format: 'xlsx' | 'csv' = 'xlsx',
  schoolName?: string
) {
  const exportData = students.map((s, index) => ({
    No: index + 1,
    'ID Siswa': s.id,
    NIS: s.nis,
    NISN: s.nisn,
    'Nama Lengkap': s.nama,
    'Jenis Kelamin (L/P)': s.jenisKelamin,
    'Tempat Lahir': s.tempatLahir,
    'Tanggal Lahir (YYYY-MM-DD)': s.tanggalLahir,
    'Nama Ayah': s.namaAyah,
    'Nama Ibu': s.namaIbu,
    Alamat: s.alamat,
    Kelas: s.kelas,
    Rombel: s.rombel,
    'Tahun Masuk': s.tahunMasuk,
    Status: s.status,
    Keterangan: s.keterangan,
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Siswa');

  const slug = toFileSlug(schoolName);
  if (format === 'csv') {
    XLSX.writeFile(workbook, `Data_Siswa_${slug}_${Date.now()}.csv`, { bookType: 'csv' });
  } else {
    XLSX.writeFile(workbook, `Data_Siswa_${slug}_${Date.now()}.xlsx`, { bookType: 'xlsx' });
  }
}

export function exportTeachersToExcel(
  teachers: Teacher[],
  format: 'xlsx' | 'csv' = 'xlsx',
  schoolName?: string
) {
  const exportData = teachers.map((t, index) => ({
    No: index + 1,
    'ID Guru': t.id,
    NIP: t.nip || '-',
    'Nama Lengkap': t.nama,
    Gelar: t.gelar,
    Jabatan: t.jabatan,
    'Kelas Diampu (Wali Kelas)': t.kelasDiampu ? `Kelas ${t.kelasDiampu}` : '-',
    'Mata Pelajaran': t.mapel || '-',
    Status: t.statusAktif ? 'Aktif' : 'Non-Aktif',
    Keterangan: t.keterangan,
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Guru & PTK');

  const slug = toFileSlug(schoolName);
  if (format === 'csv') {
    XLSX.writeFile(workbook, `Data_Guru_${slug}_${Date.now()}.csv`, { bookType: 'csv' });
  } else {
    XLSX.writeFile(workbook, `Data_Guru_${slug}_${Date.now()}.xlsx`, { bookType: 'xlsx' });
  }
}

export function exportGradesToExcel(
  grades: GradeRecord[],
  students: Student[],
  subjects: Subject[],
  kelas: number,
  semester: '1' | '2',
  tahunAjaran: string,
  schoolName?: string
) {
  const filteredStudents = students.filter((s) => s.kelas === kelas);
  const applicableSubjects = subjects.filter((s) => s.kelasTarget.includes(kelas));

  const rows: any[] = [];

  for (const std of filteredStudents) {
    for (const sbj of applicableSubjects) {
      const rec = grades.find(
        (g) =>
          g.studentId === std.id &&
          g.subjectId === sbj.id &&
          g.semester === semester &&
          g.tahunAjaran === tahunAjaran
      );

      const lms = getSubjectLMs(sbj, kelas, semester);
      const hasMatchingTpId = rec?.tpScores.some((s) => lms.some((l) => l.id === s.tpId));
      const rowObj: any = {
        'NISN Siswa': std.nisn,
        'Nama Siswa': std.nama,
        Kelas: kelas,
        Semester: semester,
        'Tahun Ajaran': tahunAjaran,
        'Kode Mapel': sbj.kode,
        'Mata Pelajaran': sbj.nama,
      };

      lms.forEach((lm, idx) => {
        const slot = hasMatchingTpId
          ? rec?.tpScores.find((s) => s.tpId === lm.id)
          : rec?.tpScores[idx];
        rowObj[`Nilai ${lm.kode || `LM${idx + 1}`}`] =
          slot?.score !== null && slot?.score !== undefined ? slot.score : '';
      });

      rowObj['Rata-Rata Formatif'] = rec?.rataTp ?? '';
      rowObj['Nilai Sumatif Akhir Semester'] = rec?.sasScore ?? '';
      rowObj['Nilai Akhir Rapor'] = rec?.nilaiAkhir ?? '';
      rowObj['Deskripsi Capaian Tertinggi'] = rec?.deskripsiTinggi ?? '';
      rowObj['Deskripsi Perlu Peningkatan'] = rec?.deskripsiRendah ?? '';

      rows.push(rowObj);
    }
  }

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, `Nilai Kls ${kelas} Smt ${semester}`);

  const slug = toFileSlug(schoolName);
  XLSX.writeFile(
    workbook,
    `Rekap_Nilai_${slug}_Kelas_${kelas}_Semester_${semester}_${tahunAjaran.replace('/', '-')}.xlsx`
  );
}

export function downloadStudentTemplate(schoolName?: string, defaultCity?: string) {
  const city = defaultCity?.trim() || 'Kota/Kabupaten';
  const sampleData = [
    {
      NIS: '26270101',
      NISN: '0161234567',
      'Nama Lengkap': 'Ahmad Fauzan',
      'Jenis Kelamin (L/P)': 'L',
      'Tempat Lahir': city,
      'Tanggal Lahir (YYYY-MM-DD)': '2019-03-15',
      'Nama Ayah': 'Umar Bakri',
      'Nama Ibu': 'Siti Maryam',
      Alamat: `Jl. Pendidikan No. 1, ${city}`,
      Kelas: 1,
      Rombel: '1',
      'Tahun Masuk': '2026',
      Status: 'Aktif',
      Keterangan: 'Siswa Baru',
    },
    {
      NIS: '26270102',
      NISN: '0167654321',
      'Nama Lengkap': 'Salwa Nur Azizah',
      'Jenis Kelamin (L/P)': 'P',
      'Tempat Lahir': city,
      'Tanggal Lahir (YYYY-MM-DD)': '2019-08-20',
      'Nama Ayah': 'Aziz Suhendar',
      'Nama Ibu': 'Nenden Nurjanah',
      Alamat: `Jl. Merdeka No. 10, ${city}`,
      Kelas: 1,
      Rombel: '1',
      'Tahun Masuk': '2026',
      Status: 'Aktif',
      Keterangan: 'Siswa Baru',
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Template Siswa');
  const slug = toFileSlug(schoolName);
  XLSX.writeFile(workbook, `Template_Impor_Siswa_${slug}.xlsx`);
}

export function downloadGradeTemplate(
  students: Student[],
  subject: Subject,
  kelas: number,
  semester: '1' | '2'
) {
  const filteredStudents = students.filter((s) => s.kelas === kelas);
  const lms = getSubjectLMs(subject, kelas, semester);

  const sampleRows = filteredStudents.map((std, i) => {
    const row: any = {
      No: i + 1,
      'ID Siswa': std.id,
      NIS: std.nis,
      NISN: std.nisn,
      'Nama Siswa': std.nama,
      Kelas: std.kelas,
      'Kode Mapel': subject.kode,
      'Mata Pelajaran': subject.nama,
    };
    lms.forEach((lm, idx) => {
      const label = lm.elemen || lm.judul;
      row[`${lm.kode || `LM${idx + 1}`} (${label})`] = 85;
    });
    row['Sumatif Akhir Semester (SAS)'] = 88;
    return row;
  });

  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Format Nilai');
  XLSX.writeFile(
    workbook,
    `Template_Nilai_Kls${kelas}_${subject.kode}_Smt${semester}.xlsx`
  );
}

export function importStudentsFromRows(
  rows: any[],
  existingStudents: Student[],
  defaults?: { tempatLahir?: string; alamat?: string }
): {
  added: Student[];
  updated: Student[];
  errors: string[];
} {
  const added: Student[] = [];
  const updated: Student[] = [];
  const errors: string[] = [];

  rows.forEach((row, index) => {
    const rowNum = index + 2; // header is row 1
    const nama = row['Nama Lengkap'] || row['Nama'] || row['nama'] || row['NAMA'];
    const nisn = String(row['NISN'] || row['nisn'] || '').trim();
    const nis = String(row['NIS'] || row['nis'] || '').trim();

    if (!nama || !nisn) {
      errors.push(`Baris ${rowNum}: Nama dan NISN wajib diisi.`);
      return;
    }

    const jkRaw = String(row['Jenis Kelamin (L/P)'] || row['Jenis Kelamin'] || row['JK'] || 'L').toUpperCase();
    const jenisKelamin: 'L' | 'P' = jkRaw.startsWith('P') ? 'P' : 'L';
    const kelas = Number(row['Kelas'] || row['kelas'] || 1);
    const validKelas = isNaN(kelas) || kelas < 1 || kelas > 6 ? 1 : kelas;

    const existing = existingStudents.find((s) => s.nisn === nisn || (nis && s.nis === nis));

    const studentObj: Student = {
      id: existing ? existing.id : `std-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      nis: nis || (existing ? existing.nis : `26270${validKelas}${Math.floor(Math.random() * 90 + 10)}`),
      nisn: nisn,
      nama: String(nama).trim(),
      jenisKelamin,
      tempatLahir: String(row['Tempat Lahir'] || defaults?.tempatLahir || '-'),
      tanggalLahir: String(row['Tanggal Lahir (YYYY-MM-DD)'] || row['Tanggal Lahir'] || '2019-01-01'),
      namaAyah: String(row['Nama Ayah'] || '-'),
      namaIbu: String(row['Nama Ibu'] || '-'),
      alamat: String(row['Alamat'] || defaults?.alamat || '-'),
      kelas: validKelas,
      rombel: String(row['Rombel'] || `${validKelas}`),
      tahunMasuk: String(row['Tahun Masuk'] || '2026'),
      status: 'Aktif',
      keterangan: String(row['Keterangan'] || 'Impor Excel'),
    };

    if (existing) {
      updated.push(studentObj);
    } else {
      added.push(studentObj);
    }
  });

  return { added, updated, errors };
}

export function exportFullBackupJSON(db: AppDatabase) {
  const jsonStr = JSON.stringify(db, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const slug = toFileSlug(db.school?.nama);
  a.download = `Cadangan_Lengkap_Rapor_${slug}_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
