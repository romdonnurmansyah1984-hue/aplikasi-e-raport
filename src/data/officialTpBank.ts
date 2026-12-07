import { ClassLingkupMateri, LingkupMateri, Subject } from '../types';

export const CP_BSKAP_046_2025 = 'Kepka BSKAP No. 046/H/KR/2025';
export const CP_BKPDM_020_2026 = 'Kepka BKPDM No. 020 Tahun 2026 (CP Agama)';

type TpTuple = [smt: 1 | 2, kode: string, elemen: string, capaian: string];

function buildClassBuckets(
  kelasRows: Record<number, TpTuple[]>
): Record<number, ClassLingkupMateri> {
  const result: Record<number, ClassLingkupMateri> = {};
  for (const [kStr, rows] of Object.entries(kelasRows)) {
    const k = Number(kStr);
    const smt1: LingkupMateri[] = [];
    const smt2: LingkupMateri[] = [];
    for (const [smt, kode, elemen, capaian] of rows) {
      const item: LingkupMateri = {
        id: kode.toLowerCase(),
        kode,
        judul: elemen,
        elemen,
        capaian,
      };
      if (smt === 1) smt1.push(item);
      else smt2.push(item);
    }
    result[k] = { smt1, smt2 };
  }
  return result;
}

function makeSubject(config: {
  id: string;
  kode: string;
  nama: string;
  kelompok: Subject['kelompok'];
  kelasTarget: number[];
  acuanCp: string;
  rows: Record<number, TpTuple[]>;
}): Subject {
  const byClass = buildClassBuckets(config.rows);
  const firstClass = config.kelasTarget[0] || 1;
  return {
    id: config.id,
    kode: config.kode,
    nama: config.nama,
    kelompok: config.kelompok,
    kelasTarget: config.kelasTarget,
    kktp: 75,
    acuanCp: config.acuanCp,
    lingkupMateriSmt1: byClass[firstClass]?.smt1 || [],
    lingkupMateriSmt2: byClass[firstClass]?.smt2 || [],
    lingkupMateriByClass: byClass,
  };
}

// 1. Pendidikan Agama Islam dan Budi Pekerti (Kelas 1-6) — CP Agama 020/2026
const PAI_SUBJECT = makeSubject({
  id: 'sbj-pai',
  kode: 'PAI',
  nama: 'Pendidikan Agama Islam dan Budi Pekerti',
  kelompok: 'Wajib',
  kelasTarget: [1, 2, 3, 4, 5, 6],
  acuanCp: CP_BKPDM_020_2026,
  rows: {
    1: [
      [1, '1-PAI-01', 'Al-Qur’an Hadis', 'Membaca dan membedakan huruf hijaiah serta harakat fathah, kasrah, dan damah dengan tepat.'],
      [1, '1-PAI-02', 'Al-Qur’an Hadis', 'Melafalkan dan menghafal Surah al-Fatihah dengan bimbingan secara benar.'],
      [1, '1-PAI-03', 'Akidah', 'Menyebutkan enam rukun iman dan menunjukkan keyakinan kepada Allah Swt. melalui contoh ciptaan-Nya.'],
      [1, '1-PAI-04', 'Akhlak', 'Membiasakan ucapan pujian kepada Allah Swt. serta perilaku bersih dan santun dalam keseharian.'],
      [2, '1-PAI-05', 'Fikih', 'Melafalkan dua kalimat syahadat dan menyebutkan lima rukun Islam secara berurutan.'],
      [2, '1-PAI-06', 'Fikih', 'Mempraktikkan tata cara bersuci sederhana dan gerakan pokok salat fardu dengan bimbingan.'],
      [2, '1-PAI-07', 'Sejarah Peradaban Islam', 'Menceritakan kembali keteladanan nabi pilihan secara sederhana.'],
      [2, '1-PAI-08', 'Akhlak', 'Menunjukkan perilaku menjaga kebersihan diri dan menghormati orang tua serta guru.'],
    ],
    2: [
      [1, '2-PAI-01', 'Al-Qur’an Hadis', 'Membaca huruf hijaiah bersambung dan menghafal surah pendek pilihan secara lancar.'],
      [1, '2-PAI-02', 'Al-Qur’an Hadis', 'Menyampaikan isi sederhana hadis tentang kebersihan dan menerapkannya di sekolah.'],
      [1, '2-PAI-03', 'Akidah', 'Menjelaskan makna beberapa asmaulhusna dan menyebutkan malaikat beserta tugasnya.'],
      [1, '2-PAI-04', 'Akhlak', 'Membiasakan sikap jujur, disiplin, dan memuji Allah Swt. dalam kegiatan sehari-hari.'],
      [2, '2-PAI-05', 'Fikih', 'Mempraktikkan urutan bersuci dan tata cara salat fardu sesuai tuntunan dasar.'],
      [2, '2-PAI-06', 'Fikih', 'Melafalkan zikir dan doa sesudah salat serta menjelaskan kegunaannya.'],
      [2, '2-PAI-07', 'Sejarah Peradaban Islam', 'Menceritakan sikap terpuji beberapa nabi dan rasul yang dapat diteladani.'],
      [2, '2-PAI-08', 'Akidah', 'Menjelaskan iman kepada Allah Swt. dan malaikat melalui contoh perilaku baik.'],
    ],
    3: [
      [1, '3-PAI-01', 'Al-Qur’an Hadis', 'Membaca dan menulis huruf hijaiah bersambung serta menghafal surah pendek pilihan.'],
      [1, '3-PAI-02', 'Akidah', 'Menjelaskan sifat-sifat Allah Swt. dan meneladani makna beberapa asmaulhusna.'],
      [1, '3-PAI-03', 'Akhlak', 'Menerapkan sikap berbaik sangka kepada Allah Swt. dan berbakti kepada orang tua.'],
      [1, '3-PAI-04', 'Fikih', 'Mempraktikkan azan dan ikamah sesuai urutan dan lafal yang benar.'],
      [2, '3-PAI-05', 'Al-Qur’an Hadis', 'Menjelaskan pesan surah pendek dan hadis tentang kewajiban salat.'],
      [2, '3-PAI-06', 'Akidah', 'Menjelaskan iman kepada kitab-kitab Allah Swt. beserta contoh pengamalannya.'],
      [2, '3-PAI-07', 'Fikih', 'Mempraktikkan tata cara salat Jumat secara sederhana melalui simulasi.'],
      [2, '3-PAI-08', 'Sejarah Peradaban Islam', 'Menceritakan kehidupan Nabi Muhammad saw. sebelum menjadi rasul dan mengambil keteladanannya.'],
    ],
    4: [
      [1, '4-PAI-01', 'Al-Qur’an Hadis', 'Membaca dan menulis huruf hijaiah bersambung serta menjelaskan isi surah pendek pilihan.'],
      [1, '4-PAI-02', 'Akidah', 'Menjelaskan iman kepada rasul-rasul Allah Swt. dan meneladani sifat wajib rasul.'],
      [1, '4-PAI-03', 'Akhlak', 'Menerapkan akhlak santun terhadap orang tua, keluarga, dan guru dalam keseharian.'],
      [1, '4-PAI-04', 'Fikih', 'Mempraktikkan tata cara salat sunah pilihan dan menjelaskan manfaatnya.'],
      [2, '4-PAI-05', 'Al-Qur’an Hadis', 'Menghafal hadis tentang menjaga hubungan baik dengan sesama dan menerapkan pesannya.'],
      [2, '4-PAI-06', 'Akidah', 'Menjelaskan makna asmaulhusna dan sifat-sifat Allah Swt. melalui contoh konkret.'],
      [2, '4-PAI-07', 'Fikih', 'Menjelaskan tanda balig serta tanggung jawab ibadah yang menyertainya.'],
      [2, '4-PAI-08', 'Sejarah Peradaban Islam', 'Menceritakan perjuangan Nabi Muhammad saw. pada periode Makkah beserta nilai keteladanannya.'],
    ],
    5: [
      [1, '5-PAI-01', 'Al-Qur’an Hadis', 'Membaca dan menulis huruf hijaiah bersambung serta menjelaskan pesan surah pendek pilihan.'],
      [1, '5-PAI-02', 'Akidah', 'Menjelaskan iman kepada hari akhir dan menunjukkan perilaku bertanggung jawab.'],
      [1, '5-PAI-03', 'Akhlak', 'Membiasakan berdoa dan bertawakal kepada Allah Swt. dalam berbagai kegiatan.'],
      [1, '5-PAI-04', 'Fikih', 'Menjelaskan dan mempraktikkan ketentuan puasa wajib serta puasa sunah sesuai kemampuan.'],
      [2, '5-PAI-05', 'Al-Qur’an Hadis', 'Menjelaskan pesan hadis tentang berbuat baik kepada orang tua, guru, dan teman.'],
      [2, '5-PAI-06', 'Akidah', 'Menjelaskan makna beberapa asmaulhusna dan penerapannya dalam kehidupan.'],
      [2, '5-PAI-07', 'Fikih', 'Membedakan makanan dan minuman halal serta haram berdasarkan contoh sehari-hari.'],
      [2, '5-PAI-08', 'Sejarah Peradaban Islam', 'Menceritakan peristiwa penting kehidupan Nabi Muhammad saw. pada periode Madinah.'],
    ],
    6: [
      [1, '6-PAI-01', 'Al-Qur’an Hadis', 'Menjelaskan isi surah pendek dan hadis tentang berbuat baik kepada sesama.'],
      [1, '6-PAI-02', 'Akidah', 'Menjelaskan iman kepada qada dan qadar serta menunjukkan sikap ikhtiar dan tawakal.'],
      [1, '6-PAI-03', 'Akhlak', 'Menerapkan akhlak baik kepada teman, tetangga, dan pemeluk agama lain.'],
      [1, '6-PAI-04', 'Fikih', 'Menjelaskan ketentuan zakat, infak, dan sedekah serta menyajikan contoh penerapannya.'],
      [2, '6-PAI-05', 'Al-Qur’an Hadis', 'Membaca dan menulis penggalan ayat atau hadis pilihan dengan benar sesuai kemampuan.'],
      [2, '6-PAI-06', 'Akhlak', 'Menunjukkan kepedulian terhadap hewan dan tumbuhan sebagai wujud akhlak terpuji.'],
      [2, '6-PAI-07', 'Fikih', 'Menjelaskan pengertian wakaf dan membedakannya dari zakat, infak, dan sedekah.'],
      [2, '6-PAI-08', 'Sejarah Peradaban Islam', 'Menceritakan keteladanan khulafaurasyidin dan menghubungkannya dengan kehidupan sehari-hari.'],
    ],
  },
});

