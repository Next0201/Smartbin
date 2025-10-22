export type WasteCategory = 'recyclable' | 'food' | 'general' | 'hazardous';

export interface WasteBin {
  id: WasteCategory;
  label: string;
  emoji: string;
  color: string;
  isActive: boolean;
}

export interface WasteAnalysisResult {
  category: WasteCategory;
  confidence: number;
  itemName: string;
  reasoning: string;
  suggestions?: string;
  recyclingValue?: string;
}

export interface VLMResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}
