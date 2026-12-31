# Lexora

**Discover Knowledge Differently.**

> Web-Based Intelligent Question Answering and XML-Based Information Retrieval System  
> **Academic Course:** BAI515B – Information Retrieval  
> **Repository Name:** `lexora-information-retrieval`

Lexora is a frontend-only Information Retrieval application that parses a structured XML knowledge corpus using the browser's native `DOMParser`, preprocesses natural-language queries, computes genuine **TF-IDF** vectors over a unified shared vocabulary, and ranks relevant answers using **Cosine Similarity**—with no backend server, no external AI APIs, and no hardcoded search results.

---

## Problem Statement

Manual browsing and naive exact-match keyword search struggle as technical knowledge repositories grow. Exact-match systems fail when users phrase questions differently from stored text, while opaque generative chatbots obscure the source of an answer and can hallucinate unsupported claims.

Lexora addresses this gap by combining a human-readable, structured XML knowledge base with deterministic Vector Space Model mathematics so every returned answer is fast, traceable, and mathematically explainable.

---

## Objectives

1. Organize at least 25 core Information Retrieval question-answer records inside a valid, self-describing XML document (`public/data/knowledge.xml`).
2. Parse and validate XML records client-side using the browser's `DOMParser`.
3. Implement a consistent text preprocessing pipeline (lowercasing, punctuation stripping, tokenization, and English stop-word removal) shared by documents and queries.
4. Build a real TF-IDF weighting engine and Cosine Similarity ranker in modular TypeScript.
5. Expose transparent retrieval explanations (matched terms, record ID, DF/IDF values, vector norms, dot product, and ranking position).
6. Deliver an accessible, responsive, warm editorial interface with live session analytics and light/dark themes.

---

## Features

- **Real XML-Based Retrieval:** Loads 33 curated Q&A records (28 Information Retrieval + 5 general knowledge) from `public/data/knowledge.xml` via `fetch` and `DOMParser` with full structural validation and error handling.
- **Deterministic TF-IDF & Cosine Similarity Engine:** Computes normalized term frequency, natural-log IDF, sparse TF-IDF vectors, Euclidean magnitudes, dot products, and exact cosine similarity in real time.
- **Explainable Search Results:** Features the highest-ranked result prominently and provides an expandable **"Why this result?"** breakdown showing every matched term's TF, DF, IDF, TF-IDF weights, and dot-product contribution.
- **Configurable Relevance Threshold:** Adjust the minimum Cosine Similarity slider live on the Search Results page (`0.00` to `0.50`) to observe precision/recall filtering in action.
- **Explore Knowledge Library:** Browse all 33 XML records, filter by keyword or category, and open complete entries in an editorial reader modal.
- **Interactive "How It Works" Lab:** Visual 7-step retrieval workflow, formatted mathematical equations, concept glossary, and a live preprocessing & IDF inspector connected to the real corpus.
- **Live Session Analytics:** Tracks total XML records loaded, searches executed, latest results returned, and average response latency (measured with `performance.now()`).
- **Session History & Dual Themes:** Retains recent searches during the current session and toggles smoothly between warm paper light mode and deep espresso dark mode.
- **Automated Unit Tests:** Vitest suite covering preprocessing, XML parsing, TF-IDF math primitives, cosine similarity safety, ranking order, and end-to-end corpus queries.

---

## Technologies Used

- **React 18** — Component-driven user interface
- **Vite 6** — Fast development server and production bundler
- **TypeScript 5** — Strict typing for retrieval logic and UI state
- **Tailwind CSS 3** — Design tokens, editorial surfaces, and responsive layout
- **Lucide React** — Minimal crisp icons
- **XML & Browser `DOMParser`** — Structured data storage and parsing
- **Vitest & jsdom** — Unit and integration testing

---

## Project Structure