// 2. Pendidikan Pancasila (Kelas 1-6) — CP 046/2025
const PP_SUBJECT = makeSubject({
  id: 'sbj-pancasila',
  kode: 'PANCASILA',
  nama: 'Pendidikan Pancasila',
  kelompok: 'Wajib',
  kelasTarget: [1, 2, 3, 4, 5, 6],
  acuanCp: CP_BSKAP_046_2025,
  rows: {
    1: [
      [1, '1-PP-01', 'Pancasila', 'Mengenali bendera Merah Putih, lagu Indonesia Raya, dan lambang negara Garuda Pancasila.'],
      [1, '1-PP-02', 'Pancasila', 'Menyebutkan simbol dan bunyi sila-sila Pancasila dengan bantuan gambar.'],
      [1, '1-PP-03', 'UUD NRI Tahun 1945', 'Mengidentifikasi aturan sederhana di rumah dan alasan mematuhinya.'],
      [1, '1-PP-04', 'Bhinneka Tunggal Ika', 'Menyebutkan identitas diri, hobi, dan bahasa yang digunakan di lingkungan keluarga.'],
      [2, '1-PP-05', 'Pancasila', 'Menunjukkan contoh perilaku sesuai nilai Pancasila dalam keluarga.'],
      [2, '1-PP-06', 'UUD NRI Tahun 1945', 'Menceritakan pengalaman menaati aturan dan akibat jika aturan dilanggar.'],
      [2, '1-PP-07', 'Bhinneka Tunggal Ika', 'Menghargai perbedaan hobi, bahasa, dan kebiasaan teman.'],
      [2, '1-PP-08', 'NKRI', 'Mengenali lingkungan rumah dan sekolah serta bekerja sama menjaga kebersihannya.'],
    ],
    2: [
      [1, '2-PP-01', 'Pancasila', 'Menjelaskan hubungan simbol dengan sila-sila Pancasila melalui contoh sederhana.'],
      [1, '2-PP-02', 'Pancasila', 'Memberi contoh penerapan nilai Pancasila dalam kegiatan keluarga.'],
      [1, '2-PP-03', 'UUD NRI Tahun 1945', 'Menceritakan aturan di rumah dan manfaatnya bagi seluruh anggota keluarga.'],
      [1, '2-PP-04', 'Bhinneka Tunggal Ika', 'Menjelaskan arti sederhana semboyan Bhinneka Tunggal Ika.'],
      [2, '2-PP-05', 'UUD NRI Tahun 1945', 'Mempraktikkan perilaku menaati kesepakatan keluarga dengan penuh tanggung jawab.'],
      [2, '2-PP-06', 'Bhinneka Tunggal Ika', 'Menghargai identitas teman yang berbeda bahasa, agama, atau kebiasaan.'],
      [2, '2-PP-07', 'NKRI', 'Mengidentifikasi ciri lingkungan tempat tinggal dan sekolah sebagai bagian Indonesia.'],
      [2, '2-PP-08', 'NKRI', 'Mempraktikkan kerja sama menjaga lingkungan dalam kelompok yang beragam.'],
    ],
    3: [
      [1, '3-PP-01', 'Pancasila', 'Mengidentifikasi makna setiap sila Pancasila melalui contoh kehidupan sehari-hari.'],
      [1, '3-PP-02', 'UUD NRI Tahun 1945', 'Menjelaskan aturan sekolah dan melaksanakannya secara konsisten.'],
      [1, '3-PP-03', 'Bhinneka Tunggal Ika', 'Mengidentifikasi keragaman budaya, bahasa, dan kebiasaan keluarga serta teman.'],
      [1, '3-PP-04', 'NKRI', 'Mengenali RT, RW, desa atau kelurahan sebagai bagian dari wilayah Indonesia.'],
      [2, '3-PP-05', 'Pancasila', 'Menceritakan karakter terpuji tokoh perumus Pancasila dan meneladaninya.'],
      [2, '3-PP-06', 'UUD NRI Tahun 1945', 'Membedakan hak dan kewajiban sebagai anggota keluarga serta warga sekolah.'],
      [2, '3-PP-07', 'Bhinneka Tunggal Ika', 'Menunjukkan sikap menghargai perbedaan suku, bahasa, dan agama di sekitar.'],
      [2, '3-PP-08', 'NKRI', 'Mempraktikkan kerja sama dalam kegiatan kelas yang melibatkan teman beragam latar belakang.'],
    ],
    4: [
      [1, '4-PP-01', 'Pancasila', 'Menjelaskan penerapan nilai sila-sila Pancasila dalam lingkungan sekolah dan masyarakat.'],
      [1, '4-PP-02', 'Pancasila', 'Meneladani sikap para perumus Pancasila dan menggunakan bahasa Indonesia sebagai bahasa persatuan.'],
      [1, '4-PP-03', 'UUD NRI Tahun 1945', 'Mengidentifikasi hak dan kewajiban di rumah serta sekolah dan menerapkannya.'],
      [1, '4-PP-04', 'Bhinneka Tunggal Ika', 'Membandingkan keberagaman suku, budaya, bahasa, dan agama di lingkungan sekitar.'],
      [2, '4-PP-05', 'UUD NRI Tahun 1945', 'Menjelaskan manfaat aturan sekolah dan tanggung jawab mematuhinya.'],
      [2, '4-PP-06', 'Bhinneka Tunggal Ika', 'Menunjukkan sikap menghormati identitas budaya keluarga dan teman.'],
      [2, '4-PP-07', 'NKRI', 'Menunjukkan letak kecamatan dan wilayah tempat tinggal dalam kesatuan Indonesia.'],
      [2, '4-PP-08', 'NKRI', 'Mempraktikkan gotong royong untuk menjaga persatuan dalam keberagaman.'],
    ],
    5: [
      [1, '5-PP-01', 'Pancasila', 'Menjelaskan urutan peristiwa penting sejarah kelahiran Pancasila.'],
      [1, '5-PP-02', 'Pancasila', 'Menghubungkan nilai antarsila Pancasila sebagai satu kesatuan yang utuh.'],
      [1, '5-PP-03', 'UUD NRI Tahun 1945', 'Mengidentifikasi norma, hak, dan kewajiban dalam kehidupan sebagai warga negara.'],
      [1, '5-PP-04', 'Bhinneka Tunggal Ika', 'Menyajikan contoh perilaku menjaga keberagaman budaya di lingkungan sekitar.'],
      [2, '5-PP-05', 'Pancasila', 'Meneladani sikap para perumus Pancasila melalui kegiatan nyata di masyarakat.'],
      [2, '5-PP-06', 'UUD NRI Tahun 1945', 'Mengenali isi pokok Pembukaan UUD Negara Republik Indonesia Tahun 1945.'],
      [2, '5-PP-07', 'NKRI', 'Menjelaskan kabupaten/kota dan provinsi tempat tinggal sebagai bagian dari NKRI.'],
      [2, '5-PP-08', 'NKRI', 'Menunjukkan perilaku gotong royong untuk memperkuat persatuan di sekolah.'],
    ],
    6: [
      [1, '6-PP-01', 'Pancasila', 'Menguraikan makna Pancasila sebagai dasar negara dan pandangan hidup bangsa.'],
      [1, '6-PP-02', 'Pancasila', 'Menjelaskan keterkaitan kelima sila dan penerapannya dalam pengambilan keputusan.'],
      [1, '6-PP-03', 'UUD NRI Tahun 1945', 'Mempraktikkan musyawarah untuk menyusun kesepakatan kelas yang adil.'],
      [1, '6-PP-04', 'Bhinneka Tunggal Ika', 'Mengidentifikasi cara menghormati dan melestarikan keberagaman budaya daerah.'],
      [2, '6-PP-05', 'UUD NRI Tahun 1945', 'Menerapkan norma, hak, dan kewajiban sebagai anggota masyarakat secara bertanggung jawab.'],
      [2, '6-PP-06', 'Bhinneka Tunggal Ika', 'Menyajikan gagasan sederhana untuk menjaga tradisi dan budaya dalam keberagaman.'],
      [2, '6-PP-07', 'NKRI', 'Menghubungkan wilayah kabupaten/kota dan provinsi dengan kesatuan wilayah NKRI.'],
      [2, '6-PP-08', 'NKRI', 'Merancang kegiatan gotong royong sebagai wujud menjaga persatuan dan bela negara.'],
    ],
  },
});

// 3. Bahasa Indonesia (Kelas 1-6) — CP 046/2025
const BIN_SUBJECT = makeSubject({
  id: 'sbj-bindo',
  kode: 'BINDO',
  nama: 'Bahasa Indonesia',
  kelompok: 'Wajib',
  kelasTarget: [1, 2, 3, 4, 5, 6],
  acuanCp: CP_BSKAP_046_2025,
  rows: {
    1: [
      [1, '1-BIN-01', 'Menyimak', 'Menyimak percakapan sederhana dan menyebutkan informasi tentang diri serta keluarga.'],
      [1, '1-BIN-02', 'Membaca dan Memirsa', 'Mengenali bunyi huruf dan membaca suku kata serta kata sederhana secara bertahap.'],
      [1, '1-BIN-03', 'Berbicara dan Mempresentasikan', 'Memperkenalkan diri dan menjawab pertanyaan sederhana dengan santun.'],
      [1, '1-BIN-04', 'Menulis', 'Menulis huruf, suku kata, dan kata dengan bentuk serta arah penulisan yang benar.'],
      [2, '1-BIN-05', 'Menyimak', 'Menyampaikan pesan utama dari cerita pendek yang dibacakan guru.'],
      [2, '1-BIN-06', 'Membaca dan Memirsa', 'Membaca kalimat sederhana dan menjelaskan isi bacaan atau gambar.'],
      [2, '1-BIN-07', 'Berbicara dan Mempresentasikan', 'Menceritakan pengalaman sehari-hari dengan kalimat sederhana dan runtut.'],
      [2, '1-BIN-08', 'Menulis', 'Menulis beberapa kalimat sederhana tentang keluarga atau lingkungan sekitar.'],
    ],
    2: [
      [1, '2-BIN-01', 'Menyimak', 'Menyebutkan informasi penting dari percakapan dan cerita yang didengar.'],
      [1, '2-BIN-02', 'Membaca dan Memirsa', 'Membaca teks pendek tentang keluarga dan kesehatan dengan lancar.'],
      [1, '2-BIN-03', 'Berbicara dan Mempresentasikan', 'Mengajukan dan menjawab pertanyaan secara santun sesuai isi pembicaraan.'],
      [1, '2-BIN-04', 'Menulis', 'Menulis kalimat sederhana dengan penggunaan huruf kapital dan tanda titik yang tepat.'],
      [2, '2-BIN-05', 'Menyimak', 'Menjelaskan pesan dan urutan peristiwa dari cerita yang didengarkan.'],
      [2, '2-BIN-06', 'Membaca dan Memirsa', 'Mengidentifikasi informasi penting dalam teks atau tayangan sederhana.'],
      [2, '2-BIN-07', 'Berbicara dan Mempresentasikan', 'Menceritakan kembali isi bacaan menggunakan kata-kata sendiri.'],
      [2, '2-BIN-08', 'Menulis', 'Menulis teks pendek tentang pengalaman dan lingkungan dengan kalimat yang saling berkaitan.'],
    ],
    3: [
      [1, '3-BIN-01', 'Menyimak', 'Menentukan ide pokok informasi dari teks yang dibacakan atau didengarkan.'],
      [1, '3-BIN-02', 'Membaca dan Memirsa', 'Membaca kata baru dan menemukan informasi penting dalam teks sederhana.'],
      [1, '3-BIN-03', 'Berbicara dan Mempresentasikan', 'Menyampaikan pendapat dengan volume suara dan sikap yang sesuai.'],
      [1, '3-BIN-04', 'Menulis', 'Menulis paragraf sederhana dengan kalimat beragam dan ejaan yang tepat.'],
      [2, '3-BIN-05', 'Menyimak', 'Menjelaskan tokoh, peristiwa, dan pesan dalam cerita yang didengarkan.'],
      [2, '3-BIN-06', 'Membaca dan Memirsa', 'Menemukan ide pokok dan ide pendukung dalam teks bacaan.'],
      [2, '3-BIN-07', 'Berbicara dan Mempresentasikan', 'Menceritakan kembali teks yang dibaca secara runtut dan santun.'],
      [2, '3-BIN-08', 'Menulis', 'Menulis teks deskripsi atau narasi sederhana dengan kosakata yang sesuai.'],
    ],
    4: [
      [1, '4-BIN-01', 'Menyimak', 'Mengidentifikasi ide pokok dan informasi rinci dari teks lisan.'],
      [1, '4-BIN-02', 'Membaca dan Memirsa', 'Menjelaskan gagasan utama dan gagasan pendukung dari teks cetak atau digital.'],
      [1, '4-BIN-03', 'Berbicara dan Mempresentasikan', 'Menyampaikan pendapat dan menanggapi diskusi sesuai tata cara.'],
      [1, '4-BIN-04', 'Menulis', 'Menulis teks deskripsi dan narasi menggunakan kalimat bervariasi.'],
      [2, '4-BIN-05', 'Menyimak', 'Menyimpulkan isi dan pesan cerita yang didengarkan.'],
      [2, '4-BIN-06', 'Membaca dan Memirsa', 'Menafsirkan informasi dan pesan dalam teks sastra maupun nonsastra.'],
      [2, '4-BIN-07', 'Berbicara dan Mempresentasikan', 'Mempresentasikan hasil membaca dengan intonasi, gestur, dan pilihan kata yang tepat.'],
      [2, '4-BIN-08', 'Menulis', 'Menulis teks informasi atau prosedur sederhana dengan struktur dan ejaan yang sesuai.'],
    ],
    5: [
      [1, '5-BIN-01', 'Menyimak', 'Menganalisis informasi penting dan hubungan antargagasan dalam teks yang didengar.'],
      [1, '5-BIN-02', 'Membaca dan Memirsa', 'Menganalisis isi, nilai, dan informasi dari teks sastra serta nonsastra.'],
      [1, '5-BIN-03', 'Berbicara dan Mempresentasikan', 'Mempresentasikan gagasan dari bacaan secara efektif dan santun.'],
      [1, '5-BIN-04', 'Menulis', 'Menulis teks laporan hasil pengamatan dengan kalimat kompleks yang jelas.'],
      [2, '5-BIN-05', 'Menyimak', 'Menjelaskan pesan tersurat dan tersirat dari teks sastra yang didengarkan.'],
      [2, '5-BIN-06', 'Membaca dan Memirsa', 'Membandingkan informasi dari dua bacaan atau tayangan sederhana.'],
      [2, '5-BIN-07', 'Berbicara dan Mempresentasikan', 'Menyampaikan perasaan dan pendapat berdasarkan fakta dengan bahasa kreatif.'],
      [2, '5-BIN-08', 'Menulis', 'Menulis teks narasi atau puisi sederhana menggunakan kosakata denotatif dan konotatif.'],
    ],
    6: [
      [1, '6-BIN-01', 'Menyimak', 'Menganalisis informasi, alasan, dan simpulan dari paparan lisan.'],
      [1, '6-BIN-02', 'Membaca dan Memirsa', 'Menelaah informasi serta nilai dalam teks visual dan audiovisual.'],
      [1, '6-BIN-03', 'Berbicara dan Mempresentasikan', 'Menyampaikan gagasan dan tanggapan berdasarkan bukti secara runtut serta santun.'],
      [1, '6-BIN-04', 'Menulis', 'Menulis teks eksplanasi atau laporan berdasarkan hasil pengamatan dan sumber tepercaya.'],
      [2, '6-BIN-05', 'Menyimak', 'Menganalisis isi cerita dan menghubungkan pesan dengan pengalaman sehari-hari.'],
      [2, '6-BIN-06', 'Membaca dan Memirsa', 'Menyimpulkan serta membandingkan informasi dari berbagai teks sederhana.'],
      [2, '6-BIN-07', 'Berbicara dan Mempresentasikan', 'Mempresentasikan karya sastra atau hasil diskusi dengan bahasa yang menarik.'],
      [2, '6-BIN-08', 'Menulis', 'Menulis teks argumentasi sederhana dan karya kreatif menggunakan ejaan serta kosakata yang tepat.'],
    ],
  },
});

