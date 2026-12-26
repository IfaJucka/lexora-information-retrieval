import type {
  KnowledgeCorpusMetadata,
  KnowledgeRecord,
  ParsedKnowledgeBase,
} from '../types/retrieval';

export class XMLParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'XMLParseError';
  }
}

function getRequiredChildText(parent: Element, tagName: string, recordId: string): string {
  const element = parent.getElementsByTagName(tagName)[0];
  const value = element?.textContent?.trim() ?? '';
  if (!value) {
    throw new XMLParseError(
      `Record "${recordId}" is missing a valid <${tagName}> element.`,
    );
  }
  return value;
}

/**
 * Parses an XML knowledge base string into validated KnowledgeRecord objects
 * using the browser's built-in DOMParser API.
 *
 * Expected structure:
 * <knowledgeBase name="..." course="..." version="...">
 *   <record id="IR-001">
 *     <question>...</question>
 *     <answer>...</answer>
 *     <category>...</category>
 *     <keywords>term1, term2, ...</keywords>
 *   </record>
 * </knowledgeBase>
 */
export function parseKnowledgeXML(xmlString: string): ParsedKnowledgeBase {
  if (!xmlString || typeof xmlString !== 'string' || !xmlString.trim()) {
    throw new XMLParseError('The XML knowledge dataset is empty.');
  }

  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlString, 'application/xml');

  const parserError = xmlDoc.getElementsByTagName('parsererror')[0];
  if (parserError) {
    const details = parserError.textContent?.trim() || 'Malformed XML syntax.';
    throw new XMLParseError(`Failed to parse XML dataset: ${details}`);
  }

  const root = xmlDoc.documentElement;
  if (!root || root.tagName !== 'knowledgeBase') {
    throw new XMLParseError(
      'Invalid XML structure: expected <knowledgeBase> as the root element.',
    );
  }

  const recordNodes = Array.from(root.getElementsByTagName('record'));
  if (recordNodes.length === 0) {
    throw new XMLParseError('The XML knowledge base contains zero <record> elements.');
  }

  const seenIds = new Set<string>();
  const records: KnowledgeRecord[] = [];

  for (let i = 0; i < recordNodes.length; i += 1) {
    const node = recordNodes[i];
    const id = node.getAttribute('id')?.trim() ?? '';

    if (!id) {
      throw new XMLParseError(`Record at index ${i} is missing a required "id" attribute.`);
    }

    if (seenIds.has(id)) {
      throw new XMLParseError(`Duplicate record ID detected in XML dataset: "${id}".`);
    }
    seenIds.add(id);

    const question = getRequiredChildText(node, 'question', id);
    const answer = getRequiredChildText(node, 'answer', id);
    const category = getRequiredChildText(node, 'category', id);
    const rawKeywords = getRequiredChildText(node, 'keywords', id);

    const keywords = rawKeywords
      .split(',')
      .map((kw) => kw.trim())
      .filter((kw) => kw.length > 0);

    if (keywords.length === 0) {
      throw new XMLParseError(`Record "${id}" must contain at least one keyword.`);
    }

    records.push({
      id,
      question,
      answer,
      category,
      keywords,
      rawKeywords,
    });
  }

  const metadata: KnowledgeCorpusMetadata = {
    name: root.getAttribute('name')?.trim() || 'Lexora Knowledge Base',
    course: root.getAttribute('course')?.trim() || 'BAI515B',
    version: root.getAttribute('version')?.trim() || '1.0',
    recordCount: records.length,
  };

  return { metadata, records };
}

/**
 * Fetches and parses the XML knowledge dataset from the public data directory.
 */
export async function loadKnowledgeBase(
  customUrl?: string,
): Promise<ParsedKnowledgeBase> {
  const baseUrl = import.meta.env.BASE_URL || '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const url = customUrl ?? `${normalizedBase}data/knowledge.xml`;

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Accept: 'application/xml, text/xml;q=0.9, */*;q=0.8' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error.';
    throw new XMLParseError(`Unable to fetch XML dataset from "${url}": ${message}`);
  }

  if (!response.ok) {
    throw new XMLParseError(
      `Failed to load XML dataset (HTTP ${response.status} ${response.statusText}) from "${url}".`,
    );
  }

  const xmlText = await response.text();
  return parseKnowledgeXML(xmlText);
}
