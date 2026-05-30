import { File, Directory, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Snippet } from '../types';

const BASE_DIR = new Directory(Paths.document, 'devsnippets');
const EXPORT_DIR = new Directory(BASE_DIR, 'snippets');

function ensureDir() {
  if (!BASE_DIR.exists) BASE_DIR.create({ intermediates: true });
  if (!EXPORT_DIR.exists) EXPORT_DIR.create({ intermediates: true });
}

function sanitize(name: string) {
  return name.replace(/[^a-zA-Z0-9_\- ]/g, '').replace(/\s+/g, '_').toLowerCase().slice(0, 50);
}

export function exportAsTxt(snippet: Snippet): string {
  ensureDir();
  const f = new File(EXPORT_DIR, sanitize(snippet.title) + '.txt');
  f.write(snippet.code);
  return f.uri;
}

export function exportAsJs(snippet: Snippet): string {
  ensureDir();
  const f = new File(EXPORT_DIR, sanitize(snippet.title) + '.js');
  f.write(`// ${snippet.title}\n// Language: ${snippet.language}\n// Tags: ${snippet.tags}\n\n${snippet.code}\n`);
  return f.uri;
}

export function exportAsJson(snippet: Snippet): string {
  ensureDir();
  const f = new File(EXPORT_DIR, sanitize(snippet.title) + '.json');
  f.write(JSON.stringify({ title: snippet.title, code: snippet.code, language: snippet.language, tags: snippet.tags, createdAt: snippet.createdAt }, null, 2));
  return f.uri;
}

export async function shareSnippet(snippet: Snippet) {
  const uri = exportAsTxt(snippet);
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri);
  }
}
