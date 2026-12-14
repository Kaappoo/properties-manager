/** Shared between the database schema and client components (no server imports here). */
export const PROPERTY_KINDS = [
  'Apartamento',
  'Casa',
  'Cobertura',
  'Terreno',
  'Sala Comercial',
  'Loja',
  'Galpão',
  'Chácara',
] as const;
export type PropertyKind = (typeof PROPERTY_KINDS)[number];

export const PROPERTY_CONDITIONS = ['Novo', 'Seminovo', 'Na planta'] as const;
export type PropertyCondition = (typeof PROPERTY_CONDITIONS)[number];

export const LEAD_STATUSES = ['Novo', 'Em atendimento', 'Finalizado'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
