import { describe, it, expect, vi, beforeEach } from 'vitest';
import { exportTeamsToExcel } from '../features/team-generator/utils/exportUtils';
import type { Team } from '../features/team-generator/types';

// Mock ExcelJS
const mockAddRows = vi.fn();
const mockWriteBuffer = vi.fn().mockResolvedValue(new ArrayBuffer(10));
const mockAddWorksheet = vi.fn().mockReturnValue({
  columns: [],
  addRows: mockAddRows
});

vi.mock('exceljs', () => ({
  default: {
    Workbook: class {
      addWorksheet = mockAddWorksheet;
      xlsx = {
        writeBuffer: mockWriteBuffer
      };
    }
  }
}));

// Mock browser APIs
const mockCreateObjectURL = vi.fn();
const mockRevokeObjectURL = vi.fn();
const mockClick = vi.fn();
const mockElement = { click: mockClick, href: '', download: '' };

window.URL.createObjectURL = mockCreateObjectURL;
window.URL.revokeObjectURL = mockRevokeObjectURL;
document.createElement = vi.fn().mockReturnValue(mockElement) as any;

describe('exportUtils', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should export teams to excel and trigger download', async () => {
    mockCreateObjectURL.mockReturnValue('blob:url');

    const teams: Team[] = [
      {
        id: 1,
        name: 'Team Alpha',
        members: [
          { id: '1', name: 'John', gender: 'M', division: 'Dev' },
          { id: '2', name: 'Jane', gender: 'F', division: 'Sales' }
        ]
      }
    ];

    await exportTeamsToExcel(teams);

    // Verify Workbook interactions
    expect(mockAddWorksheet).toHaveBeenCalledWith('Teams');

    // Verify Row Addition
    expect(mockAddRows).toHaveBeenCalledWith([
      { teamName: 'Team Alpha', memberName: 'John', gender: 'M', division: 'Dev' },
      { teamName: 'Team Alpha', memberName: 'Jane', gender: 'F', division: 'Sales' }
    ]);

    // Verify Write Buffer
    expect(mockWriteBuffer).toHaveBeenCalled();

    // Verify Download Trigger
    expect(mockCreateObjectURL).toHaveBeenCalled();
    expect(mockElement.href).toBe('blob:url');
    expect(mockElement.download).toBe('Generated_Teams.xlsx');
    expect(mockClick).toHaveBeenCalled();
    expect(mockRevokeObjectURL).toHaveBeenCalledWith('blob:url');
  });

  it('handle empty data gracefully', async () => {
    await exportTeamsToExcel([]);
    expect(mockAddRows).toHaveBeenCalledWith([]);
    expect(mockWriteBuffer).toHaveBeenCalled();
  });

  it('should handle missing gender or division', async () => {
    const teams: Team[] = [
      {
        id: 1,
        name: 'Team Partial',
        members: [
          { id: '1', name: 'Unknown' }
        ]
      }
    ];

    await exportTeamsToExcel(teams);

    expect(mockAddRows).toHaveBeenCalledWith([
      { teamName: 'Team Partial', memberName: 'Unknown', gender: '-', division: '-' }
    ]);
  });
});
