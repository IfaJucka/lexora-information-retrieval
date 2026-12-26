import {
  BookOpen,
  Building2,
  CheckCircle2,
  Code2,
  GraduationCap,
  UserCheck,
  Users,
} from 'lucide-react';
import { LexoraLogo } from '../components/LexoraLogo';

const OBJECTIVES = [
  'Store and organize at least 25 domain-accurate Information Retrieval question-answer records inside a valid, self-describing XML dataset.',
  'Parse structured XML records directly in the browser using the native DOMParser API without relying on a backend database or external AI service.',
  'Implement a mathematically faithful text preprocessing pipeline covering lowercasing, punctuation removal, tokenization, and English stop-word filtering.',
  'Compute TF-IDF document and query vectors over a unified shared vocabulary and rank records deterministically using Cosine Similarity.',
  'Provide complete retrieval transparency by showing matched terms, XML record IDs, TF-IDF breakdowns, and geometric similarity scores.',
  'Deliver an accessible, responsive, editorial user experience with live session analytics and warm light/dark themes.',
];

const TECHNOLOGIES = [
  { name: 'React 18', role: 'Component-based user interface' },
  { name: 'TypeScript', role: 'Typed retrieval algorithms & UI' },
  { name: 'Vite', role: 'Fast dev server & bundler' },
  { name: 'Tailwind CSS', role: 'Design tokens & responsive layout' },
  { name: 'XML + DOMParser', role: 'Structured dataset storage & parsing' },
  { name: 'TF-IDF & Cosine Similarity', role: 'Vector Space Model ranking' },
  { name: 'Lucide React', role: 'Minimal editorial iconography' },
  { name: 'Vitest + jsdom', role: 'Automated retrieval unit tests' },
];

