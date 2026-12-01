/**
 * =====================================================================
 * MODUL 6-STAGE NLP PREPROCESSING TEKS BAHASA INDONESIA
 * =====================================================================
 * 1. Case Folding
 * 2. Cleaning (URL, HTML, Email, Tanda Baca, Angka, Karakter Khusus)
 * 3. Tokenizing (Pemisahan Kata)
 * 4. Normalization (Konversi Slang/Singkatan ke Kata Baku)
 * 5. Stopword Removal (Penyaringan Kata Tugas/Umum)
 * 6. Stemming (Penghilangan Imbuhan Berbasis Aturan Bahasa Indonesia)
 */

// Kamus Normalisasi Kata Singkatan & Slang Bahasa Indonesia
export const NORMALIZATION_MAP = {
  'yg': 'yang',
  'dgn': 'dengan',
  'dg': 'dengan',
  'utk': 'untuk',
  'dr': 'dari',
  'kpd': 'kepada',
  'krn': 'karena',
  'krna': 'karena',
  'sdh': 'sudah',
  'udh': 'sudah',
  'blm': 'belum',
  'blom': 'belum',
  'tdk': 'tidak',
  'tak': 'tidak',
  'ga': 'tidak',
  'gak': 'tidak',
  'ngga': 'tidak',
  'nggak': 'tidak',
  'ndak': 'tidak',
  'tp': 'tapi',
  'tpi': 'tapi',
  'jd': 'jadi',
  'jdi': 'jadi',
  'bgt': 'banget',
  'bgtt': 'banget',
  'sm': 'sama',
  'klo': 'kalau',
  'kl': 'kalau',
  'kalo': 'kalau',
  'gmn': 'bagaimana',
  'gimana': 'bagaimana',
  'bgmn': 'bagaimana',
  'skrg': 'sekarang',
  'skrang': 'sekarang',
  'bkn': 'bukan',
  'hrs': 'harus',
  'ttg': 'tentang',
  'sy': 'saya',
  'aku': 'saya',
  'km': 'kamu',
  'kamu': 'kamu',
  'lu': 'kamu',
  'gue': 'saya',
  'gw': 'saya',
  'mrk': 'mereka',
  'kt': 'kita',
  'org': 'orang',
  'dpt': 'dapat',
  'bs': 'bisa',
  'bisa': 'bisa',
  'stlh': 'setelah',
  'sblm': 'sebelum',
  'lg': 'lagi',
  'jgn': 'jangan',
  'dlm': 'dalam',
  'pd': 'pada',
  'thd': 'terhadap',
  'sbg': 'sebagai',
  'tsb': 'tersebut',
  'spy': 'supaya',
  'agr': 'agar',
  'dll': 'dan lain lain',
  'dsb': 'dan sebagainya',
  'dst': 'dan seterusnya',
  'bbrp': 'beberapa',
  'spt': 'seperti',
  'kmrn': 'kemarin',
  'bsk': 'besok',
  'sya': 'saya',
  'dgnnya': 'dengannya',
  'emang': 'memang',
  'bener': 'benar',
  'beneran': 'benar',
  'hoax': 'hoaks',
  'hoaks': 'hoaks'
};

