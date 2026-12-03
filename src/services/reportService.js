import PDFDocument from 'pdfkit';
import { listTransactions } from './transactionService.js';

// Neutralizes CSV formula injection: a cell starting with =, +, -, @, tab or
// CR would be executed as a formula by Excel/Sheets when opened.
function sanitizeCsvCell(value) {
  const str = String(value ?? '');
  const needsEscaping = /^[=+\-@\t\r]/.test(str);
  const escaped = needsEscaping ? `'${str}` : str;
  return `"${escaped.replace(/"/g, '""')}"`;
}

async function fetchAllMatchingTransactions(userId, filters) {
  // Reports can need every matching row, not one page — but still bounded,
  // never the entire collection.
  const { items } = await listTransactions(userId, { ...filters, page: 1, limit: 5000 });
  return items;
}

export async function generateCsvReport(userId, filters) {
  const transactions = await fetchAllMatchingTransactions(userId, filters);
  const header = ['Date', 'Type', 'Category', 'Item', 'Amount', 'Currency', 'Notes'];
  const rows = transactions.map((tx) => [
    tx.occurredAt.toISOString(),
    tx.type,
    tx.categorySnapshot || '',
    tx.itemSnapshot || '',
    (tx.amountMinor / 100).toFixed(2),
    tx.currency,
    tx.notes || '',
  ]);

  const lines = [header, ...rows].map((row) => row.map(sanitizeCsvCell).join(','));
  return lines.join('\n');
}

export async function generatePdfReport(userId, filters) {
  const transactions = await fetchAllMatchingTransactions(userId, filters);
  const doc = new PDFDocument({ margin: 40 });
  const chunks = [];
  doc.on('data', (chunk) => chunks.push(chunk));

  doc.fontSize(16).text('Expense Tracker — Transaction Report', { align: 'center' });
  doc.moveDown();

  let totalIncome = 0;
  let totalExpense = 0;

  doc.fontSize(9);
  for (const tx of transactions) {
    if (tx.type === 'income') totalIncome += tx.amountMinor;
    if (tx.type === 'expense') totalExpense += tx.amountMinor;

    doc.text(
      `${tx.occurredAt.toISOString().slice(0, 10)}  ${tx.type.padEnd(8)}  ${(tx.categorySnapshot || '-').padEnd(20)}  ${(tx.amountMinor / 100).toFixed(2)} ${tx.currency}`
    );
  }

  doc.moveDown();
  doc.fontSize(11).text(`Total income: ${(totalIncome / 100).toFixed(2)}`);
  doc.text(`Total expense: ${(totalExpense / 100).toFixed(2)}`);
  doc.text(`Net: ${((totalIncome - totalExpense) / 100).toFixed(2)}`);

  doc.end();

  return new Promise((resolve) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
  });
}
