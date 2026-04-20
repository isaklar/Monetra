import type { Transaction } from "./csv-parser";

export interface Category {
  id: string;
  label: string;
  color: string;
  icon: string;
}

export const CATEGORIES: Category[] = [
  { id: "groceries", label: "Groceries", color: "#22c55e", icon: "🛒" },
  { id: "dining", label: "Dining & Restaurants", color: "#f97316", icon: "🍽️" },
  { id: "transport", label: "Transport", color: "#3b82f6", icon: "🚗" },
  { id: "housing", label: "Housing & Rent", color: "#8b5cf6", icon: "🏠" },
  { id: "loans", label: "Loans & Debt", color: "#ef4444", icon: "🏦" },
  { id: "insurance", label: "Insurance", color: "#06b6d4", icon: "🛡️" },
  { id: "subscriptions", label: "Subscriptions", color: "#ec4899", icon: "📱" },
  { id: "shopping", label: "Shopping", color: "#f59e0b", icon: "🛍️" },
  { id: "health", label: "Health & Fitness", color: "#10b981", icon: "💪" },
  { id: "entertainment", label: "Entertainment", color: "#a855f7", icon: "🎬" },
  { id: "education", label: "Education & Union", color: "#6366f1", icon: "📚" },
  { id: "savings", label: "Savings & Investments", color: "#14b8a6", icon: "💰" },
  { id: "fees", label: "Fees & Charges", color: "#64748b", icon: "💳" },
  { id: "income", label: "Income", color: "#22d3ee", icon: "💵" },
  { id: "other", label: "Other", color: "#94a3b8", icon: "📦" },
];

const CATEGORY_RULES: [RegExp, string][] = [
  // Groceries
  [/ICA|COOP|HEMKOP|HEMKÖP|MAXI ICA|LIDL|MATSMART|HANDLARN/i, "groceries"],

  // Dining & Restaurants
  [/RESTAURANG|SUSHI|FALAFEL|MCDONALD|MCDONALDS|MCDMALMO|CAFE|KAFFE|KAFFERO|BAGERI|BAGAREN|BONDEN|DAME GINETTE|JOHN SCOTTS|BRODERSTUGAN|AMANOS|SAMURAI|KONTRAST|STAMSTALLET|STAMSTALLETESPRESSO|KIN-LONG|SALA THAI|NAMU|MARIE ANTOINETTE|ICHA MOCHI|MALMSTENS FISK|QOPLA|BUFFALO CAR|FISK OCH K|7-Eleven|Espresso House/i, "dining"],

  // Transport
  [/BOLT\.EU|PARKSTER|EASYPARK|AIMO PARK|FLOWBIRD|APCOA|FORDONSSK|OKQ8|CIRCLE K|TRÄNGSELSKAT|Chargenode|E\.ON Energi|MALMOBYBIKE/i, "transport"],

  // Housing
  [/Bredablick|PHM Redovisn|HANDYMAN/i, "housing"],

  // Loans
  [/Omsättning lån|CSN/i, "loans"],

  // Insurance
  [/LF Skåne|LF MOTOR|Hedvig/i, "insurance"],

  // Subscriptions
  [/APPLE\.COM|Storytel|GODEL I SVER|VPN|NORDEA VARDAGSPAKET|Nordea Vardagspaket/i, "subscriptions"],

  // Shopping
  [/LINDEX|SHEIN|HM SE|AHLENS|IKEA|INET|BONTI|NEXT ONLINE|Scorett|KJELL|TecTake|Vinted|MADLADY|Other Stories|KLARNA|ASICS|Boeru|WWW\.CONVINI|SJ APP/i, "shopping"],

  // Health
  [/SATS|APOTEK|SYNSAM/i, "health"],

  // Entertainment
  [/MALMO ARENA|FILMSTADEN|Eventim|LIVEIT/i, "entertainment"],

  // Education & Union
  [/Unionens|AKADEMIKERFÖ|Akad\.a-kassa|SV INGENJ/i, "education"],

  // Savings & Investments
  [/AVANZA/i, "savings"],

  // Fees
  [/Nordea Vardagspaket/i, "fees"],
];

export function categorizeTransaction(tx: Transaction): string {
  // Income: positive amounts (except refunds or transfers from own accounts)
  if (tx.amount > 0) {
    const desc = tx.description.toLowerCase();
    if (desc.includes("lön")) return "income";
    if (desc.includes("swish inbetalning")) return "income";
    if (desc.includes("överföring") || desc.includes("spara")) return "income";
    if (desc.includes("insättning")) return "income";
    return "income";
  }

  const text = tx.description;
  for (const [pattern, category] of CATEGORY_RULES) {
    if (pattern.test(text)) return category;
  }

  // Fallback categorization based on description prefixes
  if (text.includes("Autogiro")) return "subscriptions";
  if (text.includes("Betalning BG")) return "other";
  if (text.includes("Open Banking") || text.includes("Open banking")) return "other";
  if (text.includes("Swish betalning")) return "other";

  return "other";
}

export function getCategoryById(id: string): Category {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export interface CategorizedTransaction extends Transaction {
  categoryId: string;
}

export function categorizeAll(transactions: Transaction[]): CategorizedTransaction[] {
  return transactions.map((tx) => ({
    ...tx,
    categoryId: categorizeTransaction(tx),
  }));
}