const TEAM_MEMBERS = [
  { slNo: '01', name: 'Ifa Jucka', usn: '2AB24CI025' },
  { slNo: '02', name: 'Safwa', usn: '2AB24CI021' },
  { slNo: '03', name: 'Hajira Neha', usn: '2AB24CI023' },
  { slNo: '04', name: 'Hafsa', usn: '2AB24CI022' },
  { slNo: '05', name: 'Umaima Rafa', usn: '2AB24CI054' },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-10 pt-8 sm:px-6 sm:pb-12 sm:pt-10 lg:px-8 animate-fade-up">
      {/* Header */}
      <header className="border-b border-border pb-6 sm:pb-8">
        <LexoraLogo size="lg" showTagline />
        <h1 className="mt-5 font-serif text-[1.85rem] font-semibold leading-[1.2] text-maroon sm:mt-6 sm:text-4xl">
          Web-Based Intelligent Question Answering &amp; XML-Based Information Retrieval
          System
        </h1>
        <p className="mt-3.5 max-w-3xl text-[0.95rem] leading-relaxed text-muted sm:mt-4 sm:text-base">
          Lexora is an academic Information Retrieval application built for{' '}
          <strong className="text-ink">BAI515B – Information Retrieval</strong>. It
          demonstrates how structured XML documents can be parsed, vectorized, and ranked
          entirely on the client side using classical Vector Space Model mathematics.
        </p>
      </header>

      {/* Problem statement & academic details */}
      <section className="mt-8 grid gap-5 sm:mt-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="editorial-card rounded-2xl p-5 sm:p-8">
          <h2 className="font-serif text-xl font-semibold text-ink sm:text-2xl">
            Problem Statement
          </h2>
          <p className="mt-3 text-sm leading-[1.75] text-muted sm:text-[0.95rem]">
            As educational collections and technical knowledge bases grow, locating
            accurate answers through manual browsing or naive exact-match keyword lookup
            becomes slow and error-prone. Exact-match search fails whenever users phrase
            questions differently from stored text, while opaque black-box chatbots obscure
            why an answer was selected or fabricate unsupported content.
          </p>
          <p className="mt-3 text-sm leading-[1.75] text-muted sm:text-[0.95rem]">
            Lexora solves this by pairing a clean, human-readable XML knowledge base with
            deterministic TF-IDF weighting and Cosine Similarity ranking—producing relevant,
            verifiable answers with full mathematical explainability.
          </p>
        </div>

        <div className="editorial-card flex flex-col justify-between rounded-2xl p-5 sm:p-8">
          <div>
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-maroon-soft text-maroon">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-serif text-xl font-semibold text-ink">
              Academic Details
            </h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <BookOpen
                  className="mt-0.5 h-4 w-4 shrink-0 text-terracotta"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.11em] text-muted">
                    Subject
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    BAI515B – Information Retrieval
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Building2
                  className="mt-0.5 h-4 w-4 shrink-0 text-terracotta"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.11em] text-muted">
                    Institution
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    Anjuman Institute of Technology and Management
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <GraduationCap
                  className="mt-0.5 h-4 w-4 shrink-0 text-terracotta"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.11em] text-muted">
                    Department
                  </dt>
                  <dd className="mt-0.5 leading-snug text-ink">
                    Department of Computer Science Engineering – Artificial Intelligence
                    and Machine Learning (CSE – AIML)
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <UserCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-terracotta"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.11em] text-muted">
                    Faculty Guide
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">Ms. Veena</dd>
                </div>
              </div>
            </dl>
          </div>
          <div className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-terracotta" aria-hidden="true" />
            <span>Academic Year 2026</span>
          </div>
        </div>
      </section>

      {/* Project Team */}
      <section className="mt-12 sm:mt-14">
        <div className="flex items-center gap-2.5">
          <Users className="h-5 w-5 shrink-0 text-maroon" aria-hidden="true" />
          <h2 className="font-serif text-xl font-semibold text-ink sm:text-2xl">
            Project Team
          </h2>
        </div>
        <p className="mt-2 text-sm text-muted">
          Department of Computer Science Engineering – Artificial Intelligence and
          Machine Learning (CSE – AIML)
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TEAM_MEMBERS.map(({ slNo, name, usn }) => (
            <div
              key={usn}
              className="editorial-card flex items-center gap-4 rounded-2xl p-5 transition-colors hover:border-maroon/40"
            >
              <div
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-maroon/20 bg-maroon-soft font-serif text-lg font-semibold text-maroon"
              >
                {getInitials(name)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[0.68rem] font-medium uppercase tracking-[0.08em] text-terracotta">
                    No. {slNo}
                  </span>
                </div>
                <h3 className="mt-0.5 truncate font-serif text-lg font-semibold text-ink">
                  {name}
                </h3>
                <p className="mt-1 inline-flex rounded-md border border-border bg-bg px-2 py-0.5 font-mono text-xs text-muted">
                  {usn}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Objectives */}
      <section className="mt-12 sm:mt-14">
        <h2 className="font-serif text-xl font-semibold text-ink sm:text-2xl">
          Project Objectives
        </h2>
        <div className="editorial-card mt-5 rounded-2xl p-5 sm:p-8">
          <ul className="grid gap-4 sm:grid-cols-2">
            {OBJECTIVES.map((obj) => (
              <li
                key={obj}
                className="flex items-start gap-3 text-sm leading-relaxed text-ink/90"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-terracotta"
                  aria-hidden="true"
                />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Technologies used */}
      <section className="mt-12 sm:mt-14">
        <div className="flex items-center gap-2.5">
          <Code2 className="h-5 w-5 shrink-0 text-maroon" aria-hidden="true" />
          <h2 className="font-serif text-xl font-semibold text-ink sm:text-2xl">
            Technologies Used
          </h2>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
          {TECHNOLOGIES.map(({ name, role }) => (
            <div key={name} className="editorial-card rounded-xl p-4">
              <p className="font-serif text-base font-semibold text-maroon">{name}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{role}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
