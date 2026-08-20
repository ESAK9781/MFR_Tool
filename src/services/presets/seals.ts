export interface SealPreset {
  id: string;
  name: string;
  url: string;
  category: 'air-force' | 'academy' | 'custom';
}

export const PRESET_SEALS: SealPreset[] = [
  {
    id: 'daf-seal',
    name: 'Department of the Air Force Seal',
    url: './seals/DAF_Stamp.png',
    category: 'air-force',
  },
  {
    id: 'cs07-seal',
    name: 'Cadet Squadron 07 Seal / Crest',
    url: './seals/CS07_Stamp.png',
    category: 'academy',
  },
];
