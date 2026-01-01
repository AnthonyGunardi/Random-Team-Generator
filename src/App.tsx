import { Layout } from './components/Layout';
import { FileUpload } from './features/team-generator/components/FileUpload';
import { ConfigurationForm } from './features/team-generator/components/ConfigurationForm';
import { TeamList } from './features/team-generator/components/TeamList';
import { useTeamGenerator } from './features/team-generator/hooks/useTeamGenerator';
import { exportTeamsToExcel } from './features/team-generator/utils/exportUtils';
import type { Participant } from './features/team-generator/types';

function App() {
  const {
    params,
    setParams,
    teams,
    metrics,
    isGenerating,
    error,
    generate,
    reset
  } = useTeamGenerator();

  const handleDataLoaded = (participants: Participant[]) => {
    setParams(prev => ({ ...prev, participants }));
    // Reset previous results when new data loads
    if (teams.length > 0) reset();
  };

  const handleTeamCountChange = (count: number) => {
    setParams(prev => ({ ...prev, teamCount: count }));
  };

  const handleError = (msg: string) => {
    // You might want to set a transient error state here or just alert
    console.error(msg);
    alert(msg); // Simple fallback
  };

  // Default to showing configuration if no teams generated yet
  const showResults = teams.length > 0;

  return (
    <Layout>
      {/* Page Heading */}
      <div className="flex flex-col gap-2 text-center md:text-left">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          Dashboard Configuration
        </h2>
        <p className="text-text-light dark:text-gray-400 text-sm">
          Setup your data source and parameters to generate balanced teams.
        </p>
      </div>

      {/* Configuration Card */}
      <div className="bg-card-light dark:bg-card-dark rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="p-6 md:p-8 flex flex-col gap-8">
          {/* Top Row: Data Source Selection */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <FileUpload
              onDataLoaded={handleDataLoaded}
              onError={handleError}
            />
            <ConfigurationForm
              teamCount={params.teamCount}
              setTeamCount={handleTeamCountChange}
              onDataLoaded={handleDataLoaded}
              onError={handleError}
              participantCount={params.participants.length}
            />
          </div>

          {/* Loaded Data Summary (Optional but helpful) */}
          {params.participants.length > 0 && (
            <div className="text-sm text-green-600 font-medium">
              ✓ {params.participants.length} participants loaded successfully.
            </div>
          )}
        </div>

        {/* Action Bar Footer */}
        <div className="bg-gray-50 dark:bg-gray-800/50 px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {showResults && (
              <button
                onClick={generate}
                className="relative w-full sm:w-auto flex items-center justify-center gap-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2.5 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 hover:text-primary transition-all shadow-sm"
              >
                <span className="material-symbols-outlined text-[20px]">refresh</span>
                Re-roll
              </button>
            )}
            {showResults && (
              <button
                onClick={() => exportTeamsToExcel(teams)}
                className="relative w-full sm:w-auto flex items-center justify-center gap-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2.5 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 hover:text-green-600 dark:hover:text-green-400 transition-all shadow-sm"
              >
                <span className="material-symbols-outlined text-[20px]">download</span>
                Export
              </button>
            )}
          </div>

          <button
            onClick={generate}
            disabled={isGenerating || params.participants.length === 0 || params.teamCount === 0}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white rounded-lg px-8 py-3 text-base font-bold shadow-lg shadow-blue-500/30 transition-all hover:translate-y-[-1px] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined">auto_fix_high</span>
            {isGenerating ? 'Generating...' : 'Generate Teams'}
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-900/30 dark:bg-red-900/20 dark:text-red-200">
          <span className="material-symbols-outlined text-red-600 dark:text-red-400 mt-0.5">error</span>
          <div className="flex flex-col gap-1">
            <p className="font-bold text-sm">Error</p>
            <p className="text-sm opacity-90">{error}</p>
          </div>
        </div>
      )}

      {/* Results Section */}
      {showResults && (
        <TeamList teams={teams} metrics={metrics} />
      )}
    </Layout>
  );
}

export default App;
