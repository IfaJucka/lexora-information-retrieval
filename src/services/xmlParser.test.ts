import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseKnowledgeXML, XMLParseError } from './xmlParser';

const VALID_SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<knowledgeBase name="Test Corpus" course="BAI515B" version="1.0">
  <record id="TEST-001">
    <question>What is TF-IDF?</question>
    <answer>TF-IDF weights terms by frequency and rarity.</answer>
    <category>Retrieval Models</category>
    <keywords>TF-IDF, weighting, rarity</keywords>
  </record>
  <record id="TEST-002">
    <question>What is XML?</question>
    <answer>XML is a hierarchical markup language.</answer>
    <category>Structured Information</category>
    <keywords>XML, markup, tree</keywords>
  </record>
</knowledgeBase>`;

describe('xmlParser', () => {
  it('parses valid XML into typed KnowledgeRecord entries and metadata', () => {
    const parsed = parseKnowledgeXML(VALID_SAMPLE_XML);
    expect(parsed.metadata.name).toBe('Test Corpus');
    expect(parsed.metadata.course).toBe('BAI515B');
    expect(parsed.metadata.recordCount).toBe(2);
    expect(parsed.records).toHaveLength(2);
    expect(parsed.records[0]).toEqual({
      id: 'TEST-001',
      question: 'What is TF-IDF?',
      answer: 'TF-IDF weights terms by frequency and rarity.',
      category: 'Retrieval Models',
      keywords: ['TF-IDF', 'weighting', 'rarity'],
      rawKeywords: 'TF-IDF, weighting, rarity',
    });
  });

  it('throws XMLParseError for empty input', () => {
    expect(() => parseKnowledgeXML('')).toThrow(XMLParseError);
    expect(() => parseKnowledgeXML('   ')).toThrow(XMLParseError);
  });

  it('throws XMLParseError for malformed XML', () => {
    expect(() => parseKnowledgeXML('<knowledgeBase><record id="1"></knowledgeBase>')).toThrow(
      XMLParseError,
    );
  });

  it('throws XMLParseError when root element is not <knowledgeBase>', () => {
    expect(() => parseKnowledgeXML('<dataset><record id="1" /></dataset>')).toThrow(
      XMLParseError,
    );
  });

  it('throws XMLParseError when duplicate record IDs exist', () => {
    const duplicate = VALID_SAMPLE_XML.replace('TEST-002', 'TEST-001');
    expect(() => parseKnowledgeXML(duplicate)).toThrow(/Duplicate record ID/);
  });

  it('throws XMLParseError when a required child element is missing or empty', () => {
    const missingAnswer = VALID_SAMPLE_XML.replace(
      '<answer>TF-IDF weights terms by frequency and rarity.</answer>',
      '<answer>   </answer>',
    );
    expect(() => parseKnowledgeXML(missingAnswer)).toThrow(/missing a valid <answer>/);
  });

  it('parses the actual public/data/knowledge.xml dataset with 33 unique valid records', () => {
    const xmlPath = resolve(process.cwd(), 'public/data/knowledge.xml');
    const xmlText = readFileSync(xmlPath, 'utf-8');
    const parsed = parseKnowledgeXML(xmlText);

    expect(parsed.metadata.course).toBe('BAI515B');
    expect(parsed.records).toHaveLength(33);
    const ids = parsed.records.map((r) => r.id);
    expect(new Set(ids).size).toBe(33);
    expect(ids).toContain('IR-029');
    expect(ids).toContain('IR-030');
    expect(ids).toContain('IR-031');
    expect(ids).toContain('IR-032');
    expect(ids).toContain('IR-033');
    expect(parsed.records.every((r) => r.id && r.question && r.answer && r.keywords.length > 0)).toBe(
      true,
    );
  });
});
