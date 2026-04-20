# Monetra — Personal Finance Dashboard

A modern, dark-themed expense dashboard built with **Next.js 16**, **Tailwind CSS**, and **Recharts**. It reads CSV bank statements (Swedish Nordea format) and visualizes your spending with automatic categorization, charts, and month-over-month insights.

---

## Features

- **Overview dashboard** — total income, expenses, net flow, and a trend chart across all tracked months
- **Monthly detail pages** — category pie chart, daily spending bars, KPI cards, and a full transaction table
- **Auto-categorization** — transactions are classified into 15 categories (Groceries, Dining, Transport, Housing, Loans, Insurance, etc.) based on merchant name matching
- **Insights engine** — compares spending month-over-month, flags category increases/decreases, calculates savings rate, and highlights large transactions
- **Month-over-month comparison** — side-by-side category bar chart comparing current and previous month
- **Scalable data structure** — just drop new CSV files into the right folder and they appear automatically

---

## Prerequisites

- **Node.js** 18.18 or later — [Download](https://nodejs.org/)
- **npm** (comes with Node.js)

Verify your installation:

```bash
node -v   # should print v18.18.0 or higher
npm -v    # should print 9.x or higher
```

---

## Installation

1. **Clone the repository** (or download it):

   ```bash
   git clone <repository-url>
   cd Monetra
   ```

2. **Install dependencies**:

   ```bash
   cd dashboard
   npm install
   ```

   This installs Next.js, React, Tailwind CSS, Recharts, and all other dependencies.

---

## Running the App

### Development mode (with hot reload)

```bash
cd dashboard
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production build

```bash
cd dashboard
npm run build
npm start
```

This creates an optimized production build and serves it on [http://localhost:3000](http://localhost:3000).

---

## Adding New Data

CSV files live in the `resources/` folder at the project root (sibling to `dashboard/`). The folder structure is:

```
Monetra/
├── dashboard/          # Next.js app
└── resources/
    ├── 2026/
    │   ├── jan-2026.csv
    │   └── feb-2026.csv
    └── 2027/           # ← add a new year folder
        ├── jan-2027.csv
        ├── feb-2027.csv
        └── mar-2027.csv
```

### Rules

| Rule | Example |
|------|---------|
| One folder per year, named with 4 digits | `resources/2027/` |
| One CSV per month, named `{month}-{year}.csv` | `mar-2027.csv` |
| Month abbreviations (3 letters, lowercase) | `jan`, `feb`, `mar`, `apr`, `may`, `jun`, `jul`, `aug`, `sep`, `oct`, `nov`, `dec` |

### CSV format

The app expects **semicolon-separated** CSV files in the Swedish Nordea bank export format:

```
Bokföringsdag;Belopp;Avsändare;Mottagare;Namn;Rubrik;Saldo;Valuta;
2027/03/15;-125,85;1603 36 01068;;;Kortköp 270314 ICA KVANTUM;58074,16;SEK;
```

| Column | Description |
|--------|-------------|
| Bokföringsdag | Booking date (`YYYY/MM/DD`) |
| Belopp | Amount (comma as decimal separator, negative = expense) |
| Avsändare | Sender account |
| Mottagare | Receiver account |
| Namn | Name |
| Rubrik | Description / merchant info |
| Saldo | Balance after transaction |
| Valuta | Currency (`SEK`) |

No code changes are needed when adding new files — the dashboard discovers them automatically on page load.

---

## Expense Categories

Transactions are automatically categorized based on the merchant name in the description field:

| Category | Example merchants |
|----------|------------------|
| 🛒 Groceries | ICA, Coop, Hemköp, Lidl, Matsmart |
| 🍽️ Dining | Restaurants, cafés, fast food, bakeries |
| 🚗 Transport | Bolt, EasyPark, Parkster, OKQ8, Circle K |
| 🏠 Housing | Rent, property management |
| 🏦 Loans | CSN, mortgage payments |
| 🛡️ Insurance | Länsförsäkringar, Hedvig |
| 📱 Subscriptions | Apple, Storytel, Nordea fees |
| 🛍️ Shopping | IKEA, H&M, Åhléns, online shopping |
| 💪 Health | SATS, pharmacies, opticians |
| 🎬 Entertainment | Malmö Arena, Filmstaden, events |
| 📚 Education & Union | Unionen, Akademikernas, Sveriges Ingenjörer |
| 💰 Savings | Avanza |
| 💵 Income | Salary, Swish received, transfers in |
| 📦 Other | Uncategorized transactions |

---

## Project Structure

```
dashboard/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout with dark theme
│   │   ├── globals.css             # Global styles
│   │   ├── page.tsx                # Homepage with overview & month grid
│   │   └── [year]/[month]/
│   │       └── page.tsx            # Monthly detail page
│   ├── components/
│   │   ├── charts.tsx              # Recharts components (pie, bar, area, comparison)
│   │   ├── insights.tsx            # Insight cards
│   │   └── transaction-table.tsx   # Transaction list table
│   └── lib/
│       ├── csv-parser.ts           # CSV reading & parsing
│       ├── categorize.ts           # Transaction auto-categorization
│       └── analytics.ts            # Summaries, comparisons & insight generation
├── package.json
└── tsconfig.json
```

---

## License

Private project — not licensed for redistribution.
