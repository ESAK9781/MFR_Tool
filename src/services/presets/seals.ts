export interface SealPreset {
  id: string;
  name: string;
  url: string;
  category: 'air-force' | 'space-force' | 'dod' | 'academy' | 'custom';
}

export const PRESET_SEALS: SealPreset[] = [
  {
    id: 'daf-seal',
    name: 'Department of the Air Force Seal',
    url: './seals/DAF_Stamp.png',
    category: 'air-force',
  },
  {
    id: 'usaf-crest',
    name: 'United States Air Force Emblem',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Seal_of_the_US_Air_Force.svg/512px-Seal_of_the_US_Air_Force.svg.png',
    category: 'air-force',
  },
  {
    id: 'space-force',
    name: 'United States Space Force Seal',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Seal_of_the_United_States_Space_Force.svg/512px-Seal_of_the_United_States_Space_Force.svg.png',
    category: 'space-force',
  },
  {
    id: 'dod-seal',
    name: 'Department of Defense Seal',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/United_States_Department_of_Defense_Seal.svg/512px-United_States_Department_of_Defense_Seal.svg.png',
    category: 'dod',
  },
];
