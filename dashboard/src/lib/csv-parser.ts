import fs from "fs";
import path from "path";

export interface Transaction {
  date: string;
  amount: number;
  sender: string;
  receiver: string;
  name: string;
  description: string;
  balance: number;
  currency: string;
}

export interface MonthData {
  year: number;
  month: number;
  monthName: string;
  transactions: Transaction[];
}

const MONTH_NAMES: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

const MONTH_LABELS = [
  "", "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function parseSwedishNumber(value: string): number {
  if (!value || value.trim() === "") return 0;
  // Swedish format: 1234,56 (comma as decimal separator)
  return parseFloat(value.replace(/\s/g, "").replace(",", "."));
}

function parseCsvLine(line: string): Transaction | null {
  const parts = line.split(";");
  if (parts.length < 8) return null;

  const [date, amount, sender, receiver, name, description, balance, currency] = parts;

  if (!date || !date.match(/^\d{4}\/\d{2}\/\d{2}$/)) return null;

  return {
    date,
    amount: parseSwedishNumber(amount),
    sender: sender || "",
    receiver: receiver || "",
    name: name || "",
    description: description || "",
    balance: parseSwedishNumber(balance),
    currency: currency || "SEK",
  };
}

export function getResourcesPath(): string {
  return path.join(process.cwd(), "..", "resources");
}

export function getAvailableYears(): number[] {
  const resourcesDir = getResourcesPath();
  if (!fs.existsSync(resourcesDir)) return [];

  return fs
    .readdirSync(resourcesDir)
    .filter((entry) => {
      const fullPath = path.join(resourcesDir, entry);
      return fs.statSync(fullPath).isDirectory() && /^\d{4}$/.test(entry);
    })
    .map(Number)
    .sort();
}

export function getAvailableMonths(year: number): number[] {
  const yearDir = path.join(getResourcesPath(), String(year));
  if (!fs.existsSync(yearDir)) return [];

  return fs
    .readdirSync(yearDir)
    .filter((file) => file.endsWith(".csv"))
    .map((file) => {
      const match = file.match(/^(\w+)-\d{4}\.csv$/);
      if (!match) return 0;
      return MONTH_NAMES[match[1].toLowerCase()] || 0;
    })
    .filter((m) => m > 0)
    .sort((a, b) => a - b);
}

export function getMonthFileName(month: number): string {
  const abbr = Object.entries(MONTH_NAMES).find(([, v]) => v === month)?.[0];
  return abbr || "";
}

export function parseMonthCsv(year: number, month: number): MonthData | null {
  const abbr = getMonthFileName(month);
  if (!abbr) return null;

  const filePath = path.join(getResourcesPath(), String(year), `${abbr}-${year}.csv`);
  if (!fs.existsSync(filePath)) return null;

  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.split("\n").filter((l) => l.trim());

  // Skip BOM and header
  const dataLines = lines.slice(1);
  const transactions = dataLines
    .map(parseCsvLine)
    .filter((t): t is Transaction => t !== null);

  return {
    year,
    month,
    monthName: MONTH_LABELS[month],
    transactions,
  };
}

export function getAllMonthData(): MonthData[] {
  const years = getAvailableYears();
  const allData: MonthData[] = [];

  for (const year of years) {
    const months = getAvailableMonths(year);
    for (const month of months) {
      const data = parseMonthCsv(year, month);
      if (data) allData.push(data);
    }
  }

  return allData.sort((a, b) => a.year - b.year || a.month - b.month);
}
