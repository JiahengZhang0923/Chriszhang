export type ParsedComment = {
  id: number;
  comment: string;
};

export type AnalysisResponse = {
  summary: string;
  emotion: {
    positive: number;
    neutral: number;
    negative: number;
  };
  likes: string[];
  complaints: string[];
  needsInsight: {
    coreNeeds: string[];
    anxieties: string[];
    decisionFactors: string[];
  };
  authenticitySignals: {
    comment: string;
    score: number;
    label: '真实体验' | '中性表达' | '疑似营销化表达';
    reason: string;
  }[];
  creatorStrategy: {
    trustedDirections: string[];
    avoidDirections: string[];
    annoyingExpressions: string[];
    trustBuildingExpressions: string[];
    recommendedTitle: string;
  };
};
