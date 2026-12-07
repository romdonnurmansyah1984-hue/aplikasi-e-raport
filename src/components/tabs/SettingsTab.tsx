import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AssessmentRule } from '../../types';
import { Settings, Save, Calculator, Calendar, Plus, Archive, Check } from 'lucide-react';

export const SettingsTab: React.FC = () => {
  const { db, updateRules, isSaving, addToast } = useApp();
  const [rules, setRules] = useState<AssessmentRule>(db.rules);

  const [newYearName, setNewYearName] = useState('');
  const [showAddYearModal, setShowAddYearModal] = useState(false);

  const handleSaveRules = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rules.bobotTP + rules.bobotSAS !== 100) {
      addToast('error', 'Total bobot LM/TP dan SAS harus berjumlah 100%');
      return;
    }
    await updateRules(rules);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
          <Settings className="w-5 h-5 text-blue-600" />
          <span>Pengaturan Rumus Penilaian & Manajemen Tahun Ajaran</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Sesuaikan bobot komponen penilaian Kurikulum Merdeka dan pembulatan nilai rapor {db.school.nama || 'Sekolah Dasar'}.
        </p>
      </div>

      {/* Form Bobot & Aturan Penilaian */}
      <form onSubmit={handleSaveRules} className="space-y-6">
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900 border-b pb-2 flex items-center gap-2">
            <Calculator className="w-4 h-4 text-blue-600" />
            <span>1. Formula Pembobotan Nilai Akhir (NA) Rapor</span>
          </h3>

          <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 text-xs text-blue-900">
            <div className="font-bold mb-1">Rumus Perhitungan Nilai Rapor:</div>
            <code className="bg-white px-2.5 py-1 rounded-md border border-blue-300 font-mono font-bold text-xs inline-block">
              NA = ( (Rata-Rata Formatif LM × {rules.bobotTP}%) + (SAS × {rules.bobotSAS}%) ) / 100
            </code>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Bobot Sumatif Lingkup Materi / Formatif (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={rules.bobotTP}
                onChange={(e) =>
                  setRules({
                    ...rules,
                    bobotTP: Number(e.target.value),
                    bobotSAS: 100 - Number(e.target.value),
                  })
                }
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-900"
              />
              <span className="text-[11px] text-slate-400 mt-0.5 block">
                Biasanya 60% untuk penilaian berbasis proses pembelajaran.
              </span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Bobot Sumatif Akhir Semester (SAS) (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={rules.bobotSAS}
                onChange={(e) =>
                  setRules({
                    ...rules,
                    bobotSAS: Number(e.target.value),
                    bobotTP: 100 - Number(e.target.value),
                  })
                }
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-900"
              />
              <span className="text-[11px] text-slate-400 mt-0.5 block">
                Biasanya 40% untuk tes/non-tes di akhir semester.
              </span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Metode Pembulatan Nilai</label>
              <select
                value={rules.pembulatan}
                onChange={(e) => setRules({ ...rules, pembulatan: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-900"
              >
                <option value="bulat">Bilangan Bulat (Contoh: 85)</option>
                <option value="desimal1">1 Desimal (Contoh: 85.3)</option>
                <option value="desimal2">2 Desimal (Contoh: 85.25)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                KKTP Standar Satuan Pendidikan
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={rules.kktpDefault}
                onChange={(e) => setRules({ ...rules, kktpDefault: Number(e.target.value) })}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-900"
              />
              <span className="text-[11px] text-slate-400 mt-0.5 block">
                Batas capaian kompetensi dasar untuk narasi deskripsi.
              </span>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Aturan Penilaian</span>
            </button>
          </div>
        </div>
      </form>

      {/* Pengelolaan Tahun Ajaran */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span>2. Pengelolaan Tahun Ajaran & Riwayat Nilai</span>
          </h3>
          <span className="text-xs text-slate-500">Struktur Multi-Tahun</span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Setiap nilai terikat secara ketat pada tahun ajaran, semester, kelas, siswa, dan mata pelajaran. Menambahkan tahun ajaran baru atau beralih tahun ajaran tidak akan menghapus nilai tahun sebelumnya.
        </p>

        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden text-xs">
          {db.academicYears.map((ay) => (
            <div key={ay.id} className="p-3.5 flex items-center justify-between bg-white hover:bg-slate-50">
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${
                    ay.status === 'Aktif'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-sm">{ay.nama}</div>
                  <div className="text-[11px] text-slate-500">
                    Semester Aktif: Semester {ay.semesterAktif}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    ay.status === 'Aktif'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {ay.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
