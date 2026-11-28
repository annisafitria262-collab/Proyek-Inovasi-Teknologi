import {
  GENERAL_CONFLICT_GUIDES,
  INGREDIENTS_KB,
  SKIN_TYPE_DESCRIPTIONS,
} from '../data/knowledgeBase';
import { getDemoProfileById } from '../data/demoProfiles';
import type {
  ConflictAlert,
  PhotoCaptureState,
  QuestionnaireData,
  RecommendedIngredient,
  RoutineSchedule,
  SkinAnalysisResult,
  SkinConcern,
  SkinType,
} from '../types/skincare';

interface AnalyzeSkinInput {
  questionnaire: QuestionnaireData;
  photo: PhotoCaptureState;
  clarificationAnswer: 'ya' | 'tidak' | null;
}

/**
 * Rule-based Skin Analysis & Recommendation Engine.
 * Dirancang terpisah dari komponen UI agar mudah diganti pemanggilan
 * backend FastAPI + ChromaDB + Gemini API di masa depan.
 */
export function runSkinAnalysis({
  questionnaire,
  photo,
  clarificationAnswer,
}: AnalyzeSkinInput): SkinAnalysisResult {
  const { concerns, sensitivity, specialCondition, currentActives } = questionnaire;
  const demoProfile = getDemoProfileById(photo.demoProfileId);

  const hasRedness = concerns.includes('Kemerahan / iritasi');
  const hasTZoneBlackheads = concerns.includes('Komedo di zona T');
  const hasMildAcne = concerns.includes('Jerawat ringan');
  const hasSevereAcne = concerns.includes('Jerawat besar & nyeri');
  const hasDarkSpots = concerns.includes('Bekas jerawat / flek');
  const hasDullness = concerns.includes('Kulit kusam');

  const isSensitive = sensitivity === 'Ya, sensitif';
  const pregnancyFilterActive =
    specialCondition === 'Sedang Hamil' || specialCondition === 'Menyusui';

  // 1. Tentukan jenis kulit secara dinamis (Kombinasi, Berminyak, Kering, Sensitif)
  let skinType: SkinType = 'Kombinasi';

  if (demoProfile) {
    skinType = demoProfile.skinTypeHint;
    // Override halus jika jawaban kuesioner sangat kuat mengarah ke Sensitif atau Kering
    if (isSensitive && hasRedness && !hasTZoneBlackheads) {
      skinType = 'Sensitif';
    } else if (
      demoProfile.id === 'kombinasi' &&
      !hasTZoneBlackheads &&
      !hasMildAcne &&
      !hasSevereAcne &&
      hasDullness &&
      !isSensitive
    ) {
      skinType = 'Kering';
    }
  } else {
    // Jika pakai kamera / unggah foto asli, inferensi dinamis dari kombinasi kuesioner
    if (isSensitive && hasRedness && !hasTZoneBlackheads) {
      skinType = 'Sensitif';
    } else if (
      hasTZoneBlackheads &&
      (hasMildAcne || hasSevereAcne) &&
      !hasRedness &&
      sensitivity === 'Tidak'
    ) {
      skinType = 'Berminyak';
    } else if (
      !hasTZoneBlackheads &&
      !hasMildAcne &&
      !hasSevereAcne &&
      (hasDullness || hasDarkSpots) &&
      !isSensitive
    ) {
      skinType = 'Kering';
    } else if (isSensitive && !hasTZoneBlackheads && !hasMildAcne) {
      skinType = 'Sensitif';
    } else {
      skinType = 'Kombinasi';
    }
  }

  // Sesuaikan bila pengguna menjawab klarifikasi "Model Ragu"
  if (clarificationAnswer === 'ya') {
    if (skinType === 'Kering') {
      skinType = 'Kombinasi';
    } else if (skinType === 'Sensitif' && hasTZoneBlackheads) {
      skinType = 'Kombinasi';
    }
  } else if (clarificationAnswer === 'tidak') {
    if (skinType === 'Berminyak') {
      skinType = 'Kombinasi';
    } else if (skinType === 'Kombinasi' && !hasTZoneBlackheads) {
      skinType = isSensitive ? 'Sensitif' : 'Kering';
    }
  }

  const confidenceLabel =
    clarificationAnswer !== null
      ? 'Keyakinan tinggi (terkonfirmasi)'
      : 'Keyakinan tinggi';

  const sourceNote =
    clarificationAnswer !== null
      ? 'Dari foto wajah + jawaban kuesioner + konfirmasi ulang'
      : 'Dari foto wajah + jawaban kuesioner';

  // 2. Susun kandidat bahan aktif (3–4 bahan) berdasarkan jenis kulit & keluhan
  const selectedIds: { id: string; priority: 'Utama' | 'Pendukung'; customNote: string }[] = [];
  const addUnique = (id: string, priority: 'Utama' | 'Pendukung', customNote: string) => {
    if (!selectedIds.some((item) => item.id === id) && INGREDIENTS_KB[id]) {
      selectedIds.push({ id, priority, customNote });
    }
  };

  let replacedBhaForPregnancy = false;

  if (skinType === 'Kombinasi') {
    if (hasMildAcne || hasTZoneBlackheads || hasSevereAcne) {
      if (pregnancyFilterActive) {
        replacedBhaForPregnancy = true;
        addUnique(
          'azelaic_acid',
          'Utama',
          'Pengganti BHA yang aman untuk ibu hamil/menyusui; membantu jerawat & komedo secara lembut.'
        );
      } else if (isSensitive) {
        addUnique(
          'azelaic_acid',
          'Utama',
          'Pilihan lebih lembut daripada BHA dosis tinggi untuk kulit kombinasi yang sensitif.'
        );
      } else {
        addUnique(
          'salicylic_acid',
          'Utama',
          'Fokus membersihkan sumbatan minyak & komedo di area zona T.'
        );
      }
    }

    addUnique(
      'niacinamide',
      'Utama',
      'Menyeimbangkan sebum di zona T tanpa membuat area pipi terasa kering.'
    );

    if (hasRedness || isSensitive || pregnancyFilterActive) {
      addUnique(
        'centella_asiatica',
        'Pendukung',
        'Menenangkan area pipi yang mudah merah dan menjaga kenyamanan skin barrier.'
      );
    }

    if (hasDarkSpots || hasMildAcne) {
      addUnique(
        'azelaic_acid',
        selectedIds.length < 2 ? 'Utama' : 'Pendukung',
        'Membantu meredakan jerawat sekaligus memudarkan noda bekas jerawat.'
      );
    }

    if (hasDullness && !isSensitive) {
      addUnique(
        'vitamin_c_gentle',
        'Pendukung',
        'Membantu mencerahkan kulit kusam di pagi hari sebelum sunscreen.'
      );
    }

    if (selectedIds.length < 3) {
      addUnique(
        'hyaluronic_acid',
        'Pendukung',
        'Menjaga hidrasi ringan di area pipi tanpa memicu minyak berlebih.'
      );
    }
  } else if (skinType === 'Berminyak') {
    if (pregnancyFilterActive) {
      replacedBhaForPregnancy = true;
      addUnique(
        'azelaic_acid',
        'Utama',
        'Alternatif aman ibu hamil/menyusui pengganti BHA untuk membantu kontrol jerawat & komedo.'
      );
    } else {
      addUnique(
        'salicylic_acid',
        'Utama',
        'Masuk ke pori-pori untuk meluruhkan minyak berlebih dan komedo membandel.'
      );
    }

    addUnique(
      'niacinamide',
      'Utama',
      'Membantu mengatur produksi sebum harian dan menyamarkan tampilan pori.'
    );

    if (hasDarkSpots || hasMildAcne) {
      addUnique(
        'azelaic_acid',
        'Pendukung',
        'Mengurangi kemerahan jerawat serta membantu memudarkan bekasnya.'
      );
    }

    if (hasRedness || pregnancyFilterActive) {
      addUnique(
        'centella_asiatica',
        'Pendukung',
        'Menenangkan kulit berminyak yang sedang meradang agar tidak makin iritasi.'
      );
    }

    if (selectedIds.length < 3) {
      addUnique(
        'hyaluronic_acid',
        'Pendukung',
        'Memberi hidrasi berbasis air yang sangat ringan agar kulit tidak dehidrasi.'
      );
    }
  } else if (skinType === 'Kering') {
    addUnique(
      'hyaluronic_acid',
      'Utama',
      'Mengikat kelembapan di lapisan kulit agar rasa tertarik cepat berkurang.'
    );
    addUnique(
      'ceramide',
      'Utama',
      'Memperkuat skin barrier untuk mencegah hilangnya kelembapan sepanjang hari.'
    );

    if (hasDullness || hasDarkSpots) {
      addUnique(
        'vitamin_c_gentle',
        'Pendukung',
        'Mencerahkan kulit kusam dan membantu meratakan warna kulit di pagi hari.'
      );
    }

    if (hasTZoneBlackheads || hasDullness) {
      addUnique(
        'pha',
        'Pendukung',
        'Eksfoliasi ekstra lembut tanpa membuat kulit kering terasa perih.'
      );
    }

    if (hasRedness || selectedIds.length < 3) {
      addUnique(
        'panthenol',
        'Pendukung',
        'Melembapkan sekaligus menenangkan kulit kering yang mudah mengelupas.'
      );
    }
  } else {
    // Sensitif
    addUnique(
      'centella_asiatica',
      'Utama',
      'Fokus meredakan kemerahan, rasa panas, dan menjaga kulit tetap tenang.'
    );
    addUnique(
      'ceramide',
      'Utama',
      'Memperbaiki skin barrier yang rapuh agar tidak mudah bereaksi terhadap lingkungan.'
    );
    addUnique(
      'panthenol',
      'Pendukung',
      'Menambah kelembapan lembut dan mendukung pemulihan kulit sensitif.'
    );

    if (hasMildAcne || hasDarkSpots || hasTZoneBlackheads) {
      if (pregnancyFilterActive) {
        replacedBhaForPregnancy = true;
      }
      addUnique(
        'azelaic_acid',
        'Pendukung',
        'Membantu jerawat dan bekasnya dengan tingkat iritasi jauh lebih rendah daripada BHA kuat.'
      );
    } else {
      addUnique(
        'hyaluronic_acid',
        'Pendukung',
        'Menghidrasi tanpa rasa berat dan minim risiko alergi.'
      );
    }
  }

  // Filter final keamanan ibu hamil/menyusui (jaminan tidak ada bahan non-pregnancy-safe)
  const safeSelected = selectedIds
    .filter((item) => {
      const record = INGREDIENTS_KB[item.id];
      if (pregnancyFilterActive && !record.pregnancySafe) {
        replacedBhaForPregnancy = true;
        return false;
      }
      return true;
    })
    .slice(0, 4);

  // Pastikan minimal 3 bahan aktif direkomendasikan
  const fallbackPool = ['niacinamide', 'centella_asiatica', 'hyaluronic_acid', 'panthenol'];
  for (const fallbackId of fallbackPool) {
    if (safeSelected.length >= 3) break;
    if (!safeSelected.some((s) => s.id === fallbackId)) {
      safeSelected.push({
        id: fallbackId,
        priority: 'Pendukung',
        customNote: INGREDIENTS_KB[fallbackId].summary,
      });
    }
  }

  const recommendations: RecommendedIngredient[] = safeSelected.map((item) => ({
    ingredient: INGREDIENTS_KB[item.id],
    priority: item.priority,
    customNote: item.customNote,
  }));

  const replacedIngredientsNote = pregnancyFilterActive
    ? replacedBhaForPregnancy
      ? 'Salicylic Acid (BHA) dan kelompok Retinoid telah disaring otomatis serta diganti dengan bahan yang lebih aman seperti Azelaic Acid, Centella Asiatica, atau Hyaluronic Acid.'
      : 'Seluruh bahan aktif yang ditampilkan telah disaring agar bebas Retinoid dan Salicylic Acid (BHA) konsentrasi tinggi.'
    : null;

  // 3. Susun Jadwal Pemakaian Pagi & Malam otomatis dari rekomendasi
  const schedule = buildRoutineSchedule(recommendations, skinType);

  // 4. Cek Bentrok Bahan Aktif dengan produk yang sedang dipakai pengguna
  const { alerts: conflictAlerts, hasDirectConflict } = detectIngredientConflicts(
    currentActives,
    recommendations,
    pregnancyFilterActive
  );

  const detectedConcerns: SkinConcern[] =
    concerns.length > 0
      ? concerns
      : demoProfile?.recommendedConcerns ?? ['Jerawat ringan', 'Komedo di zona T'];

  return {
    skinType,
    confidenceLabel,
    skinTypeExplanation: SKIN_TYPE_DESCRIPTIONS[skinType],
    sourceNote,
    detectedConcerns,
    requiresDoctorReferral: hasSevereAcne,
    pregnancyFilterActive,
    specialConditionLabel: specialCondition ?? 'Tidak',
    replacedIngredientsNote,
    recommendations,
    schedule,
    conflictAlerts,
    hasDirectConflict,
  };
}