// Daftar Stopwords Bahasa Indonesia
export const STOPWORDS = new Set([
  'ada', 'adalah', 'adanya', 'adapun', 'agak', 'agaknya', 'agar', 'akan', 'akankah',
  'akhir', 'akhiri', 'akhirnya', 'aku', 'akulah', 'amat', 'amatlah', 'anda', 'andalah',
  'antar', 'antara', 'antaranya', 'apa', 'apaan', 'apabila', 'apakah', 'apalagi',
  'apatah', 'artinya', 'asal', 'asalkan', 'atas', 'atau', 'ataukah', 'ataupun',
  'awal', 'awalnya', 'bagai', 'bagaikan', 'bagaimana', 'bagaimanakah', 'bagaimanapun',
  'bagi', 'bagian', 'bahkan', 'bahwa', 'bahwasanya', 'baik', 'bakal', 'bakalan',
  'balik', 'banyak', 'bapak', 'baru', 'bawah', 'beberapa', 'begini', 'beginian',
  'beginikah', 'beginilah', 'begitu', 'begitukah', 'begitulah', 'begitupun', 'bekerja',
  'belakang', 'belakangan', 'belum', 'belumlah', 'benar', 'benarkah', 'benarlah',
  'berada', 'berakhir', 'berakhirlah', 'berakhirnya', 'berapa', 'berapakah', 'berapalah',
  'berapapun', 'berarti', 'berawal', 'berbagai', 'berdatangan', 'beri', 'berikan',
  'berikut', 'berikutnya', 'berjumlah', 'berkala', 'berkali-kali', 'berkata', 'berkehendak',
  'berkeinginan', 'berkenaan', 'berlainan', 'berlalu', 'berlangsung', 'berlebihan',
  'bermacam', 'bermaksud', 'bermula', 'bersama', 'bersama-sama', 'bersiap', 'bersiap-siap',
  'bertanya', 'bertanya-tanya', 'berdatang', 'berurutan', 'besar', 'beserta', 'betul',
  'betulkah', 'biasa', 'biasanya', 'bila', 'bilakah', 'bisa', 'bisakah', 'boleh',
  'bolehkah', 'bolehlah', 'buat', 'bukan', 'bukankah', 'bukanlah', 'bukannya',
  'cukup', 'cukupkah', 'cukuplah', 'cuma', 'dahulu', 'dalam', 'dan', 'dapat', 'dari',
  'daripada', 'dekat', 'demi', 'demikian', 'demikianlah', 'dengan', 'depan', 'di',
  'dia', 'diakhiri', 'diakhirinya', 'dialah', 'diantara', 'diantaranya', 'diberi',
  'diberikan', 'diberikannya', 'dibuat', 'dibuatnya', 'didapat', 'didatangkan', 'digunakan',
  'diibaratkan', 'diibaratkannya', 'diingat', 'diingatkan', 'diinginkan', 'dijawab',
  'dijelaskan', 'dijelaskannya', 'dikarenakan', 'dikatakan', 'dikatakannya', 'dikerjakan',
  'diketahui', 'diketahuinya', 'dikira', 'dilakukan', 'dilalui', 'dilihat', 'dimaksud',
  'dimaksudkan', 'dimaksudkannya', 'dimaksudnya', 'diminta', 'dimintai', 'dimisalkan',
  'dimulai', 'dimulailah', 'dimulainya', 'dimungkinkan', 'dini', 'dipastikan', 'diperbuat',
  'diperbuatnya', 'dipergunakan', 'diperkirakan', 'diperlihatkan', 'diperlukan',
  'diperlukannya', 'dipersoalkan', 'dipertanyakan', 'dipunyai', 'diri', 'dirinya',
  'disebut', 'disebutkan', 'disebutkannya', 'disini', 'disinilah', 'disitukan', 'diterangkan',
  'diterangkannya', 'diterima', 'diterimanya', 'ditunjuk', 'ditunjuki', 'ditunjukkan',
  'ditunjukkannya', 'ditunjuknya', 'dituturkan', 'dituturkannya', 'diucapkan', 'diucapkannya',
  'diungkapkan', 'dong', 'dulu', 'empat', 'enggak', 'enggaknya', 'entah', 'entahlah',
  'hal', 'hampir', 'hanya', 'hanyalah', 'hari', 'harus', 'haruslah', 'harusnya', 'hendak',
  'hendaklah', 'hendaknya', 'hingga', 'ia', 'ialah', 'ibarat', 'ibaratkan', 'ibaratnya',
  'ibu', 'ikut', 'ingat', 'ingat-ingat', 'ingin', 'inginkah', 'inginkan', 'ini', 'inikah',
  'inilah', 'itu', 'itukah', 'itulah', 'jadi', 'jadilah', 'jadinya', 'jangan', 'jangankan',
  'janganlah', 'jauh', 'jawab', 'jawaban', 'jawabnya', 'jelas', 'jelaskan', 'jelaslah',
  'jelasnya', 'jika', 'jikalau', 'juga', 'jumlah', 'jumlahnya', 'justru', 'kala', 'kalau',
  'kalaulah', 'kalaupun', 'kalian', 'kami', 'kamikah', 'kamilah', 'kamu', 'kamukah',
  'kamulah', 'kan', 'kapan', 'kapankah', 'kapanpun', 'karena', 'karenanya', 'kasus',
  'kata', 'katakan', 'katakanlah', 'katanya', 'ke', 'keadaan', 'kebetulan', 'kecil',
  'kedua', 'keduanya', 'keinginan', 'kelenjar', 'kelihatan', 'kelihatannya', 'kelima',
  'keluar', 'kembali', 'kemudian', 'kemungkinan', 'kemungkinannya', 'kenapa', 'kepada',
  'kepadanya', 'kesampaian', 'keseluruhan', 'keseluruhannya', 'keterlaluan', 'ketika',
  'khususnya', 'kini', 'kinilah', 'kira', 'kira-kira', 'kiranya', 'kita', 'kitalah',
  'kurang', 'lagi', 'lagian', 'lah', 'lain', 'lainnya', 'lalu', 'lama', 'lamanya',
  'lanjut', 'lanjutnya', 'lebih', 'lewat', 'lima', 'luar', 'macam', 'maka', 'makanya',
  'makin', 'malah', 'malahan', 'mampu', 'mampukah', 'mana', 'manakala', 'manalagi',
  'masih', 'masihkah', 'masing', 'masing-masing', 'mau', 'maupun', 'melainkan', 'melalui',
  'melihat', 'melihatnya', 'memang', 'memastikan', 'memberi', 'memberikan', 'membuat',
  'memerlukan', 'memihak', 'meminta', 'memintakan', 'memisalkan', 'memperbuat',
  'mempergunakan', 'memperkirakan', 'memperlihatkan', 'mempersiapkan', 'mempersoalkan',
  'mempertanyakan', 'mempunyai', 'memulai', 'memungkinkan', 'menaiki', 'menandaskan',
  'menanti', 'menantikan', 'menanya', 'menanyai', 'menanyakan', 'mendapat', 'mendapatkan',
  'mendatang', 'mendatangi', 'mendatangkan', 'menegaskan', 'mengakhiri', 'mengapa',
  'mengatakan', 'mengatakannya', 'mengenai', 'mengerjakan', 'mengetahui', 'menggunakan',
  'menghendaki', 'mengibaratkan', 'mengibaratkannya', 'mengingat', 'mengingatkan',
  'menginginkan', 'mengira', 'mengucapkan', 'mengucapkannya', 'mengungkapkan', 'menjadi',
  'menjawab', 'menjelaskan', 'menuju', 'menunjuk', 'menunjuki', 'menunjukkan', 'menunjuknya',
  'menurut', 'menuturkan', 'menyampaikan', 'menyangkut', 'menyatakan', 'menyebutkan',
  'menyeluruh', 'menyiapkan', 'merasa', 'mereka', 'merekalah', 'merupakan', 'meski',
  'meskipun', 'meyakini', 'meyakinkan', 'minta', 'mirip', 'misal', 'misalkan', 'misalnya',
  'mula', 'mulai', 'mulailah', 'mulanya', 'mungkin', 'mungkinkah', 'nah', 'naik', 'namun',
  'nanti', 'nantinya', 'nyaris', 'nyatanya', 'oleh', 'olehnya', 'pada', 'padahal',
  'padanya', 'paling', 'panjang', 'pantas', 'para', 'pasti', 'pastilah', 'penting',
  'pentingnya', 'per', 'percuma', 'perlu', 'perlukah', 'perlunya', 'pernah', 'persoalan',
  'pertama', 'pertama-tama', 'pertanyaan', 'pertanyakan', 'pihak', 'pihaknya', 'pukul',
  'pula', 'pun', 'punya', 'rasa', 'rasanya', 'rata', 'rupanya', 'saat', 'saatnya', 'saja',
  'sajalah', 'saling', 'sama', 'sama-sama', 'sambil', 'sampai', 'sampai-sampai', 'sampaikan',
  'sana', 'sangat', 'sangatlah', 'satu', 'saya', 'sayalah', 'se', 'sebab', 'sebabnya',
  'sebagai', 'sebagaimana', 'sebagainya', 'sebagian', 'sebaik', 'sebaik-baiknya',
  'sebaiknya', 'sebaliknya', 'sebanyak', 'sebegini', 'sebegitu', 'sebelum', 'sebelumnya',
  'sebenarnya', 'seberapa', 'sebesar', 'sebetulnya', 'sebisanya', 'sebuah', 'sebut',
  'sebutlah', 'sebutnya', 'secara', 'secukupnya', 'sedang', 'sedangkan', 'sedemikian',
  'sedikit', 'sedikitnya', 'seenaknya', 'segala', 'segalanya', 'segera', 'seharusnya',
  'sehingga', 'seingat', 'sejak', 'sejauh', 'sejenak', 'sejumlah', 'sekadar', 'sekadarnya',
  'sekali', 'sekalian', 'sekaligus', 'sekalipun', 'sekarang', 'sekaranglah', 'sekecil',
  'seketika', 'sekiranya', 'sekitar', 'sekitarnya', 'sekurang-kurangnya', 'sekurangnya',
  'sela', 'selain', 'selaku', 'selalu', 'selama', 'selama-lamanya', 'selamanya', 'selanjutnya',
  'seluruh', 'seluruhnya', 'semacam', 'semakin', 'semampu', 'semampunya', 'semasa',
  'semasih', 'semata', 'semata-mata', 'semaunya', 'sementara', 'semisal', 'semisalnya',
  'sempat', 'semua', 'semuanya', 'semula', 'sendiri', 'sendirian', 'sendirinya', 'seolah',
  'seolah-olah', 'seorang', 'sepanjang', 'sepantasnya', 'sepantasnyalah', 'seperlunya',
  'seperti', 'sepertinya', 'sepihak', 'sering', 'seringnya', 'serta', 'serupa', 'sesaat',
  'sesama', 'sesampai', 'sesegera', 'sesekali', 'seseorang', 'sesuatu', 'sesuatunya',
  'sesudah', 'sesudahnya', 'setelah', 'setempat', 'setengah', 'seterusnya', 'setiap',
  'setiba', 'setibanya', 'setidak-tidaknya', 'setidaknya', 'setinggi', 'seusai', 'sewaktu',
  'siap', 'siapa', 'siapakah', 'siapapun', 'sini', 'sinilah', 'suatu', 'sudah', 'sudahkah',
  'sudahlah', 'supaya', 'tadi', 'tadinya', 'tahu', 'tahun', 'tak', 'tambah', 'tambahnya',
  'tampak', 'tampaknya', 'tandas', 'tandasnya', 'tanpa', 'tanya', 'tanyakan', 'tanyanya',
  'tapi', 'tegas', 'tegasnya', 'telah', 'tempat', 'tengah', 'tentang', 'tentu', 'tentulah',
  'tentunya', 'tepat', 'terakhir', 'terasa', 'terbanyak', 'terdahulu', 'terdapat',
  'terdiri', 'terhadap', 'terhadapnya', 'teringat', 'teringat-ingat', 'terjadi', 'terjadilah',
  'terjadinya', 'terkira', 'terlalu', 'terlebih', 'terlihat', 'termasuk', 'ternyata',
  'tersampaikan', 'tersebut', 'tersebutlah', 'tertentu', 'tertuju', 'terus', 'terutama',
  'tetap', 'tetapi', 'tiap', 'tiba', 'tiba-tiba', 'tidak', 'tidakkah', 'tidaklah',
  'tidaknya', 'toh', 'tunjuk', 'turut', 'tutur', 'tuturnya', 'ucap', 'ucapnya', 'ujar',
  'ujarnya', 'umum', 'umumnya', 'ungkap', 'ungkapnya', 'untuk', 'usah', 'usai', 'waduh',
  'wah', 'wahai', 'waktu', 'waktunya', 'walau', 'walaupun', 'wong', 'yaitu', 'yakin',
  'yakni', 'yang'
]);

