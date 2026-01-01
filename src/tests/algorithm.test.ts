import { describe, it, expect } from 'vitest';
import { generateTeams, calculateFairness } from '../features/team-generator/logic/algorithm';
import type { Participant } from '../features/team-generator/types';

describe('generateTeams', () => {
  const createParticipants = (count: number): Participant[] =>
    Array.from({ length: count }, (_, i) => ({
      id: String(i),
      name: `Person ${i}`,
      gender: i % 2 === 0 ? 'M' : 'F',
      division: i % 3 === 0 ? 'Sales' : 'Dev'
    }));

  it('should distribute participants into N teams', () => {
    const participants = createParticipants(10);
    const result = generateTeams(participants, 2);
    expect(result.teams.length).toBe(2);
    expect(result.teams[0].members.length).toBe(5);
    expect(result.teams[1].members.length).toBe(5);
  });

  it('should handle uneven distribution (diff <= 1)', () => {
    const participants = createParticipants(10);
    const result = generateTeams(participants, 3);

    const sizes = result.teams.map(t => t.members.length);
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
    expect(sizes.reduce((a, b) => a + b, 0)).toBe(10);
  });

  it('should assign every participant exactly once', () => {
    const participants = createParticipants(20);
    const result = generateTeams(participants, 4);

    const assignedIds = new Set();
    result.teams.forEach(team => {
      team.members.forEach(m => assignedIds.add(m.id));
    });

    expect(assignedIds.size).toBe(20);
  });

  it('should throw error for invalid team count', () => {
    const participants = createParticipants(5);
    expect(() => generateTeams(participants, 0)).toThrow();
  });

  it('should throw error for empty participants', () => {
    expect(() => generateTeams([], 2)).toThrow("No participants provided");
  });
});

describe('calculateFairness', () => {
  it('should penalize size difference > 1', () => {
    const unbalancedTeams = [
      { id: 1, name: 'A', members: Array(5).fill({ id: 'x' }) },
      { id: 2, name: 'B', members: Array(3).fill({ id: 'y' }) }
    ] as any;

    const metrics = calculateFairness(unbalancedTeams);
    expect(metrics.sizeBalanceScore).toBe(0);
  });
});
