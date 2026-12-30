import { GoogleGenAI } from '@google/genai';
import { runSkinAnalysis } from './skinAnalysisEngine';
import type {
  LabelScanResult,
  PhotoCaptureState,
  QuestionnaireData,
  RoutineQaMessage,
  SkinAnalysisResult,
  VisualObservation,
} from '../types/skincare';

const GEMINI_MODEL = 'gemini-3.5-flash-lite';

type GeminiPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

export interface HybridAnalyzeInput {
  questionnaire: QuestionnaireData;
  photo: PhotoCaptureState;
  clarificationAnswer: 'ya' | 'tidak' | null;
}

interface GeminiNarrativePayload {
  skinTypeExplanation?: string;
  visualObservation?: {
    lightingNote?: string;
    highlights?: string[];
    summary?: string;
  };
  recommendationNotes?: Record<string, string>;
  conflictExplanations?: Record<string, string>;
}

function getGeminiApiKey(): string | null {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const key = env?.VITE_GEMINI_API_KEY?.trim();
  return key && key.length > 0 ? key : null;
}

function extractBase64Image(
  dataUrl: string | null | undefined
): { mimeType: string; data: string } | null {
  if (!dataUrl) return null;
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return {
    mimeType: match[1],
    data: match[2],
  };
}

function parseJsonSafely<T>(rawText: string): T | null {
  try {
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}

function isTransientServerError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  const lower = msg.toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    lower.includes('high demand') ||
    lower.includes('overloaded')
  );
}

function formatFriendlyGeminiError(error: unknown): string {
  const msg = error instanceof Error ? error.message : String(error);
  const lower = msg.toLowerCase();

  if (isTransientServerError(error)) {
    return 'Server AI Gemini sedang ramai sementara (503). Tunggu beberapa detik lalu klik coba lagi ya.';
  }

  if (
    msg.includes('429') ||
    lower.includes('quota') ||
    lower.includes('resource_exhausted')
  ) {
    return 'Batas permintaan AI sementara tercapai (429). Tunggu sekitar 30–60 detik lalu coba lagi.';
  }

  if (msg.includes('401') || msg.includes('403') || lower.includes('api key')) {
    return 'API key Gemini tidak valid atau belum aktif. Periksa kembali file .env.local.';
  }

  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Koneksi internet terputus saat menghubungi AI. Periksa jaringanmu lalu coba lagi.';
  }

  return 'Gagal menghubungi layanan AI saat ini. Silakan coba beberapa saat lagi.';
}

async function generateContentWithRetry(
  ai: GoogleGenAI,
  parts: GeminiPart[],
  config: { responseMimeType?: string; temperature?: number }
) {
  const payload = {
    model: GEMINI_MODEL,
    contents: [{ role: 'user', parts }],
    config,
  };

  try {
    return await ai.models.generateContent(payload);
  } catch (firstError) {
    if (!isTransientServerError(firstError)) {
      throw firstError;
    }

    // Coba ulang otomatis 1 kali setelah jeda 1,5 detik jika server Gemini sedang antre (503)
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return await ai.models.generateContent(payload);
  }
}

/**
 * 1. Hybrid AI Engine NUVÉRA (Analisis Kulit + Pengamatan Visual Foto)
 */
