# Monetra

A personal finance dashboard that visualizes spending from CSV bank statements. Built with **Next.js 16**, **React 19**, **Tailwind CSS 4**, and **Recharts**. It reads Swedish Nordea bank exports and automatically categorizes transactions into 15 expense categories with charts, insights, and month-over-month comparisons.

## Features

- **Overview dashboard** — total income, expenses, net flow, and trend charts
- **Monthly detail pages** — category pie chart, daily spending bars, KPI cards, and transaction table
- **Auto-categorization** — transactions classified into categories (Groceries, Dining, Transport, Housing, Loans, Insurance, etc.) by merchant name matching
- **Insights engine** — month-over-month comparison, savings rate, and large transaction flagging
- **Scalable data** — drop new CSV files into `resources/` and they appear automatically

## Prerequisites

- **Node.js** 18.18+ — [Download](https://nodejs.org/)
- **npm** (included with Node.js)

```bash
node -v   # v18.18.0 or higher
npm -v    # 9.x or higher
```

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| [Next.js](https://nextjs.org/) | 16.2.1 | React framework with server-side rendering |
| [React](https://react.dev/) | 19.2.4 | UI library |
| [Recharts](https://recharts.org/) | ^3.8.1 | Charting library (pie, bar, area charts) |
| [Lucide React](https://lucide.dev/) | ^1.7.0 | Icon library |
| [Tailwind CSS](https://tailwindcss.com/) | ^4 | Utility-first CSS framework |
| [TypeScript](https://www.typescriptlang.org/) | ^5 | Type-safe JavaScript |

## Build & Run

```bash
# 1. Clone the repository
git clone <repository-url>
cd Monetra

# 2. Install dependencies
cd dashboard
npm install

# 3a. Development mode (with hot reload)
npm run dev
# → http://localhost:3000

# 3b. Production build
npm run build
npm start
# → http://localhost:3000
```

### Available Scripts

| Script | Command | Description |
|--------|---------|-------------|
| Dev | `npm run dev` | Start development server with hot reload |
| Build | `npm run build` | Create optimized production build |
| Start | `npm start` | Serve the production build |
| Lint | `npm run lint` | Run ESLint |

## CSV File Format

### Directory Structure

CSV files live in the `resources/` folder at the project root:

```
Monetra/
├── dashboard/            # Next.js app
└── resources/
    ├── 2026/
    │   ├── jan-2026.csv
    │   ├── feb-2026.csv
    │   └── mar-2026.csv
    └── 2027/
        ├── jan-2027.csv
        └── feb-2027.csv
```

### Naming Rules

| Rule | Example |
|------|---------|
| One folder per year, named with 4 digits | `resources/2027/` |
| One CSV per month, named `{month}-{year}.csv` | `mar-2027.csv` |
| Month abbreviations (3 letters, lowercase) | `jan`, `feb`, `mar`, `apr`, `may`, `jun`, `jul`, `aug`, `sep`, `oct`, `nov`, `dec` |

### CSV Format

Files must be **semicolon-separated** (`;`) in the Swedish Nordea bank export format:

```
Bokföringsdag;Belopp;Avsändare;Mottagare;Namn;Rubrik;Saldo;Valuta;
2027/03/15;-125,85;1603 36 01068;;;Kortköp 270314 ICA KVANTUM;58074,16;SEK;
```

| Column | Description | Example |
|--------|-------------|---------|
| `Bokföringsdag` | Booking date | `2027/03/15` (YYYY/MM/DD) |
| `Belopp` | Amount (comma decimal, negative = expense) | `-125,85` |
| `Avsändare` | Sender account | `1603 36 01068` |
| `Mottagare` | Receiver account | *(may be empty)* |
| `Namn` | Name | *(may be empty)* |
| `Rubrik` | Description / merchant info | `Kortköp 270314 ICA KVANTUM` |
| `Saldo` | Balance after transaction | `58074,16` |
| `Valuta` | Currency | `SEK` |

> **Note:** Each row ends with a trailing semicolon. No code changes are needed when adding new files — the dashboard discovers them automatically.

## Project Structure

```
dashboard/src/
├── app/
│   ├── layout.tsx                # Root layout with dark theme
│   ├── globals.css               # Global styles
│   ├── page.tsx                  # Homepage with overview & month grid
│   └── [year]/[month]/
│       └── page.tsx              # Monthly detail page
├── components/
│   ├── charts.tsx                # Recharts components
│   ├── insights.tsx              # Insight cards
│   └── transaction-table.tsx     # Transaction list table
└── lib/
    ├── csv-parser.ts             # CSV reading & parsing
    ├── categorize.ts             # Transaction auto-categorization
    └── analytics.ts              # Summaries, comparisons & insights
```

## License

Apache License 2.0 — see [LICENSE](LICENSE) for details.
