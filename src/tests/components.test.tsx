import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TeamCard } from '../features/team-generator/components/TeamCard';
import { FileUpload } from '../features/team-generator/components/FileUpload';
import { TeamList } from '../features/team-generator/components/TeamList';
import { ConfigurationForm } from '../features/team-generator/components/ConfigurationForm';
import App from '../App';
import * as Hook from '../features/team-generator/hooks/useTeamGenerator';
import type { Team, Participant, FairnessMetrics } from '../features/team-generator/types';
import * as Parsers from '../features/team-generator/utils/dataParsers';


const mockedParseFile = vi.spyOn(Parsers, 'parseFile');
const mockedParseGoogle = vi.spyOn(Parsers, 'parseGoogleSheet');
const mockedUseTeamGenerator = vi.spyOn(Hook, 'useTeamGenerator');


vi.mock('../features/team-generator/utils/exportUtils', () => ({
  exportTeamsToExcel: vi.fn()
}));


const mockAlert = vi.fn();
const mockConsoleError = vi.fn();
window.alert = mockAlert;
console.error = mockConsoleError;

beforeEach(() => {
  vi.clearAllMocks();
});

describe('TeamCard', () => {
  const mockTeam: Team = {
    id: 1,
    name: 'Test Team',
    members: [
      { id: '1', name: 'John Doe', gender: 'M', division: 'Dev' },
      { id: '2', name: 'Jane Doe', gender: 'F', division: 'Sales' }
    ]
  };

  it('renders team name and member count', () => {
    render(<TeamCard team={mockTeam} />);
    expect(screen.getByText('Test Team')).toBeInTheDocument();
    expect(screen.getByText('2 Members')).toBeInTheDocument();
  });

  it('renders members with badges', () => {
    render(<TeamCard team={mockTeam} />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('M')).toBeInTheDocument();
    expect(screen.getByText('DEV')).toBeInTheDocument();
  });

  it('renders unknown gender with default badge style', () => {
    const teamWithUnknownGender: Team = {
      id: 2,
      name: 'Mixed Team',
      members: [
        { id: '3', name: 'Alex Smith', gender: 'X', division: 'Eng' }
      ]
    };
    render(<TeamCard team={teamWithUnknownGender} />);
    expect(screen.getByText('X')).toBeInTheDocument();

    expect(screen.getByText('X').className).toContain('bg-gray-100');
  });
});

describe('FileUpload', () => {
  it('renders upload area', () => {
    render(<FileUpload onDataLoaded={vi.fn()} onError={vi.fn()} />);
    expect(screen.getByText(/Click to upload/i)).toBeInTheDocument();
  });

  it('triggers file input on click', () => {
    render(<FileUpload onDataLoaded={vi.fn()} onError={vi.fn()} />);
    const dropZone = screen.getByText(/Click to upload/i).closest('div');
    const input = screen.getByTestId('file-upload-input');
    const clickSpy = vi.spyOn(input, 'click');
    fireEvent.click(dropZone!);
    expect(clickSpy).toHaveBeenCalled();
  });

  it('handles file drop', async () => {
    const onDataLoaded = vi.fn();
    const mockData: Participant[] = [{ id: '1', name: 'Test' }];
    mockedParseFile.mockResolvedValue(mockData);

    render(<FileUpload onDataLoaded={onDataLoaded} onError={vi.fn()} />);

    const dropZone = screen.getByText(/Click to upload/i).closest('div');
    const file = new File([''], 'test.csv', { type: 'text/csv' });

    expect(dropZone).toBeInTheDocument();
    fireEvent.drop(dropZone!, {
      dataTransfer: {
        files: [file]
      }
    });

    await waitFor(() => {
      expect(onDataLoaded).toHaveBeenCalledWith(mockData);
    });
  });

  it('handles parse error', async () => {
    const onError = vi.fn();
    mockedParseFile.mockRejectedValue(new Error('Parse failed'));

    render(<FileUpload onDataLoaded={vi.fn()} onError={onError} />);


    const input = screen.getByTestId('file-upload-input');

    const file = new File([''], 'test.csv', { type: 'text/csv' });
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith('Parse failed');
    });
  });

  it('handles file size exceeds 10MB', async () => {
    const onError = vi.fn();

    render(<FileUpload onDataLoaded={vi.fn()} onError={onError} />);

    const input = screen.getByTestId('file-upload-input');


    const largeFile = new File([''], 'large.csv', { type: 'text/csv' });
    Object.defineProperty(largeFile, 'size', { value: 11 * 1024 * 1024 });

    fireEvent.change(input, { target: { files: [largeFile] } });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith('File size exceeds 10MB');
    });
  });

  it('handles non-Error exception during parse', async () => {
    const onError = vi.fn();
    mockedParseFile.mockRejectedValue('String exception');

    render(<FileUpload onDataLoaded={vi.fn()} onError={onError} />);

    const input = screen.getByTestId('file-upload-input');
    const file = new File([''], 'test.csv', { type: 'text/csv' });
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith('Failed to parse file');
    });
  });

  it('handles drag over', () => {
    render(<FileUpload onDataLoaded={vi.fn()} onError={vi.fn()} />);
    const dropZone = screen.getByText(/Click to upload/i).closest('div');
    fireEvent.dragOver(dropZone!, { dataTransfer: {} });
  });

  it('handles change without files', () => {
    render(<FileUpload onDataLoaded={vi.fn()} onError={vi.fn()} />);
    const input = screen.getByTestId('file-upload-input');
    fireEvent.change(input, { target: { files: [] } });
  });

  it('handles drop without files', () => {
    render(<FileUpload onDataLoaded={vi.fn()} onError={vi.fn()} />);
    const dropZone = screen.getByText(/Click to upload/i).closest('div');
    fireEvent.drop(dropZone!, { dataTransfer: { files: [] } });
  });
});