/**
 * Tahap 1: Case Folding
 * Mengubah seluruh karakter teks menjadi huruf kecil
 */
export function caseFolding(text) {
  if (typeof text !== 'string') return '';
  return text.toLowerCase();
}

/**
 * Tahap 2: Cleaning Teks
 * Menghilangkan URL, Tag HTML, Email, Karakter Khusus, Angka, dan Tanda Baca
 */
export function cleanText(text) {
  if (typeof text !== 'string') return '';
  let cleaned = text;

  // Hapus URL HTTP/HTTPS/WWW
  cleaned = cleaned.replace(/https?:\/\/\S+|www\.\S+/gi, ' ');

  // Hapus Tag HTML
  cleaned = cleaned.replace(/<[^>]+>/g, ' ');

  // Hapus Alamat Email
  cleaned = cleaned.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, ' ');

  // Hapus Username Mention / Hashtag sosial media
  cleaned = cleaned.replace(/[@#]\w+/g, ' ');

  // Hapus angka dan karakter non-alfabetik (hanya pertahankan huruf a-z dan spasi)
  cleaned = cleaned.replace(/[^a-z\s]/g, ' ');

  // Normalisasi spasi berlebih menjadi satu spasi dan trim
  cleaned = cleaned.replace(/\s+/g, ' ').trim();

  return cleaned;
}

/**
 * Tahap 3: Tokenizing
 * Memecah string teks menjadi array token kata
 */
export function tokenize(text) {
  if (!text || typeof text !== 'string') return [];
  return text.split(/\s+/).filter(word => word.length > 0);
}

/**
 * Tahap 4: Normalization
 * Mengubah kata slang/singkatan ke bentuk formal baku bahasa Indonesia
 */
export function normalizeWords(tokens) {
  if (!Array.isArray(tokens)) return [];
  return tokens.map(token => NORMALIZATION_MAP[token] || token);
}

/**
 * Tahap 5: Stopword Removal
 * Menghilangkan kata tugas umum yang tidak membawa bobot klasifikasi
 */
export function removeStopwords(tokens) {
  if (!Array.isArray(tokens)) return [];
  return tokens.filter(token => !STOPWORDS.has(token) && token.length > 1);
}

/**
 * Tahap 6: Stemming Bahasa Indonesia (Rule-based Affix Removal)
 * Menghapus imbuhan partikel, kata ganti kepemilikan, akhiran, dan awalan
 */
export function stem(word) {
  if (!word || word.length <= 3) return word;

  let current = word;

  // 1. Hapus Partikel: -lah, -kah, -tah, -pun
  if (current.match(/(.+)(lah|kah|tah|pun)$/)) {
    const matched = current.replace(/(lah|kah|tah|pun)$/, '');
    if (matched.length >= 3) current = matched;
  }

  // 2. Hapus Kata Ganti Kepemilikan (Possessive Pronoun): -ku, -mu, -nya
  if (current.match(/(.+)(ku|mu|nya)$/)) {
    const matched = current.replace(/(ku|mu|nya)$/, '');
    if (matched.length >= 3) current = matched;
  }

  // 3. Hapus Akhiran (Suffixes): -kan, -an, -i
  if (current.match(/(.+)(kan)$/)) {
    const matched = current.replace(/kan$/, '');
    if (matched.length >= 3) current = matched;
  } else if (current.match(/(.+)(an)$/)) {
    const matched = current.replace(/an$/, '');
    if (matched.length >= 3) current = matched;
  } else if (current.match(/(.+)(i)$/)) {
    const matched = current.replace(/i$/, '');
    if (matched.length >= 3) current = matched;
  }

  // 4. Hapus Awalan (Prefixes): me-, ber-, ter-, pe-, di-, ke-, se-
  if (current.startsWith('meng') && current.length > 6) {
    current = current.slice(4);
  } else if (current.startsWith('meny') && current.length > 6) {
    current = 's' + current.slice(4);
  } else if (current.startsWith('mem') && current.length > 5) {
    current = current.slice(3);
  } else if (current.startsWith('men') && current.length > 5) {
    current = current.slice(3);
  } else if (current.startsWith('me') && current.length > 4) {
    current = current.slice(2);
  } else if (current.startsWith('peng') && current.length > 6) {
    current = current.slice(4);
  } else if (current.startsWith('peny') && current.length > 6) {
    current = 's' + current.slice(4);
  } else if (current.startsWith('pem') && current.length > 5) {
    current = current.slice(3);
  } else if (current.startsWith('pen') && current.length > 5) {
    current = current.slice(3);
  } else if (current.startsWith('per') && current.length > 5) {
    current = current.slice(3);
  } else if (current.startsWith('pe') && current.length > 4) {
    current = current.slice(2);
  } else if (current.startsWith('ber') && current.length > 5) {
    current = current.slice(3);
  } else if (current.startsWith('be') && current.length > 4) {
    current = current.slice(2);
  } else if (current.startsWith('ter') && current.length > 5) {
    current = current.slice(3);
  } else if (current.startsWith('di') && current.length > 4) {
    current = current.slice(2);
  } else if (current.startsWith('ke') && current.length > 4) {
    current = current.slice(2);
  } else if (current.startsWith('se') && current.length > 4) {
    current = current.slice(2);
  }

  return current.length >= 2 ? current : word;
}

/**
 * Pipeline Lengkap 6-Stage Preprocessing
 * Mengembalikan token akhir dan snapshot tiap tahapan untuk visualisasi inspektor
 */
export function preprocess(rawText) {
  const original = String(rawText || '');
  const step1_caseFolding = caseFolding(original);
  const step2_cleaning = cleanText(step1_caseFolding);
  const step3_tokenizing = tokenize(step2_cleaning);
  const step4_normalization = normalizeWords(step3_tokenizing);
  const step5_stopword = removeStopwords(step4_normalization);
  const step6_stemming = step5_stopword.map(stem).filter(t => t.length >= 2);

  return {
    tokens: step6_stemming,
    steps: {
      original,
      afterCaseFolding: step1_caseFolding,
      afterCleaning: step2_cleaning,
      afterTokenize: step3_tokenizing,
      afterNormalize: step4_normalization,
      afterStopword: step5_stopword,
      afterStem: step6_stemming
    }
  };
}

export default {
  caseFolding,
  cleanText,
  tokenize,
  normalizeWords,
  removeStopwords,
  stem,
  preprocess,
  NORMALIZATION_MAP,
  STOPWORDS
};
