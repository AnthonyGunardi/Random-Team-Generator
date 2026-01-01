import type { Participant, Team, FairnessMetrics } from '../types';

/**
 * Shuffles an array using Fisher-Yates algorithm
 */
function shuffle<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

/**
 * Calculates fairness metrics for a set of teams
 */
export function calculateFairness(teams: Team[]): FairnessMetrics {
  // 1. Gender Balance Score
  // Ideal: Each team has similar ratio of genders to the total population
  // Simplified: Variance of gender counts
  const genderScore = 0;

  // 2. Division Diversity Score
  // Ideal: Minimize duplicate divisions in the same team
  const divisionScore = 0;

  // 3. Size Balance Score
  // Ideal: Max size diff is <= 1
  const sizes = teams.map(t => t.members.length);
  const sizeDiff = Math.max(...sizes) - Math.min(...sizes);
  const sizeScore = sizeDiff <= 1 ? 1 : 0; // Hard constraint check

  // Implementation of actual scores (0-1 range)
  // For now, returning placeholders with size check

  return {
    genderBalanceScore: genderScore,
    divisionDiversityScore: divisionScore,
    sizeBalanceScore: sizeScore,
    totalScore: (genderScore + divisionScore + sizeScore) / 3
  };
}

/**
 * Generates teams based on config with a random-first approach
 */
export function generateTeams(
  participants: Participant[],
  teamCount: number,
  attempts: number = 10
): { teams: Team[], metrics: FairnessMetrics } {

  let bestTeams: Team[] = [];
  let bestMetrics: FairnessMetrics = {
    genderBalanceScore: 0,
    divisionDiversityScore: 0,
    sizeBalanceScore: 0,
    totalScore: -1
  };

  if (teamCount <= 0) throw new Error("Team count must be greater than 0");
  if (participants.length === 0) throw new Error("No participants provided");

  // Run multiple attempts and pick the best one
  for (let i = 0; i < attempts; i++) {
    const shuffled = shuffle(participants);
    const currentTeams: Team[] = Array.from({ length: teamCount }, (_, idx) => ({
      id: idx + 1,
      name: `Team ${idx + 1}`,
      members: []
    }));

    // Distribute round-robin
    shuffled.forEach((p, idx) => {
      const teamIdx = idx % teamCount;
      currentTeams[teamIdx].members.push(p);
    });

    const metrics = calculateFairness(currentTeams);

    // Prioritize size balance (hard constraint), then total score
    // Note: Round-robin guarantees size balance (score=1), so we primarily check total score improvement.
    if (bestTeams.length === 0 || metrics.totalScore > bestMetrics.totalScore) {
      bestTeams = currentTeams;
      bestMetrics = metrics;
    }
  }

  return { teams: bestTeams, metrics: bestMetrics };
}
