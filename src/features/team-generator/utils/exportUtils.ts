import ExcelJS from 'exceljs';
import type { Team } from '../types';

export const exportTeamsToExcel = async (teams: Team[]): Promise<void> => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Teams');

  worksheet.columns = [
    { header: 'Team Name', key: 'teamName', width: 20 },
    { header: 'Member Name', key: 'memberName', width: 25 },
    { header: 'Gender', key: 'gender', width: 10 },
    { header: 'Division', key: 'division', width: 20 }
  ];

  const rows = teams.flatMap(team =>
    team.members.map(member => ({
      teamName: team.name,
      memberName: member.name,
      gender: member.gender || '-',
      division: member.division || '-'
    }))
  );

  worksheet.addRows(rows);

  // Generate buffer
  const buffer = await workbook.xlsx.writeBuffer();

  // Create blob and download
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'Generated_Teams.xlsx';
  anchor.click();
  window.URL.revokeObjectURL(url);
};
