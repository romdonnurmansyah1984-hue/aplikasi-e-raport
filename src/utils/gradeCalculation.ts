import { AssessmentRule, LingkupMateri, Subject, TPSlotScore } from '../types';

export function getSubjectLMs(
  subject: Subject | undefined,
  kelas: number,
  semester: '1' | '2'
): LingkupMateri[] {
  if (!subject) return [];
  const classBucket = subject.lingkupMateriByClass?.[kelas];
  if (classBucket) {
    return semester === '1' ? classBucket.smt1 : classBucket.smt2;
  }
  return semester === '1' ? subject.lingkupMateriSmt1 : subject.lingkupMateriSmt2;
}

export function formatCapaianClause(text: string): string {
  const cleaned = text.trim().replace(/\.+$/, '');
  if (!cleaned) return '';
  // Lowercase first letter unless the first word is an all-caps acronym (e.g., UUD, NKRI, KPK)
  const firstWord = cleaned.split(/\s+/)[0] || '';
  if (firstWord.length > 1 && firstWord === firstWord.toUpperCase()) {
    return cleaned;
  }
  return cleaned.charAt(0).toLowerCase() + cleaned.slice(1);
}

export function calculateRataTP(scores: TPSlotScore[]): number | null {
  const validScores = scores
    .map((s) => s.score)
    .filter((v): v is number => v !== null && v !== undefined && !isNaN(v));

  if (validScores.length === 0) return null;
  const sum = validScores.reduce((acc, curr) => acc + curr, 0);
  return Math.round(sum / validScores.length);
}

export function calculateNilaiAkhir(
  rataTp: number | null,
  sas: number | null,
  rule: AssessmentRule
): number | null {
  if (rataTp === null && sas === null) return null;
  
  // If only one is present, calculate proportionately or return partial
  if (rataTp === null && sas !== null) return sas;
  if (rataTp !== null && sas === null) return rataTp;

  const totalBobot = (rule.bobotTP || 60) + (rule.bobotSAS || 40);
  const weighted = ((rataTp! * (rule.bobotTP || 60)) + (sas! * (rule.bobotSAS || 40))) / totalBobot;

  if (rule.pembulatan === 'desimal1') {
    return Math.round(weighted * 10) / 10;
  } else if (rule.pembulatan === 'desimal2') {
    return Math.round(weighted * 100) / 100;
  }
  return Math.round(weighted);
}

export function generateDescriptions(
  tpScores: TPSlotScore[],
  lingkupMateriList: LingkupMateri[],
  kktp: number = 75
): { deskripsiTinggi: string; deskripsiRendah: string } {
  const scoredItems = tpScores
    .map((slot) => {
      const lm = lingkupMateriList.find((l) => l.id === slot.tpId);
      return {
        score: slot.score,
        lm,
      };
    })
    .filter((item): item is { score: number; lm: LingkupMateri } => item.score !== null && item.lm !== undefined);

  if (scoredItems.length === 0) {
    return { deskripsiTinggi: '', deskripsiRendah: '' };
  }

  // Sort descending
  scoredItems.sort((a, b) => b.score - a.score);

  const highest = scoredItems[0];
  const lowest = scoredItems[scoredItems.length - 1];
  const highClause = formatCapaianClause(highest.lm.capaian);
  const lowClause = formatCapaianClause(lowest.lm.capaian);

  let deskripsiTinggi = '';
  if (highest.score >= kktp) {
    deskripsiTinggi = `Menunjukkan penguasaan yang sangat baik dalam ${highClause}.`;
  } else {
    deskripsiTinggi = `Menunjukkan penguasaan yang cukup dalam ${highClause}.`;
  }

  let deskripsiRendah = '';
  if (lowest.score < kktp) {
    deskripsiRendah = `Perlu bimbingan dan pendampingan lebih lanjut dalam ${lowClause}.`;
  } else if (lowest.score !== highest.score) {
    deskripsiRendah = `Perlu peningkatan dan pembiasaan dalam ${lowClause}.`;
  } else {
    deskripsiRendah = `Perlu mempertahankan konsistensi capaian dalam seluruh tujuan pembelajaran.`;
  }

  return { deskripsiTinggi, deskripsiRendah };
}

export function validateScore(value: any): number | null {
  if (value === '' || value === null || value === undefined) return null;
  const num = Number(value);
  if (isNaN(num)) return null;
  if (num < 0) return 0;
  if (num > 100) return 100;
  return Math.round(num);
}