describe('ConfigurationForm', () => {
  it('renders inputs', () => {
    render(<ConfigurationForm teamCount={2} setTeamCount={vi.fn()} onDataLoaded={vi.fn()} onError={vi.fn()} participantCount={0} />);
    expect(screen.getByText('Number of Teams')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/docs.google.com/)).toBeInTheDocument();
  });

  it('validates google sheet url', async () => {
    const onError = vi.fn();
    mockedParseGoogle.mockRejectedValue(new Error('Failed to fetch Google Sheet'));

    render(<ConfigurationForm teamCount={2} setTeamCount={vi.fn()} onDataLoaded={vi.fn()} onError={onError} participantCount={0} />);

    const input = screen.getByPlaceholderText(/docs.google.com/);
    fireEvent.change(input, { target: { value: 'invalid-url' } });

    fireEvent.click(screen.getByText('Connect'));

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith('Failed to fetch Google Sheet');
      expect(onError).toHaveBeenCalledWith('Failed to fetch Google Sheet');
    });
  });

  it('handles non-Error exception during connect', async () => {
    const onError = vi.fn();
    mockedParseGoogle.mockRejectedValue('String Error');

    render(<ConfigurationForm teamCount={2} setTeamCount={vi.fn()} onDataLoaded={vi.fn()} onError={onError} participantCount={0} />);

    const input = screen.getByPlaceholderText(/docs.google.com/);
    fireEvent.change(input, { target: { value: 'https://valid-url' } });
    fireEvent.click(screen.getByText('Connect'));

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith('Failed to load Google Sheet');
    });
  });

  it('handles successful google sheet load', async () => {
    const onDataLoaded = vi.fn();
    const mockData = [{ id: '1', name: 'Test' }];
    mockedParseGoogle.mockResolvedValue(mockData);

    render(<ConfigurationForm teamCount={2} setTeamCount={vi.fn()} onDataLoaded={onDataLoaded} onError={vi.fn()} participantCount={0} />);

    const input = screen.getByPlaceholderText(/docs.google.com/);
    fireEvent.change(input, { target: { value: 'https://valid-url' } });

    fireEvent.click(screen.getByText('Connect'));

    await waitFor(() => {
      expect(onDataLoaded).toHaveBeenCalledWith(mockData);
    });
  });

  it('handles empty url connect', () => {
    const onError = vi.fn();
    render(<ConfigurationForm teamCount={2} setTeamCount={vi.fn()} onDataLoaded={vi.fn()} onError={onError} participantCount={0} />);
    fireEvent.click(screen.getByText('Connect')); // Url is empty
    expect(mockedParseGoogle).not.toHaveBeenCalled();
  });

  it('renders estimated size correctly with zero team count', () => {
    render(<ConfigurationForm teamCount={0} setTeamCount={vi.fn()} onDataLoaded={vi.fn()} onError={vi.fn()} participantCount={10} />);
    // When teamCount is 0: estimatedSize = 0
    // When participantCount > 0: UI shows "0-1"
    expect(screen.getByText('0-1')).toBeInTheDocument();
  });

  it('handles increment/decrement logic', () => {
    const setTeamCount = vi.fn();

    const { rerender } = render(<ConfigurationForm teamCount={2} setTeamCount={setTeamCount} onDataLoaded={vi.fn()} onError={vi.fn()} participantCount={0} />);


    fireEvent.click(screen.getByText('remove'));
    expect(setTeamCount).toHaveBeenCalledWith(1);


    setTeamCount.mockClear();
    fireEvent.click(screen.getByText('add'));
    expect(setTeamCount).toHaveBeenCalledWith(3);


    rerender(<ConfigurationForm teamCount={1} setTeamCount={setTeamCount} onDataLoaded={vi.fn()} onError={vi.fn()} participantCount={0} />);
    setTeamCount.mockClear();
    fireEvent.click(screen.getByText('remove'));
    expect(setTeamCount).not.toHaveBeenCalled();


    rerender(<ConfigurationForm teamCount={5} setTeamCount={setTeamCount} onDataLoaded={vi.fn()} onError={vi.fn()} participantCount={5} />);
    setTeamCount.mockClear();
    fireEvent.click(screen.getByText('add'));
    expect(setTeamCount).not.toHaveBeenCalled();
  });
});

