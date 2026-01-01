import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { parseFile, parseGoogleSheet } from '../features/team-generator/utils/dataParsers';


type ParseConfig = {
  complete: (results: { data: unknown[] }) => void;
  error: (error: Error) => void;
};


vi.mock('papaparse', () => ({
  default: {
    parse: vi.fn(),
  }
}));

// Mock ExcelJS
const mockEachCell = vi.fn();
const mockGetRow = vi.fn().mockReturnValue({ eachCell: mockEachCell });
const mockEachRow = vi.fn();
const mockLoad = vi.fn();

const sharedMocks = vi.hoisted(() => ({
  worksheets: [] as any[]
}));

vi.mock('exceljs', () => {
  return {
    default: {
      Workbook: class {
        xlsx = { load: mockLoad };
        get worksheets() { return sharedMocks.worksheets; }
      }
    }
  };
});


global.fetch = vi.fn();

import Papa from 'papaparse';

describe('dataParsers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Default valid worksheet
    sharedMocks.worksheets = [{
      getRow: mockGetRow,
      eachRow: mockEachRow
    }];
  });

  describe('parseFile', () => {
    it('should parse CSV files', async () => {
      (Papa.parse as unknown as Mock).mockImplementation((_file: unknown, config: ParseConfig) => {
        config.complete({ data: [{ Name: 'Alice', Gender: 'F' }] });
      });

      const file = new File(['content'], 'test.csv', { type: 'text/csv' });
      const result = await parseFile(file);
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Alice');
    });

    it('should handle CSV parsing errors', async () => {
      (Papa.parse as unknown as Mock).mockImplementation((_file: unknown, config: ParseConfig) => {
        config.error(new Error('CSV parse failed'));
      });
      const file = new File([''], 'test.csv', { type: 'text/csv' });
      await expect(parseFile(file)).rejects.toThrow('CSV parse failed');
    });

    it('should return empty array if worksheet is missing', async () => {
      sharedMocks.worksheets = []; // No worksheets
      const file = new File([''], 'test.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const result = await parseFile(file);
      expect(result).toEqual([]);
    });

    it('should parse Excel files (xlsx)', async () => {
      // Setup mock behavior for this test
      mockGetRow.mockImplementation((index) => {
        if (index === 1) {
          return {
            eachCell: (callback: (cell: any, colNumber: number) => void) => {
              callback({ toString: () => 'Name' }, 1);
              callback({ toString: () => 'Gender' }, 2);
              callback({ toString: () => 'Division' }, 3);
            }
          };
        }
        return {};
      });

      mockEachRow.mockImplementation((callback) => {
        // Row 1 (Header - should be skipped)
        callback({
          eachCell: (_cellCallback: any) => { } // No cells needed for skip check
        }, 1);

        // Row 2 (Data)
        callback({
          eachCell: (cellCallback: (cell: any, colNumber: number) => void) => {
            cellCallback({ text: 'Charlie', toString: () => 'Charlie' }, 1);
            cellCallback({ text: 'M', toString: () => 'M' }, 2);
            cellCallback({ text: 'Ops', toString: () => 'Ops' }, 3);
            // Column 4 - No header (should skip)
            cellCallback({ text: 'Extra', toString: () => 'Extra' }, 4);
          }
        }, 2);
        // Row 3 (Data)
        callback({
          eachCell: (cellCallback: (cell: any, colNumber: number) => void) => {
            cellCallback({ text: 'Dave', toString: () => 'Dave' }, 1);
            // Gender missing text, use toString logic
            cellCallback({ text: undefined, toString: () => 'M' }, 2);
          }
        }, 3);
      });

      const file = new File([''], 'test.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const result = await parseFile(file);
      expect(mockLoad).toHaveBeenCalled();
      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Charlie');
    });

    it('should throw error for unsupported format', async () => {
      const file = new File([''], 'test.txt', { type: 'text/plain' });
      await expect(parseFile(file)).rejects.toThrow('Unsupported file format');
    });

    it('should filter out participants without names', async () => {
      (Papa.parse as unknown as Mock).mockImplementation((_file: unknown, config: ParseConfig) => {
        config.complete({ data: [{ Name: '' }, { Name: 'Valid' }] });
      });
      const file = new File([''], 'test.csv', { type: 'text/csv' });
      const result = await parseFile(file);
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Valid');
    });

    it('should handle primitive/non-object rows gracefully', async () => {
      (Papa.parse as unknown as Mock).mockImplementation((_file: unknown, config: ParseConfig) => {

        config.complete({ data: ['string-value', null, { Name: 'ValidPerson' }] });
      });
      const file = new File([''], 'test.csv', { type: 'text/csv' });
      const result = await parseFile(file);

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('ValidPerson');
    });
  });

  describe('parseGoogleSheet', () => {
    it('should fetch and parse Google Sheets CSV export', async () => {
      (global.fetch as unknown as Mock).mockResolvedValue({
        ok: true,
        text: async () => 'csv-content'
      });

      (Papa.parse as unknown as Mock).mockImplementation((_csv: string, config: ParseConfig) => {
        config.complete({ data: [{ Name: 'Alice' }] });
      });

      const url = 'https://docs.google.com/spreadsheets/d/123/export?format=csv';
      const result = await parseGoogleSheet(url);
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Alice');
    });

    it('should handle Google Sheet parse errors', async () => {
      (global.fetch as unknown as Mock).mockResolvedValue({
        ok: true,
        text: async () => 'csv-content'
      });
      (Papa.parse as unknown as Mock).mockImplementation((_csv: string, config: ParseConfig) => {
        config.error(new Error('Sheet parse failed'));
      });
      const url = 'https://docs.google.com/spreadsheets/d/123';
      await expect(parseGoogleSheet(url)).rejects.toThrow('Sheet parse failed');
    });

    it('should convert /edit URLs to /export', async () => {
      (global.fetch as unknown as Mock).mockResolvedValue({
        ok: true,
        text: async () => ''
      });
      (Papa.parse as unknown as Mock).mockImplementation((_csv: string, config: ParseConfig) => {
        config.complete({ data: [] });
      });
      await parseGoogleSheet('https://docs.google.com/spreadsheets/d/123/edit#gid=0');
      expect(global.fetch).toHaveBeenCalledWith('https://docs.google.com/spreadsheets/d/123/export?format=csv');
    });

    it('should throw on fetch error', async () => {
      (global.fetch as unknown as Mock).mockResolvedValue({
        ok: false
      });
      await expect(parseGoogleSheet('http://example.com')).rejects.toThrow('Failed to fetch Google Sheet');
    });
  });
});
