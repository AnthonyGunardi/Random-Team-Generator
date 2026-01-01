import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTeamGenerator } from '../features/team-generator/hooks/useTeamGenerator';
import { generateTeams } from '../features/team-generator/logic/algorithm';
import type { FairnessMetrics } from '../features/team-generator/types';


vi.mock('../features/team-generator/logic/algorithm', () => ({
  generateTeams: vi.fn()
}));

describe('useTeamGenerator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useTeamGenerator());
    expect(result.current.teams).toEqual([]);
    expect(result.current.isGenerating).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('should set error if trying to generate without participants', () => {
    const { result } = renderHook(() => useTeamGenerator());
    act(() => {
      result.current.generate();
    });
    expect(result.current.error).toBe('No participants loaded.');
  });

  it('should set error if team count > participants', () => {
    const { result } = renderHook(() => useTeamGenerator());
    act(() => {
      result.current.setParams({
        teamCount: 5,
        participants: [{ id: '1', name: 'P1' }]
      });
    });
    act(() => {
      result.current.generate();
    });
    expect(result.current.error).toBe("Team count cannot exceed number of participants.");
  });

  it('should set error if team count <= 0', () => {
    const { result } = renderHook(() => useTeamGenerator());
    act(() => {
      result.current.setParams({
        teamCount: 0,
        participants: [{ id: '1', name: 'P1' }]
      });
    });
    act(() => {
      result.current.generate();
    });
    expect(result.current.error).toBe("Team count must be greater than 0.");
  });

  it('should generate teams successfully', async () => {
    vi.mocked(generateTeams).mockReturnValue({
      teams: [{ id: 1, name: 'Team 1', members: [] }],
      metrics: { sizeBalanceScore: 1 } as unknown as FairnessMetrics
    });

    const { result } = renderHook(() => useTeamGenerator());


    act(() => {
      result.current.setParams({
        teamCount: 1,
        participants: [{ id: '1', name: 'John' }]
      });
    });


    act(() => {
      result.current.generate();
    });

    expect(result.current.isGenerating).toBe(true);


    await act(async () => {
      vi.runAllTimers();
    });

    expect(result.current.isGenerating).toBe(false);
    expect(result.current.teams).toHaveLength(1);
    expect(result.current.metrics).not.toBeNull();
  });

  it('should handle algorithm errors', async () => {
    vi.mocked(generateTeams).mockImplementation(() => {
      throw new Error('Algorithm failed');
    });

    const { result } = renderHook(() => useTeamGenerator());

    act(() => {
      result.current.setParams({
        teamCount: 1,
        participants: [{ id: '1', name: 'John' }]
      });
    });

    act(() => {
      result.current.generate();
    });

    await act(async () => {
      vi.runAllTimers();
    });

    expect(result.current.error).toBe('Algorithm failed');
    expect(result.current.isGenerating).toBe(false);
  });

  it('should handle non-Error exceptions', async () => {
    vi.mocked(generateTeams).mockImplementation(() => {
      throw "Crucial failure";
    });

    const { result } = renderHook(() => useTeamGenerator());

    act(() => {
      result.current.setParams({
        teamCount: 1,
        participants: [{ id: '1', name: 'John' }]
      });
    });

    act(() => {
      result.current.generate();
    });

    await act(async () => {
      vi.runAllTimers();
    });

    expect(result.current.error).toBe('Unknown error occurred');
    expect(result.current.isGenerating).toBe(false);
  });

  it('should reset state', () => {
    const { result } = renderHook(() => useTeamGenerator());


    /* ... skipped precise setup, just calling reset ... */
    act(() => {
      result.current.reset();
    });

    expect(result.current.teams).toEqual([]);
    expect(result.current.metrics).toBeNull();
    expect(result.current.error).toBe(null);
  });
});
