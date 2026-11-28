import type {
  CurrentActive,
  IngredientRecord,
  SensitivityLevel,
  SkinConcern,
  SkinType,
  SpecialCondition,
} from '../types/skincare';

export const SKIN_CONCERN_OPTIONS: SkinConcern[] = [
  'Jerawat ringan',
  'Komedo di zona T',
  'Kemerahan / iritasi',
  'Bekas jerawat / flek',
  'Kulit kusam',
  'Jerawat besar & nyeri',
];

export const SENSITIVITY_OPTIONS: SensitivityLevel[] = [
  'Ya, sensitif',
  'Tidak',
  'Kurang yakin',
];

export const SPECIAL_CONDITION_OPTIONS: SpecialCondition[] = [
  'Tidak',
  'Sedang Hamil',
  'Menyusui',
];

export const CURRENT_ACTIVE_OPTIONS: CurrentActive[] = [
  'Retinol / Retinoid',
  'AHA / BHA (Exfoliating)',
  'Vitamin C',
  'Benzoyl Peroxide',
  'Niacinamide',
  'Belum pakai bahan aktif',
];

export const SKIN_TYPE_DESCRIPTIONS: Record<SkinType, string> = {
  Kombinasi:
    'Zona T (dahi, hidung, dagu) cenderung berminyak, sedangkan pipi cenderung normal sampai kering.',
  Berminyak:
    'Produksi sebum aktif di hampir seluruh area wajah sehingga tampak cepat mengilap dan pori lebih mudah tersumbat.',
  Kering:
    'Permukaan kulit cenderung kekurangan kelembapan alami, mudah terasa tertarik setelah cuci muka, dan tampak sedikit kusam.',
  Sensitif:
    'Skin barrier mudah bereaksi terhadap produk baru, gesekan, atau cuaca, sehingga sering muncul rasa perih ringan atau kemerahan.',
};

/**
 * Knowledge Base Bahan Aktif (Struktur siap migrasi ke ChromaDB + FastAPI RAG)
 */
