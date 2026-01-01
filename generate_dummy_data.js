import ExcelJS from 'exceljs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const divisions = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations', 'Product'];
const genders = ['M', 'F'];

const workbook = new ExcelJS.Workbook();
const worksheet = workbook.addWorksheet('Participants');

worksheet.columns = [
  { header: 'Name', key: 'name', width: 20 },
  { header: 'Gender', key: 'gender', width: 10 },
  { header: 'Division', key: 'division', width: 20 }
];

for (let i = 1; i <= 100; i++) {
  worksheet.addRow({
    name: `Participant ${i}`,
    gender: genders[Math.floor(Math.random() * genders.length)],
    division: divisions[Math.floor(Math.random() * divisions.length)]
  });
}

const outputPath = path.resolve(__dirname, 'dummy_data.xlsx');
await workbook.xlsx.writeFile(outputPath);

console.log(`Successfully generated: ${outputPath}`);