// 4. Matematika (Kelas 1-6) — CP 046/2025
const MTK_SUBJECT = makeSubject({
  id: 'sbj-mat',
  kode: 'MAT',
  nama: 'Matematika',
  kelompok: 'Wajib',
  kelasTarget: [1, 2, 3, 4, 5, 6],
  acuanCp: CP_BSKAP_046_2025,
  rows: {
    1: [
      [1, '1-MTK-01', 'Bilangan', 'Membaca, menulis, dan membandingkan bilangan cacah sampai 20 dengan benda konkret.'],
      [1, '1-MTK-02', 'Bilangan', 'Menyusun dan mengurai bilangan sampai 20 menjadi beberapa bagian.'],
      [1, '1-MTK-03', 'Aljabar', 'Mengenali dan melanjutkan pola gambar, warna, atau bunyi sederhana.'],
      [1, '1-MTK-04', 'Geometri', 'Mengenali segitiga, segiempat, lingkaran, dan posisi benda di sekitar.'],
      [2, '1-MTK-05', 'Bilangan', 'Menyelesaikan penjumlahan dan pengurangan sampai 20 menggunakan benda atau gambar.'],
      [2, '1-MTK-06', 'Aljabar', 'Menentukan kesamaan dua kelompok benda menggunakan simbol sama dengan.'],
      [2, '1-MTK-07', 'Pengukuran', 'Membandingkan panjang, berat, dan durasi kegiatan secara langsung.'],
      [2, '1-MTK-08', 'Analisis Data dan Peluang', 'Mengelompokkan benda dan menyajikan banyaknya melalui turus atau piktogram sederhana.'],
    ],
    2: [
      [1, '2-MTK-01', 'Bilangan', 'Membaca, menulis, dan menentukan nilai tempat bilangan cacah sampai 100.'],
      [1, '2-MTK-02', 'Bilangan', 'Membandingkan, mengurutkan, serta menyusun dan mengurai bilangan sampai 100.'],
      [1, '2-MTK-03', 'Aljabar', 'Menemukan pola gambar dan melanjutkannya sesuai aturan yang diamati.'],
      [1, '2-MTK-04', 'Geometri', 'Mengidentifikasi ciri bangun datar dan bangun ruang dalam kehidupan sehari-hari.'],
      [2, '2-MTK-05', 'Bilangan', 'Menyelesaikan penjumlahan dan pengurangan sampai 20 dalam masalah kontekstual.'],
      [2, '2-MTK-06', 'Bilangan', 'Menunjukkan pecahan setengah dan seperempat melalui pembagian benda sama besar.'],
      [2, '2-MTK-07', 'Pengukuran', 'Mengukur panjang dan berat benda menggunakan satuan tidak baku.'],
      [2, '2-MTK-08', 'Analisis Data dan Peluang', 'Membuat serta membaca piktogram atau turus paling banyak empat kategori.'],
    ],
    3: [
      [1, '3-MTK-01', 'Bilangan', 'Membaca, menulis, dan menentukan nilai tempat bilangan cacah sampai 1.000.'],
      [1, '3-MTK-02', 'Bilangan', 'Menyelesaikan penjumlahan dan pengurangan bilangan cacah sampai 1.000.'],
      [1, '3-MTK-03', 'Aljabar', 'Menentukan bilangan yang belum diketahui dalam kalimat penjumlahan atau pengurangan sederhana.'],
      [1, '3-MTK-04', 'Pengukuran', 'Mengukur panjang dan berat dengan satuan baku sentimeter, meter, gram, dan kilogram.'],
      [2, '3-MTK-05', 'Bilangan', 'Menyelesaikan perkalian dan pembagian bilangan cacah sampai 100 dengan model konkret.'],
      [2, '3-MTK-06', 'Bilangan', 'Membandingkan pecahan berpembilang satu menggunakan gambar atau benda konkret.'],
      [2, '3-MTK-07', 'Geometri', 'Mengidentifikasi ciri segitiga, segiempat, dan segi banyak.'],
      [2, '3-MTK-08', 'Analisis Data dan Peluang', 'Menyajikan serta membaca data sederhana melalui tabel dan diagram gambar.'],
    ],
    4: [
      [1, '4-MTK-01', 'Bilangan', 'Membaca, menulis, membandingkan, dan mengurutkan bilangan cacah sampai 10.000.'],
      [1, '4-MTK-02', 'Bilangan', 'Menyelesaikan operasi hitung bilangan cacah sesuai batasan Fase B dalam masalah sehari-hari.'],
      [1, '4-MTK-03', 'Bilangan', 'Menentukan faktor, kelipatan, dan pecahan senilai melalui berbagai representasi.'],
      [1, '4-MTK-04', 'Aljabar', 'Mengembangkan pola bilangan membesar dan mengecil melalui penjumlahan atau pengurangan.'],
      [2, '4-MTK-05', 'Bilangan', 'Membandingkan pecahan serta mengubah pecahan sederhana ke desimal dan persen.'],
      [2, '4-MTK-06', 'Pengukuran', 'Mengonversi satuan panjang dan berat serta mengestimasi luas atau volume sederhana.'],
      [2, '4-MTK-07', 'Geometri', 'Menyusun dan mengurai bangun datar serta menjelaskan ciri-cirinya.'],
      [2, '4-MTK-08', 'Analisis Data dan Peluang', 'Menginterpretasikan informasi pada tabel, piktogram, dan diagram batang.'],
    ],
    5: [
      [1, '5-MTK-01', 'Bilangan', 'Membaca, menulis, dan membandingkan bilangan cacah sampai 1.000.000.'],
      [1, '5-MTK-02', 'Bilangan', 'Menyelesaikan operasi hitung bilangan cacah sampai 100.000 dalam soal kontekstual.'],
      [1, '5-MTK-03', 'Bilangan', 'Menentukan KPK dan FPB serta menggunakannya dalam pemecahan masalah.'],
      [1, '5-MTK-04', 'Bilangan', 'Membandingkan dan mengurutkan pecahan biasa, campuran, dan desimal sederhana.'],
      [2, '5-MTK-05', 'Bilangan', 'Menyelesaikan penjumlahan serta pengurangan pecahan dengan penyebut berbeda.'],
      [2, '5-MTK-06', 'Pengukuran', 'Menentukan keliling dan luas segitiga, segiempat, dan segi banyak sederhana.'],
      [2, '5-MTK-07', 'Geometri', 'Mengenali sifat kubus, balok, dan tampak depan, samping, serta atas bangun ruang.'],
      [2, '5-MTK-08', 'Analisis Data dan Peluang', 'Menyajikan dan menganalisis data dalam tabel frekuensi atau diagram batang.'],
    ],
    6: [
      [1, '6-MTK-01', 'Bilangan', 'Menyelesaikan masalah operasi hitung bilangan cacah dan penggunaan uang.'],
      [1, '6-MTK-02', 'Bilangan', 'Menyelesaikan perkalian serta pembagian pecahan dengan bilangan asli.'],
      [1, '6-MTK-03', 'Aljabar', 'Menentukan nilai yang belum diketahui dan mengembangkan pola perkalian atau pembagian.'],
      [1, '6-MTK-04', 'Pengukuran', 'Menghitung keliling dan luas gabungan bangun datar serta durasi waktu.'],
      [2, '6-MTK-05', 'Aljabar', 'Menyelesaikan masalah rasio satuan dan proporsi dalam kehidupan sehari-hari.'],
      [2, '6-MTK-06', 'Pengukuran', 'Mengukur besar sudut dan menyelesaikan masalah sudut sederhana.'],
      [2, '6-MTK-07', 'Geometri', 'Mengonstruksi bangun ruang dan menentukan posisi pada peta berpetak.'],
      [2, '6-MTK-08', 'Analisis Data dan Peluang', 'Menganalisis data serta membandingkan kemungkinan kejadian dalam percobaan acak.'],
    ],
  },
});