```text
lexora-information-retrieval/
├── public/
│   ├── data/
│   │   └── knowledge.xml          # 33 curated Q&A records (28 IR + 5 GK)
│   └── favicon.svg                # Minimal Lexora book/search icon
├── src/
│   ├── components/                # Reusable editorial UI components
│   │   ├── AnalyticsStrip.tsx
│   │   ├── Footer.tsx
│   │   ├── LexoraLogo.tsx
│   │   ├── Navbar.tsx
│   │   ├── RecordDetailModal.tsx
│   │   ├── ResultCard.tsx
│   │   ├── SearchBar.tsx
│   │   └── StatusViews.tsx
│   ├── context/
│   │   └── LexoraContext.tsx      # App state, XML loading, analytics, history
│   ├── pages/                     # Five complete application pages
│   │   ├── AboutPage.tsx
│   │   ├── ExplorePage.tsx
│   │   ├── HomePage.tsx
│   │   ├── HowItWorksPage.tsx
│   │   └── SearchResultsPage.tsx
│   ├── services/                  # Retrieval & XML parsing layer (UI-independent)
│   │   ├── retrievalService.ts
│   │   ├── tfidfEngine.ts
│   │   ├── tfidfEngine.test.ts
│   │   ├── xmlParser.ts
│   │   └── xmlParser.test.ts
│   ├── types/
│   │   └── retrieval.ts           # TypeScript interfaces
│   ├── utils/                     # Text preprocessing & stop words
│   │   ├── stopWords.ts
│   │   ├── textProcessing.ts
│   │   └── textProcessing.test.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites

- Node.js 18+ (verified on Node.js 24)
- npm 9+

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/lexora-information-retrieval.git
cd lexora-information-retrieval

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server |
| `npm test` | Runs the Vitest unit and XML integration test suite |
| `npm run typecheck` | Checks TypeScript types without emitting files |
| `npm run build` | Type-checks and creates the production build in `dist/` |
| `npm run preview` | Previews the production build locally |

---

## How TF-IDF Works in Lexora

Each XML record's searchable content combines its `<question>`, `<answer>`, and `<keywords>`. Both documents and user queries pass through the exact same preprocessing pipeline (lowercasing, possessive/punctuation stripping, tokenization, and English stop-word removal).

1. **Term Frequency (TF):** Measures how often term *t* occurs inside document *d*, normalized by the document's filtered token count:

   ```text
   TF(t, d) = count(t, d) / totalTokens(d)
   ```

2. **Inverse Document Frequency (IDF):** Measures how discriminative term *t* is across the corpus of *N* documents using natural logarithm:

   ```text
   IDF(t) = log(N / DF(t))
   ```

   Where `DF(t)` is the number of documents containing term *t*. Terms occurring in every document yield `log(1) = 0`. Out-of-vocabulary terms contribute `0`.

3. **TF-IDF Weight:**

   ```text
   TF-IDF(t, d) = TF(t, d) × IDF(t)
   ```

   The exact same shared vocabulary and IDF map are applied to build both document vectors and the user query vector.

---

## How Cosine Similarity Works in Lexora

To compare query vector **A** and document vector **B** without unfairly favoring longer answers, Lexora computes the cosine of the angle between them:

```text
Cosine Similarity(A, B) = (A · B) / (||A|| × ||B||)
```

- **A · B** is the dot product across shared vocabulary terms.
- **||A||** and **||B||** are the Euclidean (L2) magnitudes of each vector.
- Scores range from **0.0** (no shared weighted terms) to **1.0** (identical directional term profile).
- Zero-magnitude vectors are handled safely and return `0`.
- Results with similarity equal to `0` or below the user's configured minimum threshold (default `0.01`) are filtered out. Remaining results are ranked in descending order.

> **Note:** Relevance percentages shown in Lexora represent `Cosine Similarity × 100%`—a deterministic geometric metric, not an AI confidence score.

---

## Academic Submission

- **Project:** LEXORA — Web-Based Intelligent Question Answering and XML-Based Information Retrieval System
- **Subject:** BAI515B – Information Retrieval
- **Team Members:** Update placeholders in [`src/pages/AboutPage.tsx`](src/pages/AboutPage.tsx) with your five team members, college, department, and faculty guide details before submission.

---

## License

Created for academic educational purposes under **BAI515B – Information Retrieval**.