describe('TeamList', () => {
  it('renders team list', () => {
    const teams: Team[] = [{ id: 1, name: 'Team 1', members: [] }];
    render(<TeamList teams={teams} metrics={{ sizeBalanceScore: 1 } as unknown as FairnessMetrics} />);
    expect(screen.getByText('Team 1')).toBeInTheDocument();
  });

  it('returns null if no teams', () => {
    const { container } = render(<TeamList teams={[]} metrics={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('App', () => {
  beforeEach(() => {

    mockedUseTeamGenerator.mockReturnValue({
      params: { teamCount: 2, participants: [] },
      setParams: vi.fn(),
      teams: [],
      metrics: null,
      isGenerating: false,
      error: null,
      generate: vi.fn(),
      reset: vi.fn()
    });
  });

  it('renders dashboard layout and configuration by default', () => {
    render(<App />);
    expect(screen.getByText('Dashboard Configuration')).toBeInTheDocument();
    expect(screen.getByText('Generate Teams')).toBeInTheDocument();
  });

  it('renders results when teams exist', () => {
    mockedUseTeamGenerator.mockReturnValue({
      params: { teamCount: 2, participants: [{ id: '1', name: 'P1' }] },
      setParams: vi.fn(),
      teams: [{ id: 1, name: 'Team A', members: [] }],
      metrics: { sizeBalanceScore: 1 } as unknown as FairnessMetrics,
      isGenerating: false,
      error: null,
      generate: vi.fn(),
      reset: vi.fn()
    });

    render(<App />);
    expect(screen.getByText('Team A')).toBeInTheDocument();

    expect(screen.getByText(/participants loaded successfully/i)).toBeInTheDocument();
  });

  it('shows error banner', () => {
    mockedUseTeamGenerator.mockReturnValue({
      params: { teamCount: 2, participants: [] },
      setParams: vi.fn(),
      teams: [],
      metrics: null,
      isGenerating: false,
      error: 'Test Error',
      generate: vi.fn(),
      reset: vi.fn()
    });

    render(<App />);
    expect(screen.getByText('Test Error')).toBeInTheDocument();
  });

  it('handles interactions', () => {
    const setParams = vi.fn((update) => {
      if (typeof update === 'function') {
        update({ teamCount: 2, participants: [] });
      }
    });
    const generate = vi.fn();
    const reset = vi.fn();

    mockedUseTeamGenerator.mockReturnValue({
      params: {
        teamCount: 2,
        participants: [
          { id: '1', name: 'P1' },
          { id: '2', name: 'P2' },
          { id: '3', name: 'P3' }
        ]
      },
      setParams: setParams,
      teams: [{ id: 1, name: 'T1', members: [] }],
      metrics: null,
      isGenerating: false,
      error: null,
      generate: generate,
      reset: reset
    });

    render(<App />);


    fireEvent.click(screen.getByText('Generate Teams'));
    expect(generate).toHaveBeenCalled();


    fireEvent.click(screen.getByText('Re-roll'));
    expect(generate).toHaveBeenCalledTimes(2);


    const addBtn = screen.getByText('add');
    fireEvent.click(addBtn);
    expect(setParams).toHaveBeenCalled();
  });

  it('handles data load causing reset', async () => {
    const setParams = vi.fn((update) => {
      if (typeof update === 'function') {
        update({ teamCount: 2, participants: [] });
      }
    });
    const reset = vi.fn();

    mockedUseTeamGenerator.mockReturnValue({
      params: { teamCount: 2, participants: [] },
      setParams: setParams,
      teams: [{ id: 1, name: 'Old', members: [] }], // Teams exist
      metrics: null,
      isGenerating: false,
      error: null,
      generate: vi.fn(),
      reset: reset
    });

    render(<App />);

    // Trigger file upload effect via mocked child or simulating the prop call?
    // Since Component Tests Integration uses Real Child Components (ConfigurationForm, etc.)
    // We can use the props passed to them.
    // FileUpload is rendered. We can trigger `onDataLoaded` by simulating drop/upload.

    const file = new File(['name\nP1'], 'test.csv', { type: 'text/csv' });
    const mockData = [{ id: '1', name: 'P1' }];
    mockedParseFile.mockResolvedValue(mockData);


    const dropZone = screen.getByText(/Click to upload/i).closest('div');
    fireEvent.drop(dropZone!, { dataTransfer: { files: [file] } });

    await waitFor(() => {
      // handleDataLoaded was called.
      // It calls setParams and reset() because teams.length > 0 (set in mock above)
      expect(setParams).toHaveBeenCalled();
      expect(reset).toHaveBeenCalled();
    });
  });

  it('does not reset if no teams exist on data load', async () => {
    const setParams = vi.fn();
    const reset = vi.fn();

    mockedUseTeamGenerator.mockReturnValue({
      params: { teamCount: 2, participants: [] },
      setParams: setParams,
      teams: [],

      metrics: null,
      isGenerating: false,
      error: null,
      generate: vi.fn(),
      reset: reset
    });

    render(<App />);

    const file = new File(['name\nP1'], 'test.csv', { type: 'text/csv' });
    mockedParseFile.mockResolvedValue([{ id: '1', name: 'P1' }]);

    const dropZone = screen.getByText(/Click to upload/i).closest('div');
    fireEvent.drop(dropZone!, { dataTransfer: { files: [file] } });

    await waitFor(() => {
      expect(setParams).toHaveBeenCalled();
      expect(reset).not.toHaveBeenCalled();
    });
  });

  it('handles application level error alerting', async () => {
    // We trigger handleError passed to children.
    // FileUpload or ConfigForm call it.
    mockedParseFile.mockRejectedValue(new Error('Boom'));

    render(<App />);

    const dropZone = screen.getByText(/Click to upload/i).closest('div');
    const file = new File([''], 'test.csv', { type: 'text/csv' });
    fireEvent.drop(dropZone!, { dataTransfer: { files: [file] } });

    await waitFor(() => {
      expect(mockConsoleError).toHaveBeenCalledWith('Boom');
      expect(mockAlert).toHaveBeenCalledWith('Boom');
    });
  });
  it('displays generating state button', () => {
    mockedUseTeamGenerator.mockReturnValue({
      params: { teamCount: 2, participants: [{ id: '1', name: 'P1' }] },
      setParams: vi.fn(),
      teams: [],
      metrics: null,
      isGenerating: true,
      error: null,
      generate: vi.fn(),
      reset: vi.fn()
    });

    render(<App />);
    expect(screen.getByText('Generating...')).toBeInTheDocument();
  });

  it('triggers export when export button is clicked', async () => {
    // Mock export utils
    const { exportTeamsToExcel } = await import('../features/team-generator/utils/exportUtils');


    mockedUseTeamGenerator.mockReturnValue({
      isGenerating: false,
      teams: [{ id: 1, name: 'Team 1', members: [] }],
      metrics: { sizeBalanceScore: 1 } as unknown as FairnessMetrics,
      params: {
        participants: [{ id: '1', name: 'Test', gender: 'M', division: 'Dev' }],
        teamCount: 2
      },
      setParams: vi.fn(),
      generate: vi.fn(),
      reset: vi.fn(),
      error: null
    });

    render(<App />);


    const exportBtn = screen.getByText(/Export/i).closest('button');
    expect(exportBtn).toBeInTheDocument();

    fireEvent.click(exportBtn!);

    expect(exportTeamsToExcel).toHaveBeenCalled();
  });
});
