import { useState, useCallback } from 'react';
import type { Team, GeneratorConfig, FairnessMetrics } from '../types';
import { generateTeams } from '../logic/algorithm';

interface UseTeamGeneratorResult {
  params: GeneratorConfig;
  setParams: React.Dispatch<React.SetStateAction<GeneratorConfig>>;
  teams: Team[];
  metrics: FairnessMetrics | null;
  isGenerating: boolean;
  error: string | null;
  generate: () => void;
  reset: () => void;
}

export const useTeamGenerator = (): UseTeamGeneratorResult => {
  const [params, setParams] = useState<GeneratorConfig>({
    teamCount: 0,
    participants: []
  });
  const [teams, setTeams] = useState<Team[]>([]);
  const [metrics, setMetrics] = useState<FairnessMetrics | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(() => {
    setError(null);
    if (params.participants.length === 0) {
      setError("No participants loaded.");
      return;
    }
    if (params.teamCount <= 0) {
      setError("Team count must be greater than 0.");
      return;
    }
    if (params.teamCount > params.participants.length) {
      setError("Team count cannot exceed number of participants.");
      return;
    }

    setIsGenerating(true);

    // Wrap in setTimeout to allow UI to update loading state
    setTimeout(() => {
      try {
        const result = generateTeams(params.participants, params.teamCount);
        setTeams(result.teams);
        setMetrics(result.metrics);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error occurred");
      } finally {
        setIsGenerating(false);
      }
    }, 100);
  }, [params]);

  const reset = useCallback(() => {
    setTeams([]);
    setMetrics(null);
    setError(null);
  }, []);

  return {
    params,
    setParams,
    teams,
    metrics,
    isGenerating,
    error,
    generate,
    reset
  };
};