function buildRoutineSchedule(
  recommendations: RecommendedIngredient[],
  skinType: SkinType
): RoutineSchedule {
  const morning: RoutineSchedule['morning'] = [];
  const evening: RoutineSchedule['evening'] = [];

  for (const rec of recommendations) {
    const { id, shortName, timeOfDay } = rec.ingredient;

    if (id === 'salicylic_acid') {
      evening.push({
        label: 'BHA (Salicylic Acid)',
        detail: '2–3×/minggu, fokus zona T',
        isActive: true,
      });
    } else if (id === 'azelaic_acid') {
      evening.push({
        label: 'Azelaic Acid',
        detail: '3–4×/minggu, oles tipis',
        isActive: true,
      });
    } else if (id === 'pha') {
      evening.push({
        label: 'PHA Lembut',
        detail: '2×/minggu, malam hari',
        isActive: true,
      });
    } else if (id === 'vitamin_c_gentle') {
      morning.push({
        label: 'Vitamin C Lembut',
        detail: 'Setiap pagi sebelum sunscreen',
        isActive: true,
      });
    } else if (id === 'ceramide') {
      morning.push({
        label: 'Pelembap Ceramide',
        detail: 'Mengunci kelembapan pagi',
        isActive: true,
      });
      evening.push({
        label: 'Pelembap Ceramide',
        detail: 'Memulihkan barrier malam hari',
        isActive: true,
      });
    } else if (timeOfDay === 'pagi_malam') {
      morning.push({
        label: shortName,
        detail: 'Setiap pagi',
        isActive: true,
      });
      evening.push({
        label: shortName,
        detail: 'Setiap malam',
        isActive: true,
      });
    }
  }

  // Pastikan selalu ada Pelembap + Sunscreen di pagi dan Pelembap di malam
  const hasCeramideMoisturizer = recommendations.some((r) => r.ingredient.id === 'ceramide');
  const moisturizerLabel =
    skinType === 'Berminyak' || skinType === 'Kombinasi'
      ? 'Pelembap gel ringan'
      : 'Pelembap lembut tanpa parfum';

  if (!hasCeramideMoisturizer) {
    morning.push({ label: moisturizerLabel, detail: 'Kunci hidrasi' });
    evening.push({ label: moisturizerLabel, detail: 'Langkah terakhir malam' });
  }

  morning.push({
    label: 'Sunscreen SPF 30+ PA+++',
    detail: 'Wajib setiap pagi & ulangi bila di luar ruangan',
  });

  return { morning, evening };
}