export async function runHybridSkinAnalysis(
  input: HybridAnalyzeInput
): Promise<SkinAnalysisResult> {
  const baseResult = runSkinAnalysis(input);

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    console.info('[NUVÉRA] VITE_GEMINI_API_KEY belum diset. Menggunakan mode simulasi lokal.');
    return baseResult;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const inlineImage = extractBase64Image(input.photo.imageDataUrl);

    const kbContext = baseResult.recommendations.map((rec) => ({
      id: rec.ingredient.id,
      name: rec.ingredient.name,
      priority: rec.priority,
      summary: rec.ingredient.summary,
      beginnerExplanation: rec.ingredient.beginnerExplanation,
      frequencyLabel: rec.ingredient.frequencyLabel,
    }));

    const conflictContext = baseResult.conflictAlerts.map((alert) => ({
      id: alert.id,
      title: alert.title,
      existingActive: alert.existingActive,
      conflictingWith: alert.conflictingWith,
      baselineExplanation: alert.explanation,
    }));

    const visualTaskInstruction = inlineImage
      ? `"visualObservation": {
    "lightingNote": "1 kalimat singkat tentang kualitas pencahayaan & kejelasan foto yang diunggah.",
    "highlights": ["2-3 poin singkat pengamatan visual ringan dari foto, misal: 'Kilap ringan di area zona T', 'Tekstur pipi tampak merata', tanpa mendiagnosis penyakit"],
    "summary": "1-2 kalimat ramah merangkum apa yang terlihat secara visual dari foto dan hubungannya dengan kuesioner."
  },`
      : '';

    const promptText = `Kamu adalah asisten edukasi skincare NUVÉRA yang ramah, empatik, netral terhadap merek (brand-neutral), dan berbahasa Indonesia yang mudah dipahami pemula.

ATURAN KETAT (GUARDRAIL):
- JANGAN pernah menyebut atau mempromosikan merek/brand produk skincare apa pun.
- JANGAN memberikan diagnosis medis.
- JANGAN mengubah atau menambahkan bahan aktif di luar daftar yang sudah dikunci oleh Knowledge Base di bawah ini.
- Gunakan hanya fakta dari konteks yang diberikan agar bebas halusinasi.

DATA PENGGUNA:
- Jenis kulit terdeteksi: ${baseResult.skinType}
- Keluhan: ${baseResult.detectedConcerns.join(', ')}
- Sensitivitas kulit: ${input.questionnaire.sensitivity ?? 'Tidak disebutkan'}
- Kondisi khusus (Hamil/Menyusui): ${baseResult.specialConditionLabel}
- Bahan aktif yang sedang dipakai: ${input.questionnaire.currentActives.join(', ') || 'Belum pakai bahan aktif'}
- Jawaban klarifikasi tambahan: ${input.clarificationAnswer ?? 'Tidak diperlukan'}
- Foto wajah asli dilampirkan: ${inlineImage ? 'Ya (amati pencahayaan, kilap area wajah, kemerahan ringan, atau tekstur secara halus tanpa diagnosis medis)' : 'Tidak (menggunakan profil demo)'}

BAHAN AKTIF TERKUNCI (DARI KNOWLEDGE BASE):
${JSON.stringify(kbContext, null, 2)}

PERINGATAN BENTROK TERKUNCI:
${JSON.stringify(conflictContext, null, 2)}

TUGASMU:
Balas HANYA dalam format JSON valid dengan struktur persis berikut:
{
  "skinTypeExplanation": "2-3 kalimat ramah bahasa awam yang menjelaskan kondisi kulit pengguna secara personal berdasarkan gabungan kuesioner${inlineImage ? ' dan pengamatan visual ringan dari foto' : ''}.",
  ${visualTaskInstruction}
  "recommendationNotes": {
    "id_bahan": "1-2 kalimat personal menjelaskan kenapa bahan aktif ini cocok membantu keluhan pengguna saat ini."
  },
  "conflictExplanations": {
    "id_alert": "1-2 kalimat ramah dan jelas menjelaskan risiko bentrok sesuai konteks peringatan."
  }
}

Pastikan semua key di "recommendationNotes" persis menggunakan "id" dari BAHAN AKTIF TERKUNCI, dan semua key di "conflictExplanations" persis menggunakan "id" dari PERINGATAN BENTROK TERKUNCI.`;

    const parts: GeminiPart[] = [{ text: promptText }];
    if (inlineImage) {
      parts.push({ inlineData: inlineImage });
    }

    const response = await generateContentWithRetry(ai, parts, {
      responseMimeType: 'application/json',
      temperature: 0.4,
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error('Respons Gemini kosong.');
    }

    const parsed = parseJsonSafely<GeminiNarrativePayload>(rawText);
    if (!parsed) {
      throw new Error('Format JSON dari Gemini tidak valid.');
    }

    const enhancedRecommendations = baseResult.recommendations.map((rec) => {
      const llmNote = parsed.recommendationNotes?.[rec.ingredient.id]?.trim();
      return {
        ...rec,
        customNote: llmNote && llmNote.length > 10 ? llmNote : rec.customNote,
      };
    });

    const enhancedConflicts = baseResult.conflictAlerts.map((alert) => {
      const llmExplanation = parsed.conflictExplanations?.[alert.id]?.trim();
      return {
        ...alert,
        explanation:
          llmExplanation && llmExplanation.length > 10
            ? llmExplanation
            : alert.explanation,
      };
    });

    const enhancedSkinExplanation =
      parsed.skinTypeExplanation && parsed.skinTypeExplanation.trim().length > 15
        ? parsed.skinTypeExplanation.trim()
        : baseResult.skinTypeExplanation;

    let visualObservation: VisualObservation | null = null;
    if (inlineImage && parsed.visualObservation) {
      const obs = parsed.visualObservation;
      const highlights = Array.isArray(obs.highlights)
        ? obs.highlights
            .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
            .slice(0, 4)
        : [];

      if (obs.summary && obs.summary.trim().length > 10) {
        visualObservation = {
          isLiveVision: true,
          lightingNote:
            obs.lightingNote?.trim() || 'Pencahayaan foto cukup terbaca oleh sistem.',
          highlights:
            highlights.length > 0
              ? highlights
              : ['Foto wajah terbaca untuk evaluasi visual ringan'],
          summary: obs.summary.trim(),
        };
      }
    }

    const liveSourceNote = inlineImage
      ? 'Analisis AI (Gemini Vision + Kuesioner + Knowledge Base)'
      : 'Analisis AI (Gemini LLM + Kuesioner + Knowledge Base)';

    console.info('[NUVÉRA] Analisis Gemini API berhasil.');

    return {
      ...baseResult,
      skinTypeExplanation: enhancedSkinExplanation,
      sourceNote: liveSourceNote,
      recommendations: enhancedRecommendations,
      conflictAlerts: enhancedConflicts,
      visualObservation,
    };
  } catch (error) {
    console.warn(
      '[NUVÉRA] Gagal menghubungi Gemini API, otomatis beralih ke mode lokal:',
      error
    );
    return baseResult;
  }
}

