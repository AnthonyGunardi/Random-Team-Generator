import ExcelJS from 'exceljs';
import Papa from 'papaparse';
import { v4 as uuidv4 } from 'uuid';
import type { Participant } from '../types';

export const parseFile = async (file: File): Promise<Participant[]> => {
  const extension = file.name.split('.').pop()?.toLowerCase();

  if (extension === 'csv') {
    return parseCSV(file);
  } else if (['xls', 'xlsx'].includes(extension || '')) {
    return parseExcel(file);
  } else {
    throw new Error('Unsupported file format');
  }
};

interface RowData {
  [key: string]: string | undefined;
}

const normalizeKeys = (row: unknown): RowData => {
  const newRow: RowData = {};
  if (typeof row === 'object' && row !== null) {
    Object.keys(row).forEach(key => {
      newRow[key.trim().toLowerCase()] = (row as Record<string, string | undefined>)[key];
    });
  }
  return newRow;
};

const mapRowToParticipant = (row: unknown): Participant | null => {
  const normalized = normalizeKeys(row);
  const name = normalized['name'] || normalized['full name'] || normalized['participant'];

  if (!name) return null;

  return {
    id: uuidv4(),
    name: name,
    division: normalized['division'] || normalized['dept'] || normalized['department'],
    gender: normalized['gender'] || normalized['sex']
  };
};

const parseCSV = (file: File): Promise<Participant[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse<unknown>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const participants = results.data
          .map(mapRowToParticipant)
          .filter((p): p is Participant => p !== null);
        resolve(participants);
      },
      error: (error: Error) => reject(error)
    });
  });
};

const parseExcel = async (file: File): Promise<Participant[]> => {
  const arrayBuffer = await file.arrayBuffer();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(arrayBuffer);

  const worksheet = workbook.worksheets[0];
  if (!worksheet) return [];

  const rows: unknown[] = [];

  // Gets headers from first row
  const headers: string[] = [];
  worksheet.getRow(1).eachCell((cell, colNumber) => {
    headers[colNumber] = cell.toString();
  });

  // Iterate over data rows
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // Skip header

    const rowData: Record<string, string> = {};
    row.eachCell((cell, colNumber) => {
      const header = headers[colNumber];
      if (header) {
        // Use result or toString for cell value
        rowData[header] = cell.text || cell.toString();
      }
    });
    rows.push(rowData);
  });

  return rows
    .map(mapRowToParticipant)
    .filter((p): p is Participant => p !== null);
};

export const parseGoogleSheet = async (url: string): Promise<Participant[]> => {
  // Implementation to fetch CSV from Google Sheet URL
  // URL must be publicly accessible and converted to CSV export format
  // e.g. https://docs.google.com/spreadsheets/d/DOC_ID/export?format=csv

  let csvUrl = url;
  // Simple heuristic to convert edit URL to export URL
  if (url.includes('/edit')) {
    csvUrl = url.replace(/\/edit.*$/, '/export?format=csv');
  }

  const response = await fetch(csvUrl);
  if (!response.ok) throw new Error('Failed to fetch Google Sheet');

  const csvText = await response.text();

  return new Promise((resolve, reject) => {
    Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const participants = results.data
          .map(mapRowToParticipant)
          .filter((p): p is Participant => p !== null);
        resolve(participants);
      },
      error: (error: Error) => reject(error)
    });
  });
};
