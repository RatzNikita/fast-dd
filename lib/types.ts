export type MacroTotals = {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
};

export type ExtractedFoodItem = {
  name: string;
  grams: number | null;
  confidence: number;
  notes?: string;
};

export type MatchedFoodItem = {
  nameRaw: string;
  nameNormalized: string;
  productId: string | null;
  grams: number | null;
  confidence: number;
  notes?: string;
  needsUserConfirm: boolean;
  rangeMin: number | null;
  rangeMax: number | null;
  totals: MacroTotals;
};

export type AnalyzeResult = {
  sourceText: string;
  warnings: string[];
  items: MatchedFoodItem[];
  totals: MacroTotals;
};

