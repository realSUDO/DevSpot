import { File, Directory, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Snippet } from '../types';

function ensureDir() {
  const baseDir = new Directory(Paths.document, 'devsnippets');
  const exportDir = new Directory(baseDir, 'snippets');
  if (!baseDir.exists) baseDir.create({ intermediates: true });
  if (!exportDir.exists) exportDir.create({ intermediates: true });
  return exportDir;
}

function sanitize(name: string) {
  return name.replace(/[^a-zA-Z0-9_\- ]/g, '').replace(/\s+/g, '_').toLowerCase().slice(0, 50);
}

export function exportAsTxt(snippet: Snippet): string {
  const exportDir = ensureDir();
  const f = new File(exportDir, sanitize(snippet.title) + '.txt');
  f.write(snippet.code);
  return f.uri;
}

export function exportAsJs(snippet: Snippet): string {
  const exportDir = ensureDir();
  const f = new File(exportDir, sanitize(snippet.title) + '.js');
  f.write(`// ${snippet.title}\n// Language: ${snippet.language}\n// Tags: ${snippet.tags}\n\n${snippet.code}\n`);
  return f.uri;
}

export function exportAsJson(snippet: Snippet): string {
  const exportDir = ensureDir();
  const f = new File(exportDir, sanitize(snippet.title) + '.json');
  f.write(JSON.stringify({ title: snippet.title, code: snippet.code, language: snippet.language, tags: snippet.tags, createdAt: snippet.createdAt }, null, 2));
  return f.uri;
}

export async function shareSnippet(snippet: Snippet) {
  const uri = exportAsTxt(snippet);
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri);
  }
}