/**
 * 2. Scan Label Komposisi (Ingredients) Botol Skincare menggunakan Gemini Vision
 */
export async function scanSkincareLabel(params: {
  imageDataUrl?: string | null;
  rawIngredientsText?: string | null;
  result: SkinAnalysisResult;
}): Promise<LabelScanResult> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error(
      'VITE_GEMINI_API_KEY belum terpasang di .env.local. Pasang API key terlebih dahulu untuk memindai label.'
    );
  }

  const inlineImage = extractBase64Image(params.imageDataUrl);
  const rawTextInput = params.rawIngredientsText?.trim() || '';

  if (!inlineImage && !rawTextInput) {
    throw new Error('Unggah foto label komposisi atau masukkan daftar bahannya terlebih dahulu.');
  }

  const ai = new GoogleGenAI({ apiKey });
  const recommendedNames = params.result.recommendations.map(
    (r) => `${r.ingredient.name} (${r.priority})`
  );

  const promptText = `Kamu adalah pemindai komposisi (ingredients) skincare NUVÉRA yang objektif, netral merek, dan ramah untuk pemula berbahasa Indonesia.

ATURAN KETAT (GUARDRAIL):
- JANGAN pernah menyebut nama merek/brand produk walau terlihat di foto botol.
- JANGAN memberikan diagnosis medis.
- Fokus membaca daftar komposisi (INCI / Ingredients), mengidentifikasi bahan aktif utama serta bahan pemicu iritasi umum (seperti Fragrance/Parfum tinggi, Alcohol Denat tinggi, Essential Oil, Retinoid, Salicylic Acid/BHA tinggi, AHA, Hydroquinone, Benzoyl Peroxide).
- Cek khusus keamanan untuk status pengguna: ${params.result.pregnancyFilterActive ? `WAJIB FILTER KETAT (${params.result.specialConditionLabel}): tandai Retinol/Retinoid, Hydroquinone, dan BHA/Salicylic Acid tinggi sebagai "hindari"` : 'Bukan ibu hamil/menyusui'}.
- Cek potensi bentrok atau duplikasi terhadap bahan rekomendasi NUVÉRA pengguna saat ini.

PROFIL KULIT PENGGUNA SAAT INI:
- Jenis kulit: ${params.result.skinType}
- Keluhan: ${params.result.detectedConcerns.join(', ')}
- Status Hamil / Menyusui: ${params.result.specialConditionLabel}
- Rekomendasi bahan aktif NUVÉRA: ${recommendedNames.join(', ')}
${rawTextInput ? `\nDAFTAR KOMPOSISI (TEKS):\n${rawTextInput}` : '\nSUMBER: Baca langsung teks komposisi (Ingredients) dari foto botol yang dilampirkan.'}

TUGASMU:
Balas HANYA dalam format JSON valid dengan struktur persis berikut:
{
  "isReadable": true,
  "productTypeHint": "Perkiraan jenis produk secara netral tanpa merek, misal: 'Serum Eksfoliasi', 'Toner Menenangkan', atau 'Pelembap Harian'",
  "verdict": "cocok | perlu_hati_hati | sebaiknya_hindari",
  "verdictLabel": "Label singkat maksimal 4 kata, misal: 'Cocok dengan Rutinitasmu' atau 'Perlu Pisah Jadwal Pakai' atau 'Sebaiknya Hindari Dulu'",
  "summary": "2-3 kalimat ringkas bahasa awam menjelaskan kecocokan komposisi produk ini dengan kulit pengguna.",
  "pregnancyNote": "1 kalimat jelas mengenai status keamanannya untuk ibu hamil/menyusui sesuai profil pengguna.",
  "detectedActives": [
    {
      "name": "Nama bahan utama yang terbaca (maksimal 5 bahan paling relevan)",
      "role": "Peran singkat, misal: 'Eksfoliasi Pori' atau 'Penenang Kulit' atau 'Pewangi Tambahan'",
      "status": "aman | hati_hati | hindari",
      "note": "1 kalimat bahasa awam kenapa bahan ini aman/hati-hati/dihindari untuk profil pengguna."
    }
  ],
  "routineConflicts": [
    "Daftar singkat bentrok/duplikasi spesifik dengan rekomendasi NUVÉRA saat ini (kosongkan array [] jika tidak ada bentrok)."
  ],
  "usageTip": "1-2 kalimat saran praktis cara pakai (atau alasan kenapa lebih baik diganti) secara netral merek."
}

Jika foto buram, terlalu gelap, atau bukan foto label komposisi skincare sehingga teks bahan tidak bisa dibaca, set "isReadable": false dan jelaskan secara sopan di "summary" agar pengguna memfoto bagian daftar Ingredients lebih dekat dan terang.`;

  const parts: GeminiPart[] = [{ text: promptText }];
  if (inlineImage) {
    parts.push({ inlineData: inlineImage });
  }

  let response;
  try {
    response = await generateContentWithRetry(ai, parts, {
      responseMimeType: 'application/json',
      temperature: 0.3,
    });
  } catch (error) {
    throw new Error(formatFriendlyGeminiError(error));
  }

  const text = response.text;
  if (!text) {
    throw new Error('AI tidak mengembalikan hasil pembacaan label.');
  }

  const parsed = parseJsonSafely<LabelScanResult>(text);
  if (!parsed) {
    throw new Error('Hasil pembacaan label belum terbaca rapi. Coba ulangi scan sekali lagi.');
  }

  return {
    isReadable: Boolean(parsed.isReadable),
    productTypeHint: parsed.productTypeHint?.trim() || 'Produk Skincare',
    verdict:
      parsed.verdict === 'cocok' ||
      parsed.verdict === 'perlu_hati_hati' ||
      parsed.verdict === 'sebaiknya_hindari'
        ? parsed.verdict
        : 'perlu_hati_hati',
    verdictLabel: parsed.verdictLabel?.trim() || 'Perlu Diperhatikan',
    summary:
      parsed.summary?.trim() ||
      'Daftar komposisi tidak terbaca jelas. Pastikan tulisan Ingredients terlihat fokus dan terang.',
    pregnancyNote:
      parsed.pregnancyNote?.trim() ||
      'Tetap cek label lengkap dan konsultasikan ke dokter jika ragu saat hamil atau menyusui.',
    detectedActives: Array.isArray(parsed.detectedActives)
      ? parsed.detectedActives.slice(0, 6)
      : [],
    routineConflicts: Array.isArray(parsed.routineConflicts)
      ? parsed.routineConflicts.filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
      : [],
    usageTip:
      parsed.usageTip?.trim() ||
      'Selalu lakukan uji tempel (patch test) di area rahang sebelum pemakaian penuh.',
  };
}

