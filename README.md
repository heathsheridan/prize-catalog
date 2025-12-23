# Prize Catalogue PoC

Interactive proof-of-concept demonstrating a centralized Prize Catalogue for People's Postcode Lottery UK operations.

## Overview

This project solves the problem of manually configuring the same prizes repeatedly every month by creating a "configure once, use many times" system. The catalogue reduces prize configuration from 13+ manual fields to just 3 decisions (select prize, quantity, dates).

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

## Project Structure

```
/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main Prize Browser page
│   └── globals.css         # Global styles
├── components/
│   ├── Badge.tsx           # Badge component for prize attributes
│   ├── PrizeCard.tsx       # Individual prize card with expandable children
│   ├── PrizeCategoryAccordion.tsx  # Category accordion groups
│   ├── SearchBar.tsx       # Search functionality
│   └── StatsDashboard.tsx  # Statistics overview
├── data/
│   └── prize-data-simplified.json  # Sample prize data (8 prizes)
├── types/
│   └── prize.ts            # TypeScript type definitions
└── package.json
```

## Features

- **Hierarchical Prize Display** - Shows parent/child relationships (e.g., Millionaire Street Prize with derived prizes)
- **Category Organization** - Prizes grouped by High Value, Standard Recurring, Low Value, Special Campaign
- **Search Functionality** - Filter prizes by name, description, or value
- **Stats Dashboard** - Overview of total prizes, value, ETP eligible, and high contact flags
- **Operational Flags** - Visual badges for ETP Eligible, Can be Gift, High CE Contact, Verification Required, Insurance Eligible
- **Version History** - Support for prize versioning (e.g., £30k prize v1.0 → v2.0)

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Sample Data

The project includes 8 sample prizes:
- Millionaire Street Prize (complex hierarchical with 2 derived prizes)
- £30,000 Street Prize (Saturday/Sunday variants, versioned)
- £10 Saturday Daily Prize (ETP eligible)
- Letterbox Prizes (physical fulfillment)
- £100,000 Saturday Prize
- £5 Daily Prize
- £50,000 Sunday Prize

## Next Steps / Phase 3 Options

1. **Prize Detail Page** - Full configuration view with all attributes
2. **Draw Planning Interface** - Mock showing prize selection for draw configuration
3. **Validation Examples** - Show system preventing invalid configurations
4. **Version History View** - Detailed change log display
5. **"New Prize" Workflow** - Form with validation preventing duplicates

## Key Design Decisions

- ETP is a flag, not separate prize type
- Gifts and prizes are non-exclusive (`can_be_used_as_gift` flag)
- Categories are soft organizational tool
- Insurance is draw-level decision (prize is "insurance eligible")
- Verification is per-player per-draw cumulative
- Communication channels are execution logic (not stored in catalogue)

## License

Internal PoC for People's Postcode Lottery UK


# prize-catalog
