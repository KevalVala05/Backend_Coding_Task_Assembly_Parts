export const PART_TYPES = {
  RAW: 'RAW',
  ASSEMBLED: 'ASSEMBLED',
} as const;

export type PartType = typeof PART_TYPES[keyof typeof PART_TYPES];