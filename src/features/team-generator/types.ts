export interface Participant {
  id: string;
  name: string;
  division?: string;
  gender?: string;
}

export interface Team {
  id: number;
  name: string;
  members: Participant[];
}

export interface GeneratorConfig {
  teamCount: number;
  participants: Participant[];
}

export interface FairnessMetrics {
  genderBalanceScore: number; // 0-1 (1 is perfect)
  divisionDiversityScore: number; // 0-1 (1 is perfect)
  sizeBalanceScore: number; // 0-1
  totalScore: number;
}