// 5. Ilmu Pengetahuan Alam dan Sosial (IPAS) (Kelas 3-6) — CP 046/2025
const IPAS_SUBJECT = makeSubject({
  id: 'sbj-ipas',
  kode: 'IPAS',
  nama: 'Ilmu Pengetahuan Alam dan Sosial (IPAS)',
  kelompok: 'Wajib',
  kelasTarget: [3, 4, 5, 6],
  acuanCp: CP_BSKAP_046_2025,
  rows: {
    3: [
      [1, '3-IPAS-01', 'Pemahaman IPAS + Proses', 'Mengidentifikasi bentuk dan fungsi pancaindra melalui pengamatan sederhana.'],
      [1, '3-IPAS-02', 'Pemahaman IPAS + Proses', 'Mengamati tahapan siklus hidup hewan atau tumbuhan dan mencatat hasilnya.'],
      [1, '3-IPAS-03', 'Pemahaman IPAS + Proses', 'Mengelompokkan wujud benda serta menjelaskan perubahan wujud yang diamati.'],
      [1, '3-IPAS-04', 'Pemahaman IPAS + Proses', 'Mengidentifikasi sumber dan bentuk energi dalam kegiatan sehari-hari.'],
      [2, '3-IPAS-05', 'Pemahaman IPAS + Proses', 'Menguji pengaruh gaya terhadap gerak atau bentuk benda melalui percobaan.'],
      [2, '3-IPAS-06', 'Pemahaman IPAS + Proses', 'Menjelaskan peran dan tanggung jawab anggota keluarga serta warga sekolah.'],
      [2, '3-IPAS-07', 'Pemahaman IPAS + Proses', 'Mengidentifikasi bentang alam sekitar dan kaitannya dengan pekerjaan masyarakat.'],
      [2, '3-IPAS-08', 'Pemahaman IPAS + Proses', 'Menyampaikan hasil pengamatan secara lisan atau tulisan disertai data sederhana.'],
    ],
    4: [
      [1, '4-IPAS-01', 'Pemahaman IPAS + Proses', 'Menjelaskan perubahan bentuk energi melalui percobaan sederhana.'],
      [1, '4-IPAS-02', 'Pemahaman IPAS + Proses', 'Menyimpulkan perubahan wujud zat berdasarkan hasil pengamatan.'],
      [1, '4-IPAS-03', 'Pemahaman IPAS + Proses', 'Menganalisis upaya pelestarian makhluk hidup dan sumber daya alam.'],
      [1, '4-IPAS-04', 'Pemahaman IPAS + Proses', 'Mengidentifikasi letak kabupaten/kota dan provinsi melalui peta.'],
      [2, '4-IPAS-05', 'Pemahaman IPAS + Proses', 'Menghubungkan bentang alam dengan mata pencaharian dan budaya masyarakat.'],
      [2, '4-IPAS-06', 'Pemahaman IPAS + Proses', 'Menceritakan sejarah masyarakat setempat berdasarkan sumber sederhana.'],
      [2, '4-IPAS-07', 'Pemahaman IPAS + Proses', 'Menjelaskan nilai uang, fungsi uang, dan cara mengelola uang secara bijak.'],
      [2, '4-IPAS-08', 'Pemahaman IPAS + Proses', 'Merencanakan penyelidikan sederhana dan mengomunikasikan hasilnya dengan tabel atau diagram.'],
    ],
    5: [
      [1, '5-IPAS-01', 'Pemahaman IPAS + Proses', 'Menjelaskan sistem organ tubuh manusia dan cara menjaga kesehatannya.'],
      [1, '5-IPAS-02', 'Pemahaman IPAS + Proses', 'Menganalisis hubungan komponen biotik dan abiotik dalam ekosistem.'],
      [1, '5-IPAS-03', 'Pemahaman IPAS + Proses', 'Menjelaskan sifat bunyi dan cahaya melalui percobaan sederhana.'],
      [1, '5-IPAS-04', 'Pemahaman IPAS + Proses', 'Mengidentifikasi sumber energi dan merancang tindakan penghematan energi.'],
      [2, '5-IPAS-05', 'Pemahaman IPAS + Proses', 'Menjelaskan letak geografis Indonesia dengan membaca peta konvensional atau digital.'],
      [2, '5-IPAS-06', 'Pemahaman IPAS + Proses', 'Mengidentifikasi perjuangan pahlawan di lingkungan sekitar.'],
      [2, '5-IPAS-07', 'Pemahaman IPAS + Proses', 'Mengkaji keragaman budaya dan kearifan lokal serta cara melestarikannya.'],
      [2, '5-IPAS-08', 'Pemahaman IPAS + Proses', 'Menyajikan hasil penyelidikan sederhana menggunakan data, gambar, dan simpulan.'],
    ],
    6: [
      [1, '6-IPAS-01', 'Pemahaman IPAS + Proses', 'Menganalisis interaksi antarmakhluk hidup dan dampak perubahan lingkungan pada ekosistem.'],
      [1, '6-IPAS-02', 'Pemahaman IPAS + Proses', 'Menjelaskan tata surya serta hubungan rotasi dan revolusi bumi dengan gejala alam.'],
      [1, '6-IPAS-03', 'Pemahaman IPAS + Proses', 'Menjelaskan pemanfaatan energi alternatif sebagai upaya menjaga lingkungan.'],
      [1, '6-IPAS-04', 'Pemahaman IPAS + Proses', 'Menjelaskan cara menjaga kesehatan organ tubuh berdasarkan pengetahuan ilmiah.'],
      [2, '6-IPAS-05', 'Pemahaman IPAS + Proses', 'Menganalisis karakteristik geografis Indonesia dan pengaruhnya terhadap kehidupan masyarakat.'],
      [2, '6-IPAS-06', 'Pemahaman IPAS + Proses', 'Menelaah keteladanan pahlawan serta nilai persatuan dalam sejarah setempat.'],
      [2, '6-IPAS-07', 'Pemahaman IPAS + Proses', 'Menjelaskan kegiatan ekonomi masyarakat dan contoh penerapannya di lingkungan sekitar.'],
      [2, '6-IPAS-08', 'Pemahaman IPAS + Proses', 'Menyusun laporan penyelidikan dengan pertanyaan, prediksi, data, simpulan, dan refleksi.'],
    ],
  },
});

// 6. Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK) (Kelas 1-6) — CP 046/2025
const PJOK_SUBJECT = makeSubject({
  id: 'sbj-pjok',
  kode: 'PJOK',
  nama: 'Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)',
  kelompok: 'Wajib',
  kelasTarget: [1, 2, 3, 4, 5, 6],
  acuanCp: CP_BSKAP_046_2025,
  rows: {
    1: [
      [1, '1-PJOK-01', 'Terampil Bergerak', 'Mempraktikkan gerak berjalan, berlari, melompat, dan meloncat secara aman.'],
      [1, '1-PJOK-02', 'Terampil Bergerak', 'Mempraktikkan gerak membungkuk, memutar, dan menyeimbangkan tubuh.'],
      [1, '1-PJOK-03', 'Belajar melalui Gerak', 'Mengikuti aturan permainan sederhana dan bersikap sportif.'],
      [1, '1-PJOK-04', 'Bergaya Hidup Aktif', 'Berpartisipasi dalam aktivitas gerak yang menyenangkan dan menyebutkan manfaatnya.'],
      [2, '1-PJOK-05', 'Terampil Bergerak', 'Mempraktikkan gerak melempar, menangkap, dan menendang benda dengan koordinasi dasar.'],
      [2, '1-PJOK-06', 'Terampil Bergerak', 'Mengikuti gerak berirama dan latihan kebugaran sederhana.'],
      [2, '1-PJOK-07', 'Memilih Hidup yang Menyehatkan', 'Mengenali kebiasaan menjaga kebersihan diri dan makan bergizi seimbang.'],
      [2, '1-PJOK-08', 'Memilih Hidup yang Menyehatkan', 'Mengenali situasi berbahaya dan meminta bantuan orang dewasa tepercaya.'],
    ],
    2: [
      [1, '2-PJOK-01', 'Terampil Bergerak', 'Mengombinasikan gerak berpindah tempat dan gerak di tempat dalam permainan sederhana.'],
      [1, '2-PJOK-02', 'Terampil Bergerak', 'Mempraktikkan gerak menggunakan bola atau alat sederhana secara terarah.'],
      [1, '2-PJOK-03', 'Belajar melalui Gerak', 'Mematuhi aturan permainan dan menunjukkan sikap menghargai teman.'],
      [1, '2-PJOK-04', 'Bergaya Hidup Aktif', 'Menjelaskan manfaat aktivitas fisik bagi tubuh melalui pengalaman bergerak.'],
      [2, '2-PJOK-05', 'Terampil Bergerak', 'Mempraktikkan rangkaian gerak senam lantai dasar dengan aman.'],
      [2, '2-PJOK-06', 'Terampil Bergerak', 'Mengikuti pola gerak berirama sesuai ketukan atau musik.'],
      [2, '2-PJOK-07', 'Memilih Hidup yang Menyehatkan', 'Mengidentifikasi contoh makanan bergizi dan kebiasaan hidup sehat.'],
      [2, '2-PJOK-08', 'Memilih Hidup yang Menyehatkan', 'Menjelaskan cara menjaga keselamatan saat bermain dan berolahraga.'],
    ],
    3: [
      [1, '3-PJOK-01', 'Terampil Bergerak', 'Mempraktikkan kombinasi gerak dasar dalam permainan bola sederhana.'],
      [1, '3-PJOK-02', 'Terampil Bergerak', 'Mengembangkan keterampilan gerak lokomotor, nonlokomotor, dan manipulatif.'],
      [1, '3-PJOK-03', 'Belajar melalui Gerak', 'Menerapkan strategi gerak sederhana untuk mencapai tujuan permainan.'],
      [1, '3-PJOK-04', 'Bergaya Hidup Aktif', 'Berpartisipasi dalam aktivitas jasmani dan menjelaskan hal yang membuatnya menyenangkan.'],
      [2, '3-PJOK-05', 'Terampil Bergerak', 'Mempraktikkan gerak berirama dan senam lantai sesuai kemampuan.'],
      [2, '3-PJOK-06', 'Belajar melalui Gerak', 'Menunjukkan sportivitas dan kerja sama dalam aktivitas kelompok.'],
      [2, '3-PJOK-07', 'Memilih Hidup yang Menyehatkan', 'Mengidentifikasi pola makan bergizi seimbang untuk mendukung aktivitas.'],
      [2, '3-PJOK-08', 'Memilih Hidup yang Menyehatkan', 'Menjelaskan langkah dasar pertolongan pertama pada cedera ringan.'],
    ],
    4: [
      [1, '4-PJOK-01', 'Terampil Bergerak', 'Mempraktikkan variasi gerak dasar dalam permainan invasi, net, dan lapangan.'],
      [1, '4-PJOK-02', 'Terampil Bergerak', 'Memperagakan gerak berirama, senam lantai, dan dasar bela diri secara aman.'],
      [1, '4-PJOK-03', 'Belajar melalui Gerak', 'Menyesuaikan strategi gerak dalam permainan target sederhana.'],
      [1, '4-PJOK-04', 'Belajar melalui Gerak', 'Menerapkan aturan dan sikap sportif dalam permainan beregu.'],
      [2, '4-PJOK-05', 'Bergaya Hidup Aktif', 'Menjelaskan manfaat aktivitas jasmani rutin dan faktor yang memotivasi bergerak.'],
      [2, '4-PJOK-06', 'Memilih Hidup yang Menyehatkan', 'Mengidentifikasi risiko kesehatan dari kebiasaan kurang bergerak.'],
      [2, '4-PJOK-07', 'Memilih Hidup yang Menyehatkan', 'Memilih makanan bergizi seimbang sesuai kebutuhan aktivitas sehari-hari.'],
      [2, '4-PJOK-08', 'Memilih Hidup yang Menyehatkan', 'Mempraktikkan penanganan cedera ringan sesuai arahan guru.'],
    ],
    5: [
      [1, '5-PJOK-01', 'Terampil Bergerak', 'Mempraktikkan keterampilan gerak dalam berbagai jenis permainan dan olahraga.'],
      [1, '5-PJOK-02', 'Terampil Bergerak', 'Menyesuaikan strategi gerak saat menghadapi situasi permainan yang berbeda.'],
      [1, '5-PJOK-03', 'Belajar melalui Gerak', 'Menjelaskan efektivitas strategi sederhana dalam kerja tim.'],
      [1, '5-PJOK-04', 'Bergaya Hidup Aktif', 'Menjelaskan pengaruh aktivitas jasmani teratur terhadap kesehatan.'],
      [2, '5-PJOK-05', 'Terampil Bergerak', 'Mempraktikkan rangkaian senam dan gerak berirama secara terkoordinasi.'],
      [2, '5-PJOK-06', 'Belajar melalui Gerak', 'Mengusulkan modifikasi aturan permainan agar semua teman dapat berpartisipasi.'],
      [2, '5-PJOK-07', 'Memilih Hidup yang Menyehatkan', 'Menghubungkan kebiasaan hidup dengan risiko kesehatan serta pencegahannya.'],
      [2, '5-PJOK-08', 'Memilih Hidup yang Menyehatkan', 'Menjelaskan informasi gizi sederhana pada kemasan makanan.'],
    ],
    6: [
      [1, '6-PJOK-01', 'Terampil Bergerak', 'Menerapkan variasi keterampilan gerak dalam permainan dengan situasi yang berubah.'],
      [1, '6-PJOK-02', 'Belajar melalui Gerak', 'Menguji strategi gerak dan menjelaskan pilihan strategi yang efektif.'],
      [1, '6-PJOK-03', 'Belajar melalui Gerak', 'Menjalankan peran dalam tim dengan sportivitas dan kepemimpinan.'],
      [1, '6-PJOK-04', 'Bergaya Hidup Aktif', 'Mengidentifikasi anjuran aktivitas jasmani dan cara mengurangi kebiasaan duduk terlalu lama.'],
      [2, '6-PJOK-05', 'Terampil Bergerak', 'Menampilkan rangkaian gerak kebugaran, senam, atau aktivitas ritmis dengan aman.'],
      [2, '6-PJOK-06', 'Belajar melalui Gerak', 'Merancang modifikasi permainan yang inklusif dan adil.'],
      [2, '6-PJOK-07', 'Memilih Hidup yang Menyehatkan', 'Menghubungkan kandungan gizi makanan dengan kebutuhan aktivitas jasmani.'],
      [2, '6-PJOK-08', 'Memilih Hidup yang Menyehatkan', 'Mempraktikkan prinsip pertolongan pertama pada cedera sesuai tingkat kemampuan.'],
    ],
  },
});