function detectIngredientConflicts(
  currentActives: QuestionnaireData['currentActives'],
  recommendations: RecommendedIngredient[],
  pregnancyFilterActive: boolean
): { alerts: ConflictAlert[]; hasDirectConflict: boolean } {
  const alerts: ConflictAlert[] = [];
  const recIds = new Set(recommendations.map((r) => r.ingredient.id));
  const noCurrentActives =
    currentActives.length === 0 || currentActives.includes('Belum pakai bahan aktif');

  if (pregnancyFilterActive && currentActives.includes('Retinol / Retinoid')) {
    alerts.push({
      id: 'preg_retinol',
      title: 'Hentikan sementara produk Retinol / Retinoid saat hamil atau menyusui',
      existingActive: 'Retinol / Retinoid',
      conflictingWith: 'Keamanan Ibu Hamil & Menyusui',
      explanation:
        'Kamu menandai sedang memakai Retinol / Retinoid. Kelompok turunan Vitamin A ini umumnya disarankan dihentikan selama kehamilan dan dikonsultasikan ke dokter saat menyusui.',
      actionTip:
        'Simpan dulu produk Retinol-mu dan beralih ke bahan alternatif aman seperti Azelaic Acid, Niacinamide, atau Centella Asiatica.',
      severity: 'high',
    });
  }

  if (noCurrentActives) {
    if (alerts.length > 0) {
      return { alerts, hasDirectConflict: true };
    }
    return {
      alerts: GENERAL_CONFLICT_GUIDES,
      hasDirectConflict: false,
    };
  }

  // Retinol + BHA / Azelaic / PHA
  if (currentActives.includes('Retinol / Retinoid')) {
    if (recIds.has('salicylic_acid')) {
      alerts.push({
        id: 'conflict_retinol_bha',
        title: 'Bentrok dengan produkmu (Retinol / Retinoid)',
        existingActive: 'Retinol / Retinoid',
        conflictingWith: 'Salicylic Acid (BHA)',
        explanation:
          'TIDAK disarankan menggabungkan Retinol / Retinoid dengan Salicylic Acid (BHA) di malam yang sama karena berisiko tinggi memicu iritasi, kering mengelupas, dan merusak skin barrier.',
        actionTip:
          'Beri jeda di malam berbeda (contoh: BHA Senin & Kamis, Retinol Selasa & Jumat) atau hentikan sementara salah satunya selama 2 minggu adaptasi.',
        severity: 'high',
      });
    } else if (recIds.has('azelaic_acid') || recIds.has('pha')) {
      const targetName = recIds.has('azelaic_acid') ? 'Azelaic Acid' : 'PHA (Gluconolactone)';
      alerts.push({
        id: 'conflict_retinol_acid',
        title: `Perhatikan jadwal Retinol dengan ${targetName}`,
        existingActive: 'Retinol / Retinoid',
        conflictingWith: targetName,
        explanation: `Menggabungkan Retinol langsung dengan ${targetName} di malam yang sama dapat terasa terlalu kuat bagi kulit pemula dan memicu kemerahan.`,
        actionTip: `Gunakan ${targetName} di malam saat kamu sedang tidak memakai Retinol (sistem selang-seling).`,
        severity: 'medium',
      });
    }
  }

  // AHA / BHA existing + Salicylic Acid / PHA / Azelaic
  if (currentActives.includes('AHA / BHA (Exfoliating)')) {
    if (recIds.has('salicylic_acid') || recIds.has('pha')) {
      const targetName = recIds.has('salicylic_acid')
        ? 'Salicylic Acid (BHA)'
        : 'PHA (Gluconolactone)';
      alerts.push({
        id: 'conflict_double_exfoliation',
        title: 'Hindari eksfoliasi ganda (Over-Exfoliation)',
        existingActive: 'AHA / BHA (Exfoliating)',
        conflictingWith: targetName,
        explanation: `Kamu sudah memakai produk AHA / BHA. Menambahkan ${targetName} pada hari yang sama berisiko mengikis pelindung kulit sehingga kulit jadi perih, merah, dan makin berminyak.`,
        actionTip:
          'Cukup pilih satu produk eksfoliasi saja dengan total maksimal 2–3 kali dalam seminggu.',
        severity: 'high',
      });
    } else if (recIds.has('vitamin_c_gentle')) {
      alerts.push({
        id: 'conflict_aha_vitc',
        title: 'Pisahkan waktu pakai AHA / BHA dan Vitamin C',
        existingActive: 'AHA / BHA (Exfoliating)',
        conflictingWith: 'Vitamin C Lembut',
        explanation:
          'Menumpuk asam eksfoliasi (AHA/BHA) bersama Vitamin C pada rutinitas yang sama bisa menimbulkan rasa perih di kulit sensitif.',
        actionTip: 'Gunakan Vitamin C khusus di pagi hari dan AHA/BHA di malam hari.',
        severity: 'medium',
      });
    }
  }

  // Benzoyl Peroxide existing + BHA / Vitamin C
  if (currentActives.includes('Benzoyl Peroxide')) {
    if (recIds.has('salicylic_acid')) {
      alerts.push({
        id: 'conflict_bp_bha',
        title: 'Bentrok keras: Benzoyl Peroxide + Salicylic Acid (BHA)',
        existingActive: 'Benzoyl Peroxide',
        conflictingWith: 'Salicylic Acid (BHA)',
        explanation:
          'Keduanya bersifat mengeringkan jerawat; dipakai berlapis bersamaan dapat menyebabkan kulit kering ekstrem, perih, dan mengelupas.',
        actionTip:
          'Gunakan Benzoyl Peroxide sebagai obat totol di malam terpisah dari pemakaian BHA, dan perbanyak pelembap.',
        severity: 'high',
      });
    }
    if (recIds.has('vitamin_c_gentle')) {
      alerts.push({
        id: 'conflict_bp_vitc',
        title: 'Hindari Benzoyl Peroxide bersamaan dengan Vitamin C',
        existingActive: 'Benzoyl Peroxide',
        conflictingWith: 'Vitamin C Lembut',
        explanation:
          'Benzoyl Peroxide dapat mengoksidasi Vitamin C sehingga manfaat pencerahnya menurun dan kulit lebih rentan iritasi.',
        actionTip: 'Pakai Vitamin C di pagi hari, dan Benzoyl Peroxide khusus di malam hari.',
        severity: 'high',
      });
    }
  }

  // Vitamin C existing + BHA
  if (currentActives.includes('Vitamin C') && recIds.has('salicylic_acid')) {
    alerts.push({
      id: 'conflict_vitc_bha',
      title: 'Pisahkan waktu pakai Vitamin C dan Salicylic Acid (BHA)',
      existingActive: 'Vitamin C',
      conflictingWith: 'Salicylic Acid (BHA)',
      explanation:
        'Kedua bahan ini sama-sama bekerja di pH asam. Jika ditumpuk bersamaan, kulit pemula lebih mudah terasa cekit-cekit atau kemerahan.',
      actionTip:
        'Gunakan Vitamin C di rutinitas pagi hari (sebelum sunscreen), dan pakai BHA khusus di malam hari.',
      severity: 'medium',
    });
  }

  // Niacinamide existing + Niacinamide rec (friendly reminder)
  if (
    alerts.length === 0 &&
    currentActives.includes('Niacinamide') &&
    recIds.has('niacinamide')
  ) {
    alerts.push({
      id: 'notice_niacinamide_duplicate',
      title: 'Kamu sudah memakai Niacinamide — tidak perlu membeli dobel',
      existingActive: 'Niacinamide',
      conflictingWith: 'Niacinamide (duplikasi)',
      explanation:
        'Niacinamide aman dilanjutkan bersama rekomendasi lain di samping. Namun menumpuk terlalu banyak produk berkadar Niacinamide tinggi (di atas 10%) dalam satu rutinitas bisa memicu rasa hangat.',
      actionTip:
        'Pertahankan satu produk Niacinamide kadar 2%–5% yang sudah cocok di kulitmu, lalu lengkapi dengan bahan pendukung lainnya.',
      severity: 'medium',
    });
  }

  if (alerts.length === 0) {
    return {
      alerts: GENERAL_CONFLICT_GUIDES,
      hasDirectConflict: false,
    };
  }

  return {
    alerts,
    hasDirectConflict: true,
  };
}