export const INGREDIENTS_KB: Record<string, IngredientRecord> = {
  salicylic_acid: {
    id: 'salicylic_acid',
    name: 'Salicylic Acid (BHA)',
    shortName: 'BHA (Salicylic Acid)',
    category: 'Eksfoliasi Larut Minyak (BHA)',
    pregnancySafe: false,
    summary:
      'Membersihkan sumbatan minyak di dalam pori, cocok untuk jerawat ringan dan komedo di zona T.',
    beginnerExplanation:
      'Salicylic acid adalah asam beta-hidroksi (BHA) yang larut dalam minyak (oil-soluble). Berbeda dari pembersih permukaan biasa, BHA mampu masuk ke dalam pori-pori yang berminyak untuk meluruhkan sumbatan sebum penyebab komedo serta membantu meredakan peradangan jerawat ringan.',
    frequencyLabel: 'Malam · 2–3× seminggu · 0,5%–2%',
    timeOfDay: 'malam',
    safeConcentration: '0,5% – 2% (pemula mulai dari 0,5%–1% atau formula lembut)',
    applicationArea: 'Fokus di zona T (dahi, hidung, dagu) atau area berjerawat/berkomedo',
    applicationNotes:
      'Gunakan di malam hari pada kulit kering setelah mencuci muka, beri jeda 1–2 hari antar pemakaian, dan wajib memakai sunscreen SPF 30+ keesokan paginya.',
    normalReaction:
      'Sedikit rasa geli ringan selama beberapa detik saat awal pemakaian atau kulit terasa sedikit lebih kering di area oles.',
    irritationSigns:
      'Kulit terasa perih menyengat terus-menerus, mengelupas berlebihan, atau muncul kemerahan melebar. Hentikan sementara dan fokus ke pelembap.',
    avoidCombiningWith: [
      'Retinol / Retinoid di malam yang sama',
      'AHA konsentrasi tinggi (Glycolic / Lactic Acid) bersamaan',
      'Benzoyl Peroxide pada layer yang sama',
      'Physical scrub berbutir kasar',
    ],
    brandNeutralTip:
      'Cari toner atau serum berlabel "Salicylic Acid 0.5%–2%" atau "BHA" tanpa alkohol denat tinggi dan bebas pewangi kuat agar kulit tetap nyaman.',
  },

  niacinamide: {
    id: 'niacinamide',
    name: 'Niacinamide',
    shortName: 'Niacinamide',
    category: 'Vitamin B3 · Penyeimbang & Penguat Barrier',
    pregnancySafe: true,
    summary:
      'Mengontrol minyak berlebih, menenangkan kemerahan ringan, dan membantu memperkuat skin barrier.',
    beginnerExplanation:
      'Niacinamide adalah bentuk aktif Vitamin B3 yang serbaguna dan ramah pemula. Bahan ini membantu menyeimbangkan produksi minyak di area T-zone tanpa membuat area pipi kering, menyamarkan tampilan pori, sekaligus membantu memudarkan bekas jerawat secara bertahap.',
    frequencyLabel: 'Pagi & malam · setiap hari · 2%–5%',
    timeOfDay: 'pagi_malam',
    safeConcentration: '2% – 5% (kadar paling ideal dan minim risiko iritasi untuk pemula)',
    applicationArea: 'Seluruh wajah secara merata sebelum pelembap',
    applicationNotes:
      'Dapat dipakai rutin pagi dan malam hari. Hindari langsung memilih konsentrasi tinggi (10%+) bila kulit belum terbiasa karena justru bisa memicu rasa hangat atau beruntusan.',
    normalReaction:
      'Nyaman, cepat meresap, tanpa sensasi perih; hasil pengendalian minyak biasanya terasa dalam 2–4 minggu pemakaian rutin.',
    irritationSigns:
      'Rasa panas/flushing di pipi atau muncul beruntusan kecil akibat kadar terlalu tinggi (biasanya di atas 10%). Turunkan ke kadar 2%–5%.',
    avoidCombiningWith: [
      'Vitamin C asam murni (L-Ascorbic Acid pH rendah) langsung ditumpuk jika kulit sensitif',
      'Layering terlalu banyak produk Niacinamide sekaligus (misal toner + serum + krim semuanya tinggi Niacinamide)',
    ],
    brandNeutralTip:
      'Pilih serum atau pelembap dengan kadar "Niacinamide 4%–5%" yang dipadukan bahan penenang seperti Zinc atau Panthenol.',
  },

  azelaic_acid: {
    id: 'azelaic_acid',
    name: 'Azelaic Acid',
    shortName: 'Azelaic Acid',
    category: 'Asam Lembut Anti-Bakteri & Pencerah',
    pregnancySafe: true,
    summary:
      'Membantu meredakan jerawat ringan, menenangkan kemerahan, sekaligus memudarkan bekas jerawat.',
    beginnerExplanation:
      'Azelaic acid adalah bahan aktif lembut yang bekerja ganda: membantu menghambat bakteri penyebab jerawat, menenangkan kemerahan pada kulit, dan perlahan meratakan warna kulit dari noda bekas jerawat (PIE/PIH). Bahan ini juga dikenal aman untuk ibu hamil dan menyusui.',
    frequencyLabel: 'Malam · 3–4× seminggu · 5%–10%',
    timeOfDay: 'malam',
    safeConcentration: '5% – 10% untuk produk bebas (OTC); mulai 2–3× seminggu terlebih dahulu',
    applicationArea: 'Area berjerawat, kemerahan, atau bekas jerawat secara tipis',
    applicationNotes:
      'Aplikasikan tipis setelah kulit benar-benar kering agar tidak terasa gatal ringan, lalu kunci dengan pelembap yang menenangkan.',
    normalReaction:
      'Sedikit rasa cekit-cekit atau gatal ringan selama 5–10 menit di minggu pertama pemakaian adalah hal wajar dan akan berkurang seiring adaptasi.',
    irritationSigns:
      'Kemerahan hebat, gatal tak kunjung reda, atau kulit terasa terbakar. Kurangi frekuensi atau gunakan di atas pelembap (metode sandwich).',
    avoidCombiningWith: [
      'Eksfoliator kuat (AHA/BHA dosis tinggi) pada layer yang sama untuk pemula',
      'Retinol di malam yang sama jika kulit masih tahap adaptasi',
    ],
    brandNeutralTip:
      'Cari gel atau krim ringan berlabel "Azelaic Acid 10%" atau turunan lembut "Potassium Azeloyl Diglycinate (PAD)" untuk tekstur yang lebih nyaman.',
  },

  centella_asiatica: {
    id: 'centella_asiatica',
    name: 'Centella Asiatica (Cica)',
    shortName: 'Centella Asiatica',
    category: 'Penenang & Peredam Kemerahan',
    pregnancySafe: true,
    summary:
      'Menenangkan kulit yang mudah merah, iritasi, atau sedang meradang serta mendukung pemulihan barrier.',
    beginnerExplanation:
      'Centella Asiatica (sering disebut Cica, mengandung Madecassoside dan Asiaticoside) adalah ekstrak penenang kulit yang sangat lembut. Bahan ini membantu meredakan rasa panas, kemerahan, dan menjaga kulit tetap tenang saat menghadapi jerawat atau cuaca kering.',
    frequencyLabel: 'Pagi & malam · setiap hari',
    timeOfDay: 'pagi_malam',
    safeConcentration: 'Ekstrak Centella / Madecassoside 0,1%–1% (aman dipakai rutin)',
    applicationArea: 'Seluruh wajah, terutama area pipi atau bagian yang kemerahan',
    applicationNotes:
      'Sangat fleksibel digunakan setiap pagi dan malam dalam bentuk toner, ampoule, maupun gel pelembap. Aman untuk ibu hamil, menyusui, dan kulit sangat sensitif.',
    normalReaction:
      'Memberikan sensasi sejuk, lembap, dan mengurangi rasa tertarik segera setelah diaplikasikan.',
    irritationSigns:
      'Reaksi iritasi sangat jarang terjadi; hentikan hanya jika muncul ruam alergi terhadap ekstrak tanaman tertentu.',
    avoidCombiningWith: [
      'Tidak memiliki bentrok bahan aktif utama—aman dipasangkan dengan hampir semua rutinitas skincare',
    ],
    brandNeutralTip:
      'Cari label "Centella Asiatica Extract", "Madecassoside", atau "Asiaticoside" pada daftar bahan, dan utamakan formula bebas essential oil jika kulit sangat sensitif.',
  },

  hyaluronic_acid: {
    id: 'hyaluronic_acid',
    name: 'Hyaluronic Acid',
    shortName: 'Hyaluronic Acid',
    category: 'Humektan Pengikat Air',
    pregnancySafe: true,
    summary:
      'Menarik dan mengikat kelembapan agar kulit terasa kenyal, halus, dan tidak mudah dehidrasi.',
    beginnerExplanation:
      'Hyaluronic Acid adalah molekul pengikat air alami di kulit. Ia membantu mengisi kembali kadar air di lapisan atas kulit sehingga tekstur terasa lebih lembut, tampilan kulit kusam berkurang, dan skin barrier tetap seimbang tanpa terasa berat atau berminyak.',
    frequencyLabel: 'Pagi & malam · setiap hari · 0,5%–2%',
    timeOfDay: 'pagi_malam',
    safeConcentration: '0,5% – 2% (multi-molecular weight lebih nyaman)',
    applicationArea: 'Seluruh wajah saat kulit masih sedikit lembap setelah cuci muka',
    applicationNotes:
      'Aplikasikan di kulit yang sedikit lembap (bukan kering kerontang), lalu langsung lanjutkan dengan pelembap agar air terkunci di dalam kulit.',
    normalReaction:
      'Kulit langsung terasa lebih lembut, kenyal, dan segar tanpa rasa lengket berlebihan.',
    irritationSigns:
      'Kulit justru terasa makin tertarik bila dipakai di ruangan ber-AC kering tanpa ditutup pelembap. Pastikan selalu layering dengan moisturizer.',
    avoidCombiningWith: [
      'Tidak memiliki bentrok bahan aktif—aman digabungkan dengan bahan aktif lainnya',
    ],
    brandNeutralTip:
      'Cari serum hydrating berlabel "Hyaluronic Acid" atau "Sodium Hyaluronate" dengan tekstur ringan yang mudah meresap.',
  },

  ceramide: {
    id: 'ceramide',
    name: 'Ceramide Complex',
    shortName: 'Ceramide',
    category: 'Lipid Penguat Skin Barrier',
    pregnancySafe: true,
    summary:
      'Mengisi celah pelindung alami kulit untuk mencegah kehilangan air dan mengurangi kulit kering atau perih.',
    beginnerExplanation:
      'Ceramide adalah lemak alami penyusun lapisan pelindung terluar kulit (skin barrier). Saat kulit kering atau sensitif, kadar ceramide menurun. Menambahkan pelembap berbahan ceramide membantu mengunci kelembapan dan melindungi kulit dari iritan luar.',
    frequencyLabel: 'Pagi & malam · setiap hari',
    timeOfDay: 'pagi_malam',
    safeConcentration: 'Ceramide NP / AP / EOP dalam formula pelembap seimbang',
    applicationArea: 'Seluruh wajah sebagai langkah pelembap pagi dan malam',
    applicationNotes:
      'Gunakan rutin setelah serum untuk mengunci hidrasi. Sangat penting terutama saat kamu juga memakai bahan aktif eksfoliasi atau perawatan jerawat.',
    normalReaction:
      'Kulit terasa lebih tenang, lembut, dan tidak mudah mengelupas atau perih saat terkena air.',
    irritationSigns:
      'Hampir tidak pernah memicu iritasi; jika kulit sangat berminyak, pilih tekstur gel-cream agar tidak terasa terlalu berat.',
    avoidCombiningWith: [
      'Tidak memiliki bentrok bahan aktif—justru membantu meminimalkan iritasi dari bahan aktif lain',
    ],
    brandNeutralTip:
      'Cari pelembap dengan kata kunci "Ceramide NP", "Cholesterol", dan "Fatty Acids" tanpa pewangi buatan.',
  },

  panthenol: {
    id: 'panthenol',
    name: 'Panthenol (Vitamin B5)',
    shortName: 'Panthenol (B5)',
    category: 'Hidrasi & Pemulihan Kulit',
    pregnancySafe: true,
    summary:
      'Melembapkan secara lembut sekaligus mempercepat pemulihan kulit yang kemerahan atau sensitif.',
    beginnerExplanation:
      'Panthenol (Pro-Vitamin B5) bekerja sebagai penarik kelembapan sekaligus penenang kulit. Bahan ini sangat ideal untuk kulit sensitif, kulit kering, maupun ibu hamil/menyusui yang membutuhkan perawatan aman namun efektif menjaga kenyamanan kulit.',
    frequencyLabel: 'Pagi & malam · setiap hari · 1%–5%',
    timeOfDay: 'pagi_malam',
    safeConcentration: '1% – 5% pada serum atau krim pelembap',
    applicationArea: 'Seluruh wajah atau area yang terasa kering/iritasi',
    applicationNotes:
      'Dapat digunakan setiap hari, pagi dan malam, dan aman ditumpuk bersama hampir semua bahan aktif lain.',
    normalReaction:
      'Rasa lembap yang menenangkan dan kulit terasa lebih empuk tanpa sensasi perih.',
    irritationSigns:
      'Sangat jarang menimbulkan iritasi; bila terasa agak lengket, cukup gunakan 2–3 tetes tipis.',
    avoidCombiningWith: [
      'Tidak memiliki bentrok bahan aktif utama—aman untuk kombinasi harian',
    ],
    brandNeutralTip:
      'Pilih serum atau gel pelembap dengan tulisan "Panthenol" atau "D-Panthenol 5%" yang bebas alkohol dan parfum.',
  },

  vitamin_c_gentle: {
    id: 'vitamin_c_gentle',
    name: 'Vitamin C Lembut (Turunan)',
    shortName: 'Vitamin C (Pagi)',
    category: 'Antioksidan & Pencerah Kusam',
    pregnancySafe: true,
    summary:
      'Membantu mencerahkan kulit kusam, meratakan warna kulit, dan melindungi dari radikal bebas di pagi hari.',
    beginnerExplanation:
      'Turunan Vitamin C lembut (seperti Sodium Ascorbyl Phosphate atau 3-O-Ethyl Ascorbic Acid) memberi manfaat mencerahkan dan membantu memudarkan noda bekas jerawat tanpa rasa perih sekuat Vitamin C asam murni. Sangat ideal dipakai di pagi hari sebelum sunscreen.',
    frequencyLabel: 'Pagi · setiap hari · 5%–10%',
    timeOfDay: 'pagi',
    safeConcentration: '5% – 10% (turunan stabil lebih bersahabat untuk pemula)',
    applicationArea: 'Seluruh wajah di pagi hari sebelum pelembap dan sunscreen',
    applicationNotes:
      'Gunakan di pagi hari karena bekerja sinergis dengan sunscreen untuk melindungi kulit dari kusam akibat paparan sinar UV. Simpan di tempat sejuk agar tidak cepat teroksidasi.',
    normalReaction:
      'Kulit tampak lebih segar dan cerah bertahap setelah 4–6 minggu pemakaian teratur.',
    irritationSigns:
      'Rasa perih tajam atau kemerahan berkepanjangan—biasanya terjadi jika memilih bentuk L-Ascorbic Acid dosis tinggi (15%–20%). Beralihlah ke kadar lebih rendah.',
    avoidCombiningWith: [
      'Benzoyl Peroxide pada waktu yang sama (dapat mengoksidasi Vitamin C dan memicu iritasi)',
      'AHA / BHA atau Retinol pada layer yang sama jika kulit mudah sensitif',
    ],
    brandNeutralTip:
      'Cari kemasan botol gelap atau pump kedap udara dengan bahan "Ethyl Ascorbic Acid" atau "Sodium Ascorbyl Phosphate".',
  },

  pha: {
    id: 'pha',
    name: 'PHA (Gluconolactone)',
    shortName: 'PHA Lembut',
    category: 'Eksfoliasi Sangat Lembut & Hidrasi',
    pregnancySafe: true,
    summary:
      'Mengangkat sel kulit mati secara lembut di permukaan tanpa mengikis kelembapan alami kulit.',
    beginnerExplanation:
      'PHA (Polyhydroxy Acid) memiliki ukuran molekul lebih besar dibandingkan AHA/BHA sehingga bekerja perlahan di permukaan kulit saja. Cocok untuk kulit kering, kusam, atau sensitif yang ingin tekstur lebih halus tanpa risiko perih.',
    frequencyLabel: 'Malam · 2× seminggu · 3%–5%',
    timeOfDay: 'malam',
    safeConcentration: '3% – 5% Gluconolactone atau Lactobionic Acid',
    applicationArea: 'Seluruh wajah secara tipis di malam hari',
    applicationNotes:
      'Cukup gunakan 2 kali seminggu pada malam hari setelah cuci muka, lalu lanjutkan dengan pelembap berbahan ceramide. Tetap pakai sunscreen di pagi hari.',
    normalReaction:
      'Permukaan kulit terasa lebih halus dan lembap tanpa sensasi cekit-cekit.',
    irritationSigns:
      'Kemerahan atau rasa perih bila dipakai terlalu sering. Kurangi menjadi 1× seminggu.',
    avoidCombiningWith: [
      'Retinol / Retinoid pada malam yang sama untuk kulit sensitif',
      'AHA / BHA dosis tinggi bersamaan (risiko over-exfoliation)',
    ],
    brandNeutralTip:
      'Cari toner eksfoliasi ringan berlabel "PHA" atau "Gluconolactone" yang juga mengandung bahan humektan seperti Glycerin.',
  },
};