// 7. Seni Rupa (Pilihan, Kelas 1-6) — CP 046/2025
const SENI_RUPA_SUBJECT = makeSubject({
  id: 'sbj-seni',
  kode: 'SENI',
  nama: 'Seni Rupa',
  kelompok: 'Pilihan',
  kelasTarget: [1, 2, 3, 4, 5, 6],
  acuanCp: CP_BSKAP_046_2025,
  rows: {
    1: [
      [1, '1-SR-01', 'Mengalami', 'Mengenali titik, garis, bentuk, dan warna pada benda di sekitar.'],
      [1, '1-SR-02', 'Berpikir dan Bekerja Artistik', 'Mencoba alat gambar dan bahan karya seni secara aman.'],
      [1, '1-SR-03', 'Menciptakan', 'Membuat gambar sederhana berdasarkan pengalaman diri.'],
      [1, '1-SR-04', 'Merefleksikan', 'Menyebutkan bagian karya sendiri yang paling disukai.'],
      [2, '1-SR-05', 'Mengalami', 'Mengidentifikasi bentuk dan warna pada gambar atau karya teman.'],
      [2, '1-SR-06', 'Berpikir dan Bekerja Artistik', 'Menggunakan kertas, pensil, dan pewarna sesuai fungsinya.'],
      [2, '1-SR-07', 'Menciptakan', 'Membuat karya tempel atau kolase sederhana dari bahan sekitar.'],
      [2, '1-SR-08', 'Berdampak', 'Menunjukkan perasaan senang dan percaya diri setelah berkarya.'],
    ],
    2: [
      [1, '2-SR-01', 'Mengalami', 'Mengidentifikasi unsur garis, warna, dan bentuk pada karya seni di sekitar.'],
      [1, '2-SR-02', 'Berpikir dan Bekerja Artistik', 'Mencoba beberapa teknik menggambar dan mewarnai.'],
      [1, '2-SR-03', 'Menciptakan', 'Membuat karya dua dimensi bertema rumah, keluarga, atau lingkungan.'],
      [1, '2-SR-04', 'Merefleksikan', 'Menceritakan pilihan warna dan bentuk pada karya sendiri.'],
      [2, '2-SR-05', 'Mengalami', 'Mengamati bentuk benda sebagai inspirasi membuat karya seni.'],
      [2, '2-SR-06', 'Berpikir dan Bekerja Artistik', 'Memilih alat dan bahan sesuai rencana karya sederhana.'],
      [2, '2-SR-07', 'Menciptakan', 'Membuat karya tiga dimensi sederhana menggunakan bahan yang tersedia.'],
      [2, '2-SR-08', 'Berdampak', 'Menghargai karya sendiri dan teman melalui tanggapan positif.'],
    ],
    3: [
      [1, '3-SR-01', 'Mengalami', 'Mengidentifikasi unsur garis, warna, tekstur, dan bentuk pada karya rupa.'],
      [1, '3-SR-02', 'Berpikir dan Bekerja Artistik', 'Mengeksplorasi alat dan teknik menggambar serta kolase.'],
      [1, '3-SR-03', 'Menciptakan', 'Membuat karya berdasarkan hasil pengamatan lingkungan sekitar.'],
      [1, '3-SR-04', 'Merefleksikan', 'Menjelaskan kelebihan dan bagian yang dapat diperbaiki dari karya sendiri.'],
      [2, '3-SR-05', 'Mengalami', 'Mengenali prinsip pengulangan dan keseimbangan dalam susunan bentuk.'],
      [2, '3-SR-06', 'Berpikir dan Bekerja Artistik', 'Menentukan bahan yang tepat untuk karya dua atau tiga dimensi.'],
      [2, '3-SR-07', 'Menciptakan', 'Menghasilkan karya seni rupa dengan susunan bentuk dan warna terencana.'],
      [2, '3-SR-08', 'Berdampak', 'Menyampaikan pesan atau perasaan yang ingin ditunjukkan melalui karya.'],
    ],
    4: [
      [1, '4-SR-01', 'Mengalami', 'Mengidentifikasi unsur rupa dan prinsip desain pada benda serta karya seni.'],
      [1, '4-SR-02', 'Berpikir dan Bekerja Artistik', 'Menguji berbagai bahan dan teknik untuk menghasilkan tekstur berbeda.'],
      [1, '4-SR-03', 'Menciptakan', 'Membuat karya dua dimensi berdasarkan pengalaman atau pengamatan.'],
      [1, '4-SR-04', 'Merefleksikan', 'Memberi tanggapan santun terhadap karya diri dan teman.'],
      [2, '4-SR-05', 'Mengalami', 'Menjelaskan hubungan warna, bentuk, dan komposisi dalam karya rupa.'],
      [2, '4-SR-06', 'Berpikir dan Bekerja Artistik', 'Merencanakan proses pembuatan karya sesuai alat dan bahan.'],
      [2, '4-SR-07', 'Menciptakan', 'Membuat karya tiga dimensi sederhana yang menampilkan gagasan pribadi.'],
      [2, '4-SR-08', 'Berdampak', 'Menjelaskan harapan atau perasaan yang disampaikan melalui karya.'],
    ],
    5: [
      [1, '5-SR-01', 'Mengalami', 'Menjelaskan unsur rupa dan prinsip desain pada karya seni di lingkungan.'],
      [1, '5-SR-02', 'Berpikir dan Bekerja Artistik', 'Memilih alat, bahan, serta teknik yang sesuai dengan gagasan karya.'],
      [1, '5-SR-03', 'Menciptakan', 'Membuat karya dua dimensi yang menunjukkan hasil pengamatan lingkungan.'],
      [1, '5-SR-04', 'Merefleksikan', 'Mengevaluasi hasil karya berdasarkan gagasan, teknik, dan kerapian.'],
      [2, '5-SR-05', 'Mengalami', 'Mengamati karya seni daerah dan menjelaskan ciri visualnya.'],
      [2, '5-SR-06', 'Berpikir dan Bekerja Artistik', 'Mengembangkan rancangan karya dengan pertimbangan fungsi dan estetika.'],
      [2, '5-SR-07', 'Menciptakan', 'Membuat karya tiga dimensi dari bahan lokal atau daur ulang.'],
      [2, '5-SR-08', 'Berdampak', 'Menghasilkan karya yang menyampaikan pesan positif bagi lingkungan.'],
    ],
    6: [
      [1, '6-SR-01', 'Mengalami', 'Menganalisis unsur rupa dan prinsip desain pada karya dua dan tiga dimensi.'],
      [1, '6-SR-02', 'Berpikir dan Bekerja Artistik', 'Merancang karya dengan mempertimbangkan alat, bahan, fungsi, dan keselamatan.'],
      [1, '6-SR-03', 'Menciptakan', 'Menghasilkan karya rupa yang mengekspresikan pengalaman dan gagasan pribadi.'],
      [1, '6-SR-04', 'Merefleksikan', 'Menilai proses dan hasil berkarya serta menyusun rencana perbaikan.'],
      [2, '6-SR-05', 'Mengalami', 'Mengapresiasi karya seni lokal berdasarkan unsur dan pesan visualnya.'],
      [2, '6-SR-06', 'Berpikir dan Bekerja Artistik', 'Mengembangkan teknik yang telah dikuasai untuk menyelesaikan karya.'],
      [2, '6-SR-07', 'Menciptakan', 'Membuat karya seni yang merespons isu sederhana di lingkungan sekitar.'],
      [2, '6-SR-08', 'Berdampak', 'Mempresentasikan pesan karya dan manfaatnya bagi orang lain.'],
    ],
  },
});

// 8. Seni Musik (Pilihan, Kelas 1-6) — CP 046/2025
const SENI_MUSIK_SUBJECT = makeSubject({
  id: 'sbj-seni-musik',
  kode: 'SMUSIK',
  nama: 'Seni Musik',
  kelompok: 'Pilihan',
  kelasTarget: [1, 2, 3, 4, 5, 6],
  acuanCp: CP_BSKAP_046_2025,
  rows: {
    1: [
      [1, '1-SM-01', 'Mengalami', 'Membedakan bunyi tinggi dan rendah serta cepat dan lambat secara sederhana.'],
      [1, '1-SM-02', 'Berpikir dan Bekerja Artistik', 'Menirukan pola irama dengan tepuk tangan atau gerak tubuh.'],
      [1, '1-SM-03', 'Menciptakan', 'Membuat pola ketukan sederhana menggunakan anggota tubuh.'],
      [1, '1-SM-04', 'Merefleksikan', 'Menceritakan pengalaman menyenangkan ketika bernyanyi atau bermusik.'],
      [2, '1-SM-05', 'Mengalami', 'Mengenali bunyi alat musik sederhana yang ada di sekitar.'],
      [2, '1-SM-06', 'Berpikir dan Bekerja Artistik', 'Menirukan nada atau irama lagu anak dengan bimbingan.'],
      [2, '1-SM-07', 'Menciptakan', 'Menampilkan pola irama pendek menggunakan alat ritmis sederhana.'],
      [2, '1-SM-08', 'Berdampak', 'Menunjukkan rasa senang dan menghargai teman saat bermusik.'],
    ],
    2: [
      [1, '2-SM-01', 'Mengalami', 'Mengenali pola irama dan perbedaan tinggi rendah nada pada lagu sederhana.'],
      [1, '2-SM-02', 'Berpikir dan Bekerja Artistik', 'Menirukan irama lagu menggunakan alat musik ritmis.'],
      [1, '2-SM-03', 'Menciptakan', 'Menyusun pola ketukan sederhana dengan variasi cepat dan lambat.'],
      [1, '2-SM-04', 'Merefleksikan', 'Memberi tanggapan sederhana terhadap penampilan musik sendiri.'],
      [2, '2-SM-05', 'Mengalami', 'Mengidentifikasi jenis alat musik dan sumber bunyinya.'],
      [2, '2-SM-06', 'Berpikir dan Bekerja Artistik', 'Mempraktikkan cara memainkan dan merawat alat musik sederhana.'],
      [2, '2-SM-07', 'Menciptakan', 'Menampilkan iringan ritmis untuk lagu anak atau lagu daerah.'],
      [2, '2-SM-08', 'Berdampak', 'Menunjukkan sikap percaya diri dan gembira saat tampil bersama.'],
    ],
    3: [
      [1, '3-SM-01', 'Mengalami', 'Mengidentifikasi pola irama dan nada pada lagu anak atau daerah.'],
      [1, '3-SM-02', 'Berpikir dan Bekerja Artistik', 'Menirukan pola irama menggunakan alat musik ritmis dan melodis.'],
      [1, '3-SM-03', 'Menciptakan', 'Membuat variasi bunyi sederhana menggunakan benda sekitar.'],
      [1, '3-SM-04', 'Merefleksikan', 'Menilai kesesuaian tempo dan irama pada penampilan musik sendiri.'],
      [2, '3-SM-05', 'Mengalami', 'Membedakan karakter bunyi beberapa alat musik.'],
      [2, '3-SM-06', 'Berpikir dan Bekerja Artistik', 'Mempraktikkan cara memainkan dan merawat alat musik.'],
      [2, '3-SM-07', 'Menciptakan', 'Menampilkan pola irama sederhana secara berkelompok.'],
      [2, '3-SM-08', 'Berdampak', 'Menunjukkan minat dan kerja sama dalam kegiatan bermusik.'],
    ],
    4: [
      [1, '4-SM-01', 'Mengalami', 'Mengidentifikasi nada, pola irama, dan melodi dalam lagu sederhana.'],
      [1, '4-SM-02', 'Berpikir dan Bekerja Artistik', 'Memainkan pola irama atau melodi sederhana dengan alat yang tersedia.'],
      [1, '4-SM-03', 'Menciptakan', 'Menyusun variasi bunyi untuk mengiringi lagu pilihan.'],
      [1, '4-SM-04', 'Merefleksikan', 'Memberikan umpan balik penampilan musik menggunakan istilah dasar musik.'],
      [2, '4-SM-05', 'Mengalami', 'Mengenali karakter alat musik daerah dan cara menghasilkan bunyinya.'],
      [2, '4-SM-06', 'Berpikir dan Bekerja Artistik', 'Mempraktikkan teknik dasar memainkan alat musik dengan tepat.'],
      [2, '4-SM-07', 'Menciptakan', 'Menampilkan kreasi musik sederhana bersama kelompok.'],
      [2, '4-SM-08', 'Berdampak', 'Menunjukkan sikap menghargai karya musik dan penampilan teman.'],
    ],
    5: [
      [1, '5-SM-01', 'Mengalami', 'Mengidentifikasi unsur nada, irama, dan melodi pada karya musik.'],
      [1, '5-SM-02', 'Berpikir dan Bekerja Artistik', 'Memainkan pola ritmis atau melodis dengan teknik yang sesuai.'],
      [1, '5-SM-03', 'Menciptakan', 'Mengembangkan iringan sederhana untuk lagu daerah atau lagu anak.'],
      [1, '5-SM-04', 'Merefleksikan', 'Menilai kekompakan dan ketepatan irama dalam penampilan kelompok.'],
      [2, '5-SM-05', 'Mengalami', 'Menjelaskan karakter alat musik ritmis dan melodis.'],
      [2, '5-SM-06', 'Berpikir dan Bekerja Artistik', 'Melatih bagian musik secara mandiri maupun berkelompok.'],
      [2, '5-SM-07', 'Menciptakan', 'Menyajikan karya musik sederhana dengan variasi tempo atau dinamika.'],
      [2, '5-SM-08', 'Berdampak', 'Menunjukkan apresiasi dan tanggung jawab dalam kegiatan bermusik.'],
    ],
    6: [
      [1, '6-SM-01', 'Mengalami', 'Menganalisis penerapan unsur nada, irama, dan melodi pada karya musik sederhana.'],
      [1, '6-SM-02', 'Berpikir dan Bekerja Artistik', 'Mempraktikkan teknik bermain alat musik untuk mendukung ansambel sederhana.'],
      [1, '6-SM-03', 'Menciptakan', 'Menyusun pola irama dan melodi pendek secara kreatif.'],
      [1, '6-SM-04', 'Merefleksikan', 'Mengevaluasi proses latihan serta hasil penampilan musik.'],
      [2, '6-SM-05', 'Mengalami', 'Membandingkan karakter karya musik daerah dan karya musik lain yang dikenal.'],
      [2, '6-SM-06', 'Berpikir dan Bekerja Artistik', 'Menyesuaikan tempo, dinamika, dan kekompakan saat bermain musik.'],
      [2, '6-SM-07', 'Menciptakan', 'Menampilkan kreasi musik kelompok berdasarkan gagasan bersama.'],
      [2, '6-SM-08', 'Berdampak', 'Menjelaskan manfaat bermusik bagi ekspresi diri dan kerja sama.'],
    ],
  },
});

