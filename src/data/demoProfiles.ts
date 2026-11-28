import type { DemoProfile } from '../types/skincare';

export const DEMO_PROFILES: DemoProfile[] = [
  {
    id: 'kombinasi',
    name: 'Profil Demo A — Kulit Kombinasi',
    skinTypeHint: 'Kombinasi',
    tagline: 'Zona T tampak mengilap, pipi normal cenderung kering',
    visualCue: 'Kilap ringan di dahi & hidung, pori kecil di pipi',
    detectedHighlights: ['Kilap zona T', 'Komedo ringan di hidung', 'Pipi stabil'],
    recommendedConcerns: ['Jerawat ringan', 'Komedo di zona T'],
  },
  {
    id: 'berminyak',
    name: 'Profil Demo B — Kulit Berminyak',
    skinTypeHint: 'Berminyak',
    tagline: 'Sebum aktif merata di dahi, hidung, dan pipi dalam',
    visualCue: 'Pori tampak lebih jelas dengan kecenderungan komedo',
    detectedHighlights: ['Sebum tinggi merata', 'Pori tampak besar', 'Rentan jerawat'],
    recommendedConcerns: ['Komedo di zona T', 'Jerawat ringan'],
  },
  {
    id: 'sensitif',
    name: 'Profil Demo C — Kulit Sensitif & Kemerahan',
    skinTypeHint: 'Sensitif',
    tagline: 'Kemerahan ringan di area pipi & skin barrier rentan',
    visualCue: 'Rona merah halus di pipi kanan-kiri, tekstur agak kering',
    detectedHighlights: ['Kemerahan pipi', 'Skin barrier tipis', 'Butuh penenang'],
    recommendedConcerns: ['Kemerahan / iritasi', 'Kulit kusam'],
  },
];

export function getDemoProfileById(id: string | null): DemoProfile | undefined {
  if (!id) return undefined;
  return DEMO_PROFILES.find((p) => p.id === id);
}