/**
 * 3. Tanya Cepat Rutinitas (Guarded Q&A berbasis konteks analisis pengguna)
 */
export async function askRoutineQuestion(params: {
  question: string;
  result: SkinAnalysisResult;
  history: RoutineQaMessage[];
}): Promise<string> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('API key Gemini belum aktif di .env.local.');
  }

  const ai = new GoogleGenAI({ apiKey });

  const recsText = params.result.recommendations
    .map(
      (r) =>
        `- ${r.ingredient.name} (${r.priority}): ${r.ingredient.frequencyLabel}, area ${r.ingredient.applicationArea}`
    )
    .join('\n');

  const morningText = params.result.schedule.morning
    .map((m) => `${m.label} (${m.detail})`)
    .join(' -> ');
  const eveningText = params.result.schedule.evening
    .map((e) => `${e.label} (${e.detail})`)
    .join(' -> ');

  const conflictText = params.result.conflictAlerts
    .map((a) => `- ${a.title}: ${a.actionTip}`)
    .join('\n');

  const recentHistory = params.history
    .slice(-6)
    .map((msg) => `${msg.role === 'user' ? 'Pengguna' : 'NUVÉRA'}: ${msg.text}`)
    .join('\n');

  const promptText = `Kamu adalah asisten edukasi rutinitas skincare NUVÉRA untuk pemula berbahasa Indonesia.

ATURAN KETAT (GUARDRAIL):
1. JANGAN pernah menyebut, menyarankan, atau membandingkan merek/brand produk skincare apa pun. Jika pengguna meminta rekomendasi merek, tolak dengan sopan dan arahkan kembali ke kandungan bahan aktifnya saja.
2. JANGAN memberikan diagnosis medis atau meresepkan obat keras. Jika keluhan mengarah ke nyeri hebat, alergi berat, bengkak, atau jerawat kistik parah, arahkan ke dokter spesialis kulit (Sp.KK / Sp.DVE).
3. Jawab HANYA mengacu pada profil kulit & bahan aktif terkunci milik pengguna di bawah ini.
4. Jawab ringkas, hangat, dan terstruktur (maksimal 4-5 kalimat atau poin pendek yang enak dibaca). Jangan memakai formatting Markdown berlebihan seperti heading #.

PROFIL & RUTINITAS PENGGUNA SAAT INI:
- Jenis kulit: ${params.result.skinType}
- Keluhan: ${params.result.detectedConcerns.join(', ')}
- Kondisi khusus (Hamil/Menyusui): ${params.result.specialConditionLabel}
- Perlu rujuk dokter: ${params.result.requiresDoctorReferral ? 'Ya (ada keluhan jerawat besar & nyeri)' : 'Tidak'}
- Rekomendasi bahan aktif terkunci:
${recsText}
- Jadwal Pagi: ${morningText}
- Jadwal Malam: ${eveningText}
- Catatan bentrok:
${conflictText}

${recentHistory ? `RIWAYAT TANYA-JAWAB SINGKAT:\n${recentHistory}\n` : ''}
PERTANYAAN PENGGUNA SAAT INI:
${params.question}`;

  let response;
  try {
    response = await generateContentWithRetry(ai, [{ text: promptText }], {
      temperature: 0.4,
    });
  } catch (error) {
    throw new Error(formatFriendlyGeminiError(error));
  }

  const answer = response.text?.trim();
  if (!answer) {
    throw new Error('Asisten tidak memberikan jawaban. Coba kirim ulang pertanyaanmu.');
  }

  return answer;
}