export const GENERAL_CONFLICT_GUIDES = [
  {
    id: 'gen_retinol_bha',
    title: 'Retinol + AHA / BHA di malam yang sama',
    existingActive: 'Panduan Umum',
    conflictingWith: 'Retinol & Eksfoliator (AHA/BHA)',
    explanation:
      'Menggabungkan Retinol dengan AHA atau BHA (seperti Salicylic Acid) di waktu yang sama dapat membuat kulit cepat kering, perih, dan merusak skin barrier.',
    actionTip:
      'Jika kelak memakai keduanya, selalu pisahkan di malam yang berbeda (misal BHA di Senin & Kamis, Retinol di Selasa & Jumat).',
    severity: 'medium' as const,
  },
  {
    id: 'gen_bp_retinol',
    title: 'Benzoyl Peroxide + Retinol / Vitamin C bersamaan',
    existingActive: 'Panduan Umum',
    conflictingWith: 'Benzoyl Peroxide & Retinol / Vitamin C',
    explanation:
      'Benzoyl Peroxide dapat melemahkan efektivitas Vitamin C dan Retinol tertentu sekaligus meningkatkan risiko iritasi berlebih.',
    actionTip:
      'Gunakan di waktu terpisah (misalnya Vitamin C di pagi hari dan perawatan jerawat di malam hari) serta kenalkan 1 bahan aktif baru per 1–2 minggu.',
    severity: 'medium' as const,
  },
];