// 9. Seni Tari (Pilihan, Kelas 1-6) — CP 046/2025
const SENI_TARI_SUBJECT = makeSubject({
  id: 'sbj-seni-tari',
  kode: 'STARI',
  nama: 'Seni Tari',
  kelompok: 'Pilihan',
  kelasTarget: [1, 2, 3, 4, 5, 6],
  acuanCp: CP_BSKAP_046_2025,
  rows: {
    1: [
      [1, '1-ST-01', 'Mengalami', 'Mengenali gerak anggota tubuh dan arah gerak melalui permainan tari.'],
      [1, '1-ST-02', 'Berpikir dan Bekerja Artistik', 'Menirukan gerak sederhana sesuai irama dengan aman.'],
      [1, '1-ST-03', 'Menciptakan', 'Merangkai dua atau tiga gerak menjadi tarian pendek.'],
      [1, '1-ST-04', 'Merefleksikan', 'Menceritakan perasaan setelah menampilkan gerak tari.'],
      [2, '1-ST-05', 'Mengalami', 'Mengenali perbedaan gerak cepat dan lambat dalam tari.'],
      [2, '1-ST-06', 'Berpikir dan Bekerja Artistik', 'Menyesuaikan gerak dengan ruang dan ketukan sederhana.'],
      [2, '1-ST-07', 'Menciptakan', 'Menampilkan tari sederhana berdasarkan pengalaman sehari-hari.'],
      [2, '1-ST-08', 'Berdampak', 'Menunjukkan keberanian dan rasa senang saat bergerak bersama.'],
    ],
    2: [
      [1, '2-ST-01', 'Mengalami', 'Mengamati gerak tari sederhana dari lingkungan atau budaya setempat.'],
      [1, '2-ST-02', 'Berpikir dan Bekerja Artistik', 'Mempraktikkan variasi gerak tangan, kaki, dan kepala sesuai irama.'],
      [1, '2-ST-03', 'Menciptakan', 'Menyusun rangkaian gerak pendek dengan pola pengulangan.'],
      [1, '2-ST-04', 'Merefleksikan', 'Menjelaskan gerak yang mudah dan sulit dilakukan.'],
      [2, '2-ST-05', 'Mengalami', 'Mengidentifikasi penggunaan ruang dan tempo dalam tarian.'],
      [2, '2-ST-06', 'Berpikir dan Bekerja Artistik', 'Mempraktikkan gerak tari dengan koordinasi dan keseimbangan.'],
      [2, '2-ST-07', 'Menciptakan', 'Menampilkan tari sederhana secara berpasangan atau kelompok.'],
      [2, '2-ST-08', 'Berdampak', 'Menghargai penampilan tari teman dan berpartisipasi aktif.'],
    ],
    3: [
      [1, '3-ST-01', 'Mengalami', 'Mengidentifikasi unsur gerak, ruang, dan waktu pada tari sederhana.'],
      [1, '3-ST-02', 'Berpikir dan Bekerja Artistik', 'Menirukan rangkaian gerak tari daerah dengan bimbingan.'],
      [1, '3-ST-03', 'Menciptakan', 'Mengembangkan variasi gerak berdasarkan kegiatan sehari-hari.'],
      [1, '3-ST-04', 'Merefleksikan', 'Menjelaskan pengalaman dan kesulitan saat berlatih tari.'],
      [2, '3-ST-05', 'Mengalami', 'Mengamati makna gerak pada tari tradisi sederhana.'],
      [2, '3-ST-06', 'Berpikir dan Bekerja Artistik', 'Menyesuaikan gerak dengan tempo dan pola lantai dasar.'],
      [2, '3-ST-07', 'Menciptakan', 'Menampilkan rangkaian gerak tari sederhana bersama kelompok.'],
      [2, '3-ST-08', 'Berdampak', 'Menunjukkan rasa ingin tahu dan menghargai keragaman tari daerah.'],
    ],
    4: [
      [1, '4-ST-01', 'Mengalami', 'Mengidentifikasi unsur tenaga, ruang, dan waktu dalam tari daerah.'],
      [1, '4-ST-02', 'Berpikir dan Bekerja Artistik', 'Mempraktikkan gerak tari dengan perubahan tempo dan arah.'],
      [1, '4-ST-03', 'Menciptakan', 'Menyusun rangkaian gerak tari berdasarkan tema sederhana.'],
      [1, '4-ST-04', 'Merefleksikan', 'Memberikan tanggapan santun terhadap penampilan tari sendiri dan teman.'],
      [2, '4-ST-05', 'Mengalami', 'Mengamati properti dan pola lantai dalam pertunjukan tari.'],
      [2, '4-ST-06', 'Berpikir dan Bekerja Artistik', 'Menggunakan properti sederhana sesuai fungsi dan keselamatan.'],
      [2, '4-ST-07', 'Menciptakan', 'Menampilkan tari kelompok dengan gerak yang kompak.'],
      [2, '4-ST-08', 'Berdampak', 'Menunjukkan sikap percaya diri dan menghargai budaya melalui tari.'],
    ],
    5: [
      [1, '5-ST-01', 'Mengalami', 'Mengamati ragam gerak tari tradisi dan unsur pendukungnya.'],
      [1, '5-ST-02', 'Berpikir dan Bekerja Artistik', 'Menjelaskan hubungan gerak, ruang, waktu, dan tenaga dalam tari.'],
      [1, '5-ST-03', 'Menciptakan', 'Merancang rangkaian gerak berdasarkan inspirasi tari daerah.'],
      [1, '5-ST-04', 'Merefleksikan', 'Mengevaluasi ketepatan gerak dan kekompakan latihan tari.'],
      [2, '5-ST-05', 'Mengalami', 'Mengidentifikasi fungsi musik dan properti dalam pertunjukan tari.'],
      [2, '5-ST-06', 'Berpikir dan Bekerja Artistik', 'Mengembangkan variasi pola lantai dan perpindahan posisi.'],
      [2, '5-ST-07', 'Menciptakan', 'Menampilkan karya tari kelompok dengan tema yang disepakati.'],
      [2, '5-ST-08', 'Berdampak', 'Menunjukkan kepedulian terhadap pelestarian tari tradisi.'],
    ],
    6: [
      [1, '6-ST-01', 'Mengalami', 'Menjelaskan ciri gerak dan unsur pendukung berbagai tari tradisi.'],
      [1, '6-ST-02', 'Berpikir dan Bekerja Artistik', 'Mengolah unsur ruang, waktu, dan tenaga untuk memperkuat ekspresi tari.'],
      [1, '6-ST-03', 'Menciptakan', 'Menyusun rancangan karya tari sederhana berdasarkan budaya setempat.'],
      [1, '6-ST-04', 'Merefleksikan', 'Menilai proses penciptaan dan penampilan tari menggunakan kriteria sederhana.'],
      [2, '6-ST-05', 'Mengalami', 'Membandingkan penggunaan pola lantai dan properti pada tari yang diamati.'],
      [2, '6-ST-06', 'Berpikir dan Bekerja Artistik', 'Menyesuaikan gerak, iringan, dan formasi dalam latihan kelompok.'],
      [2, '6-ST-07', 'Menciptakan', 'Menampilkan tari kreasi dengan tema, urutan gerak, dan ekspresi yang jelas.'],
      [2, '6-ST-08', 'Berdampak', 'Menyampaikan nilai positif tari bagi identitas budaya dan kerja sama.'],
    ],
  },
});

