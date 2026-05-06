export type PiiSensitivity = 'high' | 'medium' | 'low';

export type PiiTaxonomyEntry = Readonly<{
  id: string;
  description: string;
  sensitivity: PiiSensitivity;
  fieldPatterns: readonly string[];
  valuePattern?: string;
  maskTemplate: string;
}>;

export type PiiTaxonomy = readonly PiiTaxonomyEntry[];