// 10. Seni Teater (Pilihan, Kelas 1-6) — CP 046/2025
const SENI_TEATER_SUBJECT = makeSubject({
  id: 'sbj-seni-teater',
  kode: 'STEATER',
  nama: 'Seni Teater',
  kelompok: 'Pilihan',
  kelasTarget: [1, 2, 3, 4, 5, 6],
  acuanCp: CP_BSKAP_046_2025,
  rows: {
    1: [
      [1, '1-STE-01', 'Mengalami', 'Mengenali ekspresi wajah dan gerak tubuh untuk menunjukkan perasaan.'],
      [1, '1-STE-02', 'Berpikir dan Bekerja Artistik', 'Menirukan suara, gerak, dan ekspresi tokoh sederhana.'],
      [1, '1-STE-03', 'Menciptakan', 'Memainkan peran singkat dari cerita yang dikenal.'],
      [1, '1-STE-04', 'Merefleksikan', 'Menceritakan pengalaman saat bermain peran.'],
      [2, '1-STE-05', 'Mengalami', 'Mengidentifikasi tokoh dan peristiwa dalam cerita bergambar.'],
      [2, '1-STE-06', 'Berpikir dan Bekerja Artistik', 'Menggunakan suara dan gerak yang sesuai dengan tokoh.'],
      [2, '1-STE-07', 'Menciptakan', 'Memerankan adegan sederhana bersama teman.'],
      [2, '1-STE-08', 'Berdampak', 'Menunjukkan rasa percaya diri dan menghargai teman dalam permainan peran.'],
    ],
    2: [
      [1, '2-STE-01', 'Mengalami', 'Mengidentifikasi karakter tokoh melalui ekspresi dan gerak.'],
      [1, '2-STE-02', 'Berpikir dan Bekerja Artistik', 'Mempraktikkan intonasi dan gerak saat memerankan tokoh.'],
      [1, '2-STE-03', 'Menciptakan', 'Membuat dialog singkat berdasarkan pengalaman sehari-hari.'],
      [1, '2-STE-04', 'Merefleksikan', 'Menyebutkan bagian penampilan yang sudah baik dan perlu dilatih.'],
      [2, '2-STE-05', 'Mengalami', 'Mengenali urutan awal, tengah, dan akhir cerita sederhana.'],
      [2, '2-STE-06', 'Berpikir dan Bekerja Artistik', 'Menggunakan benda sekitar sebagai properti bermain peran.'],
      [2, '2-STE-07', 'Menciptakan', 'Menampilkan adegan pendek bersama kelompok kecil.'],
      [2, '2-STE-08', 'Berdampak', 'Menunjukkan sikap saling mendukung saat bermain teater.'],
    ],
    3: [
      [1, '3-STE-01', 'Mengalami', 'Mengenali teknik dasar akting melalui kegiatan meniru tokoh.'],
      [1, '3-STE-02', 'Berpikir dan Bekerja Artistik', 'Menggunakan ekspresi, suara, dan gerak sesuai karakter.'],
      [1, '3-STE-03', 'Menciptakan', 'Menyusun adegan singkat berdasarkan cerita yang dibaca.'],
      [1, '3-STE-04', 'Merefleksikan', 'Menjelaskan pengalaman dan perasaan saat bermain peran.'],
      [2, '3-STE-05', 'Mengalami', 'Mengamati tokoh dan konflik sederhana dalam cerita.'],
      [2, '3-STE-06', 'Berpikir dan Bekerja Artistik', 'Memilih properti sederhana yang sesuai dengan peran.'],
      [2, '3-STE-07', 'Menciptakan', 'Memainkan lakon pendek secara berkelompok.'],
      [2, '3-STE-08', 'Berdampak', 'Menunjukkan keberanian dan kerja sama dalam penampilan teater.'],
    ],
    4: [
      [1, '4-STE-01', 'Mengalami', 'Mengidentifikasi peran, karakter, dan alur dalam cerita sederhana.'],
      [1, '4-STE-02', 'Berpikir dan Bekerja Artistik', 'Mempraktikkan ekspresi, vokal, dan gerak untuk membangun tokoh.'],
      [1, '4-STE-03', 'Menciptakan', 'Menyusun dialog serta adegan pendek dari cerita yang dikenal.'],
      [1, '4-STE-04', 'Merefleksikan', 'Menilai kesesuaian ekspresi dengan karakter yang dimainkan.'],
      [2, '4-STE-05', 'Mengalami', 'Mengamati penggunaan properti dan ruang dalam pertunjukan sederhana.'],
      [2, '4-STE-06', 'Berpikir dan Bekerja Artistik', 'Menyiapkan properti yang aman dan sesuai peran.'],
      [2, '4-STE-07', 'Menciptakan', 'Menampilkan lakon sederhana dengan pembagian peran.'],
      [2, '4-STE-08', 'Berdampak', 'Menghargai pendapat dan kontribusi teman selama latihan teater.'],
    ],
    5: [
      [1, '5-STE-01', 'Mengalami', 'Mengidentifikasi unsur tokoh, konflik, alur, dan latar dalam lakon.'],
      [1, '5-STE-02', 'Berpikir dan Bekerja Artistik', 'Melatih ekspresi, artikulasi, dan gerak sesuai karakter tokoh.'],
      [1, '5-STE-03', 'Menciptakan', 'Menyusun naskah dialog pendek bertema kehidupan sehari-hari.'],
      [1, '5-STE-04', 'Merefleksikan', 'Mengevaluasi penampilan berdasarkan kejelasan dialog dan kerja sama.'],
      [2, '5-STE-05', 'Mengalami', 'Mengamati bentuk pertunjukan teater tradisional atau modern sederhana.'],
      [2, '5-STE-06', 'Berpikir dan Bekerja Artistik', 'Merancang penggunaan properti dan tata ruang sederhana.'],
      [2, '5-STE-07', 'Menciptakan', 'Memainkan lakon pendek dengan pembagian peran yang jelas.'],
      [2, '5-STE-08', 'Berdampak', 'Menunjukkan sikap percaya diri dan tanggung jawab dalam pementasan.'],
    ],
    6: [
      [1, '6-STE-01', 'Mengalami', 'Menjelaskan hubungan tokoh, konflik, alur, dan pesan dalam cerita drama.'],
      [1, '6-STE-02', 'Berpikir dan Bekerja Artistik', 'Mengembangkan karakter melalui olah suara, gerak, dan ekspresi.'],
      [1, '6-STE-03', 'Menciptakan', 'Menulis serta mengembangkan naskah drama singkat bertema lingkungan atau persahabatan.'],
      [1, '6-STE-04', 'Merefleksikan', 'Menilai kekuatan dan kelemahan pementasan berdasarkan kriteria sederhana.'],
      [2, '6-STE-05', 'Mengalami', 'Membandingkan cara penyajian beberapa pertunjukan teater yang diamati.'],
      [2, '6-STE-06', 'Berpikir dan Bekerja Artistik', 'Mengelola latihan, properti, dan ruang pertunjukan secara bertanggung jawab.'],
      [2, '6-STE-07', 'Menciptakan', 'Menampilkan pementasan drama sederhana dengan kerja sama kelompok.'],
      [2, '6-STE-08', 'Berdampak', 'Menjelaskan pesan positif yang disampaikan melalui pertunjukan teater.'],
    ],
  },
});

// 11. Bahasa Inggris (Kelas 3-6) — CP 046/2025 (Mulai Fase B)
const BIG_SUBJECT = makeSubject({
  id: 'sbj-inggris',
  kode: 'BING',
  nama: 'Bahasa Inggris',
  kelompok: 'Wajib',
  kelasTarget: [3, 4, 5, 6],
  acuanCp: CP_BSKAP_046_2025,
  rows: {
    3: [
      [1, '3-BIG-01', 'Menyimak-Berbicara', 'Merespons sapaan, perkenalan, dan instruksi kelas sederhana secara lisan.'],
      [1, '3-BIG-02', 'Menyimak-Berbicara', 'Menyebutkan nama, umur, dan benda kelas menggunakan ungkapan pendek.'],
      [1, '3-BIG-03', 'Membaca-Memirsa', 'Memahami kosakata dasar pada gambar dan teks pendek tentang diri.'],
      [1, '3-BIG-04', 'Menulis-Mempresentasikan', 'Menulis kata dan frasa sederhana untuk memperkenalkan diri.'],
      [2, '3-BIG-05', 'Menyimak-Berbicara', 'Menanyakan dan menjawab informasi sederhana tentang warna, angka, dan benda.'],
      [2, '3-BIG-06', 'Membaca-Memirsa', 'Memahami teks pendek bergambar tentang keluarga atau sekolah.'],
      [2, '3-BIG-07', 'Menulis-Mempresentasikan', 'Membuat kalimat sangat sederhana tentang benda atau anggota keluarga.'],
      [2, '3-BIG-08', 'Menyimak-Berbicara', 'Merespons percakapan sederhana tentang kegiatan sehari-hari dengan bantuan visual.'],
    ],
    4: [
      [1, '4-BIG-01', 'Menyimak-Berbicara', 'Memahami dan merespons percakapan pendek tentang kegiatan sehari-hari.'],
      [1, '4-BIG-02', 'Membaca-Memirsa', 'Menemukan informasi sederhana dalam teks bergambar tentang rumah dan sekolah.'],
      [1, '4-BIG-03', 'Menulis-Mempresentasikan', 'Menulis kalimat pendek untuk mendeskripsikan benda atau orang.'],
      [1, '4-BIG-04', 'Menyimak-Berbicara', 'Menggunakan ungkapan sederhana untuk menyatakan kesukaan dan ketidaksukaan.'],
      [2, '4-BIG-05', 'Menyimak-Berbicara', 'Menanyakan dan menjawab waktu atau aktivitas harian secara sederhana.'],
      [2, '4-BIG-06', 'Membaca-Memirsa', 'Memahami pesan dari teks pendek atau poster sederhana.'],
      [2, '4-BIG-07', 'Menulis-Mempresentasikan', 'Membuat teks pendek tentang rutinitas sehari-hari dengan contoh.'],
      [2, '4-BIG-08', 'Menyimak-Berbicara', 'Menyampaikan informasi sederhana tentang lokasi atau arah dengan bantuan gambar.'],
    ],
    5: [
      [1, '5-BIG-01', 'Menyimak-Berbicara', 'Memahami informasi utama dari dialog pendek tentang kegiatan dan lingkungan.'],
      [1, '5-BIG-02', 'Membaca-Memirsa', 'Mengidentifikasi gagasan utama dan rincian dalam teks pendek sehari-hari.'],
      [1, '5-BIG-03', 'Menulis-Mempresentasikan', 'Menulis deskripsi singkat tentang orang, tempat, atau benda.'],
      [1, '5-BIG-04', 'Menyimak-Berbicara', 'Menyampaikan informasi sederhana tentang jadwal dan kebiasaan harian.'],
      [2, '5-BIG-05', 'Membaca-Memirsa', 'Memahami urutan peristiwa dalam teks pendek bergambar.'],
      [2, '5-BIG-06', 'Menulis-Mempresentasikan', 'Membuat teks pendek tentang pengalaman atau kegiatan sederhana.'],
      [2, '5-BIG-07', 'Menyimak-Berbicara', 'Merespons pertanyaan tentang teks lisan menggunakan kalimat pendek.'],
      [2, '5-BIG-08', 'Menulis-Mempresentasikan', 'Mempresentasikan deskripsi sederhana dengan dukungan gambar.'],
    ],
    6: [
      [1, '6-BIG-01', 'Menyimak-Berbicara', 'Menangkap alur informasi dari dialog sederhana tentang kehidupan sehari-hari.'],
      [1, '6-BIG-02', 'Membaca-Memirsa', 'Menemukan gagasan utama dan informasi rinci dalam teks pendek.'],
      [1, '6-BIG-03', 'Menulis-Mempresentasikan', 'Menulis paragraf pendek tentang kegiatan, tempat, atau pengalaman.'],
      [1, '6-BIG-04', 'Menyimak-Berbicara', 'Menceritakan aktivitas sehari-hari menggunakan kalimat sederhana yang runtut.'],
      [2, '6-BIG-05', 'Membaca-Memirsa', 'Membandingkan informasi dari dua teks pendek atau tayangan sederhana.'],
      [2, '6-BIG-06', 'Menulis-Mempresentasikan', 'Menulis pesan atau petunjuk singkat sesuai konteks.'],
      [2, '6-BIG-07', 'Menyimak-Berbicara', 'Menyampaikan pendapat sederhana tentang topik yang dikenal.'],
      [2, '6-BIG-08', 'Menulis-Mempresentasikan', 'Mempresentasikan informasi singkat dengan teks dan gambar pendukung.'],
    ],
  },
});

// 12. Koding dan Kecerdasan Artifisial (Pilihan, Kelas 5-6) — CP 046/2025
const KKA_SUBJECT = makeSubject({
  id: 'sbj-kka',
  kode: 'KKA',
  nama: 'Koding dan Kecerdasan Artifisial',
  kelompok: 'Pilihan',
  kelasTarget: [5, 6],
  acuanCp: CP_BSKAP_046_2025,
  rows: {
    5: [
      [1, '5-KKA-01', 'Berpikir Komputasional', 'Menguraikan masalah sehari-hari menjadi langkah-langkah penyelesaian yang teratur.'],
      [1, '5-KKA-02', 'Berpikir Komputasional', 'Menyusun instruksi logis menggunakan kata atau simbol untuk kegiatan sederhana.'],
      [1, '5-KKA-03', 'Literasi Digital', 'Menjelaskan manfaat dan dampak teknologi digital dalam kehidupan sehari-hari.'],
      [1, '5-KKA-04', 'Literasi Digital', 'Mengidentifikasi data pribadi dan mempraktikkan cara menjaganya saat menggunakan internet.'],
      [2, '5-KKA-05', 'Literasi dan Etika KA', 'Membedakan mesin cerdas dan mesin noncerdas melalui contoh sekitar.'],
      [2, '5-KKA-06', 'Literasi dan Etika KA', 'Menjelaskan manfaat dan risiko sederhana penggunaan kecerdasan artifisial.'],
      [2, '5-KKA-07', 'Pemanfaatan dan Pengembangan KA', 'Mengelompokkan benda berdasarkan ciri dan mengenali pola klasifikasi.'],
      [2, '5-KKA-08', 'Literasi Digital', 'Membuat konten digital sederhana berupa teks atau gambar secara bertanggung jawab.'],
    ],
    6: [
      [1, '6-KKA-01', 'Berpikir Komputasional', 'Menyusun dan menguji urutan instruksi untuk menyelesaikan masalah sederhana.'],
      [1, '6-KKA-02', 'Berpikir Komputasional', 'Memperbaiki langkah instruksi yang kurang logis atau tidak menghasilkan tujuan.'],
      [1, '6-KKA-03', 'Literasi Digital', 'Menggunakan internet secara aman serta menghargai privasi dan hak orang lain.'],
      [1, '6-KKA-04', 'Literasi Digital', 'Membuat dan membagikan konten digital sederhana dengan memperhatikan etika.'],
      [2, '6-KKA-05', 'Literasi dan Etika KA', 'Menjelaskan perbedaan cara manusia dan komputer mengenali informasi.'],
      [2, '6-KKA-06', 'Literasi dan Etika KA', 'Menunjukkan sikap empati dan tanggung jawab saat memanfaatkan teknologi KA.'],
      [2, '6-KKA-07', 'Pemanfaatan dan Pengembangan KA', 'Menyimulasikan cara sistem KA mengenali pola dari contoh data atau benda konkret.'],
      [2, '6-KKA-08', 'Pemanfaatan dan Pengembangan KA', 'Menjelaskan bahwa hasil prediksi sistem KA dapat berubah sesuai masukan yang diberikan.'],
    ],
  },
});

// Muatan Lokal (Disesuaikan dengan KOSP & Kurikulum Daerah sesuai Lampiran hal. 21-22)
const BSUNDA_SUBJECT = makeSubject({
  id: 'sbj-sunda',
  kode: 'BSUNDA',
  nama: 'Bahasa Sunda (Muatan Lokal)',
  kelompok: 'Muatan Lokal',
  kelasTarget: [1, 2, 3, 4, 5, 6],
  acuanCp: 'Lampiran Muatan Lokal (KOSP / Daerah)',
  rows: {
    1: [
      [1, '1-BSU-01', 'Ngaregepkeun & Nyarita', 'Mengenal dan mengucapkan kosakata anggota tubuh serta sapaan sopan dalam Bahasa Sunda.'],
      [1, '1-BSU-02', 'Maca & Nulis', 'Membaca dan menuliskan kata sederhana berbahasa Sunda tentang diri dan keluarga.'],
      [2, '1-BSU-03', 'Nyarita', 'Mempraktikkan percakapan sederhana menggunakan undak-usuk basa yang sopan.'],
      [2, '1-BSU-04', 'Budaya Sunda', 'Menirukan kawih atau tembang anak Sunda dengan ekspresi gembira.'],
    ],
    2: [
      [1, '2-BSU-01', 'Ngaregepkeun & Nyarita', 'Menyimak dan menceritakan isi dongeng atau carita pondok Sunda secara sederhana.'],
      [1, '2-BSU-02', 'Maca & Nulis', 'Membaca nyaring teks pendek berbahasa Sunda dengan pelafalan yang tepat.'],
      [2, '2-BSU-03', 'Nyarita', 'Menggunakan kecap lemes sederhana saat berbicara dengan orang tua dan guru.'],
      [2, '2-BSU-04', 'Budaya Sunda', 'Mengenali kaulinan barudak jeung kakawihan daerah Sunda.'],
    ],
    3: [
      [1, '3-BSU-01', 'Ngaregepkeun', 'Mengidentifikasi informasi penting dari bacaan dan paguneman Bahasa Sunda.'],
      [1, '3-BSU-02', 'Maca & Nulis', 'Menulis kalimat sederhana dalam Bahasa Sunda menggunakan ejaan yang tepat.'],
      [2, '3-BSU-03', 'Nyarita', 'Menceritakan kembali pengalaman sehari-hari dalam Bahasa Sunda dengan runtut.'],
      [2, '3-BSU-04', 'Budaya Sunda', 'Mengenal jenis kadaharan tradisional jeung budaya masyarakat Sunda.'],
    ],
    4: [
      [1, '4-BSU-01', 'Ngaregepkeun & Maca', 'Menjelaskan isi dongeng sasakala atau carita rayat Sunda secara runtut.'],
      [1, '4-BSU-02', 'Nulis', 'Menulis karangan pondok tentang kegiatan di sekolah dalam Bahasa Sunda.'],
      [2, '4-BSU-03', 'Nyarita', 'Mempraktikkan paguneman sopan sesuai kaidah undak-usuk basa Sunda.'],
      [2, '4-BSU-04', 'Budaya Sunda', 'Mengenal pupuh dasar dan kearifan lokal budaya Sunda di daerah sekitar.'],
    ],
    5: [
      [1, '5-BSU-01', 'Maca & Memirsa', 'Menganalisis pesan moral dalam carita pondok dan kawih Sunda.'],
      [1, '5-BSU-02', 'Nulis', 'Menulis laporan pengamatan atau teks deskripsi sederhana dalam Bahasa Sunda.'],
      [2, '5-BSU-03', 'Nyarita', 'Menyampaikan pendapat dalam diskusi kelas menggunakan Bahasa Sunda yang santun.'],
      [2, '5-BSU-04', 'Budaya Sunda', 'Melestarikan pupuh, aksara Sunda dasar, dan kesenian daerah setempat.'],
    ],
    6: [
      [1, '6-BSU-01', 'Maca & Ngaregepkeun', 'Menelaah isi biantara, carita pondok, atau artikel budaya dalam Bahasa Sunda.'],
      [1, '6-BSU-02', 'Nulis', 'Menulis teks biantara atau karangan narasi dalam Bahasa Sunda secara terstruktur.'],
      [2, '6-BSU-03', 'Nyarita', 'Mempraktikkan biantara atau paguneman resmi menggunakan undak-usuk basa yang baik.'],
      [2, '6-BSU-04', 'Budaya Sunda', 'Menunjukkan sikap bangga dan peduli terhadap pelestarian bahasa serta budaya Sunda.'],
    ],
  },
});

const PLH_SUBJECT = makeSubject({
  id: 'sbj-plh',
  kode: 'PLH',
  nama: 'Pendidikan Lingkungan Hidup',
  kelompok: 'Muatan Lokal',
  kelasTarget: [1, 2, 3, 4, 5, 6],
  acuanCp: 'Lampiran Muatan Lokal (KOSP / Sekolah)',
  rows: {
    1: [
      [1, '1-PLH-01', 'Kebersihan Diri & Kelas', 'Membiasakan perilaku membuang sampah pada tempatnya dan menjaga kebersihan kelas.'],
      [1, '1-PLH-02', 'Tanaman & Hewan Sekitar', 'Mengenali bagian tumbuhan dan cara merawat tanaman di sekitar sekolah.'],
      [2, '1-PLH-03', 'Hemat Air & Energi', 'Membiasakan perilaku hemat air dan listrik dalam kegiatan sehari-hari.'],
      [2, '1-PLH-04', 'Peduli Lingkungan', 'Berpartisipasi dalam kegiatan merawat taman dan kebersihan halaman sekolah.'],
    ],
    2: [
      [1, '2-PLH-01', 'Pengelolaan Sampah', 'Membedakan sampah organik dan anorganik di lingkungan rumah serta sekolah.'],
      [1, '2-PLH-02', 'Lingkungan Sehat', 'Menjelaskan ciri lingkungan yang bersih, sehat, dan bebas polusi.'],
      [2, '2-PLH-03', 'Pelestarian Tanaman', 'Mempraktikkan cara menyiram dan merawat tanaman hias atau apotek hidup.'],
      [2, '2-PLH-04', 'Kesiapsiagaan Bencana', 'Mengenali cara menjaga kebersihan lingkungan saat musim hujan dan kemarau.'],
    ],
    3: [
      [1, '3-PLH-01', 'Daur Ulang Sederhana', 'Memanfaatkan barang bekas untuk membuat kerajinan sederhana ramah lingkungan.'],
      [1, '3-PLH-02', 'Sumber Daya Air', 'Menjelaskan pentingnya air bersih dan cara menjaga kelestarian sumber air.'],
      [2, '3-PLH-03', 'Penghijauan', 'Mempraktikkan penanaman bibit tanaman di lingkungan sekolah atau rumah.'],
      [2, '3-PLH-04', 'Kebiasaan Hidup Bersih', 'Menerapkan pola hidup bersih dan sehat untuk mencegah penyakit berbasis lingkungan.'],
    ],
    4: [
      [1, '4-PLH-01', 'Ekosistem Sekitar', 'Menjelaskan peran tumbuhan dan hewan dalam menjaga keseimbangan lingkungan.'],
      [1, '4-PLH-02', 'Pengolahan Sampah 3R', 'Menerapkan prinsip reduce, reuse, dan recycle dalam aktivitas di sekolah.'],
      [2, '4-PLH-03', 'Pencegahan Pencemaran', 'Mengidentifikasi penyebab pencemaran tanah, air, dan udara serta cara mencegahnya.'],
      [2, '4-PLH-04', 'Mitigasi Bencana', 'Menjelaskan langkah penyelamatan diri dasar saat terjadi bencana alam sekitar.'],
    ],
    5: [
      [1, '5-PLH-01', 'Pengomposan', 'Mempraktikkan pembuatan kompos sederhana dari sampah organik sekolah.'],
      [1, '5-PLH-02', 'Konservasi Energi', 'Merancang kebiasaan hemat energi di rumah dan di lingkungan sekolah.'],
      [2, '5-PLH-03', 'Keanekaragaman Hayati', 'Menganalisis pentingnya menjaga kelestarian flora dan fauna lokal.'],
      [2, '5-PLH-04', 'Lingkungan Hijau', 'Menggerakkan kampanye kebersihan dan penghijauan di lingkungan sekolah.'],
    ],
    6: [
      [1, '6-PLH-01', 'Perubahan Iklim', 'Menjelaskan dampak perubahan iklim dan pemanasan global bagi kehidupan sehari-hari.'],
      [1, '6-PLH-02', 'Pengelolaan Limbah', 'Merancang proyek pengelolaan sampah berkelanjutan di lingkungan sekolah.'],
      [2, '6-PLH-03', 'Ketahanan Lingkungan', 'Menganalisis hubungan perilaku manusia dengan kelestarian sumber daya alam.'],
      [2, '6-PLH-04', 'Aksi Nyata Lingkungan', 'Melaksanakan dan melaporkan aksi nyata pelestarian lingkungan secara berkelompok.'],
    ],
  },
});

// Bank lengkap seluruh 12 mapel referensi Kemendikdasmen (BSKAP 046/2025 + PAI 020/2026)
export const OFFICIAL_MINISTRY_SUBJECT_BANK: Subject[] = [
  PAI_SUBJECT,
  PP_SUBJECT,
  BIN_SUBJECT,
  MTK_SUBJECT,
  IPAS_SUBJECT,
  PJOK_SUBJECT,
  SENI_RUPA_SUBJECT,
  SENI_MUSIK_SUBJECT,
  SENI_TARI_SUBJECT,
  SENI_TEATER_SUBJECT,
  BIG_SUBJECT,
  KKA_SUBJECT,
];

// Susunan default mapel aktif sekolah (mempertahankan Seni Rupa + Mulok Bahasa Sunda & PLH;
// pilihan Seni Musik, Seni Tari, Seni Teater, dan KKA dapat ditambahkan 1-klik dari Bank TP/CP)
export const DEFAULT_OFFICIAL_SUBJECTS: Subject[] = [
  PAI_SUBJECT,
  PP_SUBJECT,
  BIN_SUBJECT,
  MTK_SUBJECT,
  IPAS_SUBJECT,
  PJOK_SUBJECT,
  SENI_RUPA_SUBJECT,
  BSUNDA_SUBJECT,
  BIG_SUBJECT,
  PLH_SUBJECT,
];

/**
 * Mencocokkan subject yang sudah ada dengan Bank TP/CP Kemendikdasmen
 * berdasarkan ID atau Kode mapel, sambil mempertahankan KKTP khusus sekolah jika sudah diubah.
 */
export function upgradeSubjectsWithOfficialTpCp(existingSubjects: Subject[]): Subject[] {
  const officialById = new Map(OFFICIAL_MINISTRY_SUBJECT_BANK.map((s) => [s.id, s]));
  const officialByKode = new Map(OFFICIAL_MINISTRY_SUBJECT_BANK.map((s) => [s.kode.toUpperCase(), s]));
  const mulokMap = new Map([
    [BSUNDA_SUBJECT.id, BSUNDA_SUBJECT],
    [PLH_SUBJECT.id, PLH_SUBJECT],
  ]);

  return existingSubjects.map((sbj) => {
    const match =
      officialById.get(sbj.id) ||
      officialByKode.get((sbj.kode || '').toUpperCase()) ||
      mulokMap.get(sbj.id);

    if (!match) return sbj;

    return {
      ...match,
      id: sbj.id,
      kktp: sbj.kktp || match.kktp,
    };
  });
}
