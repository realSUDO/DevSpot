# DevSnippets

DevSnippets is an offline-first Expo and React Native utility for storing, searching, organizing, explaining, and exporting reusable code snippets.

## Database Structure

Snippet data is stored locally in SQLite in the `snippets` table. Each row contains:

- `id`
- `title`
- `code`
- `language`
- `tags`
- `isFavorite`
- `explanation`
- `createdAt`
- `updatedAt`

The database service provides create, read, update, delete, search, favorite, and AI explanation persistence operations.

## Offline Storage

Core snippet workflows read and write SQLite directly, so creating, editing, deleting, searching, and viewing favorite snippets continue to work without an internet connection.

AsyncStorage stores application preferences. SecureStore stores the AI provider API key.

## File Management

Expo FileSystem stores managed files under the app document directory:

```text
devsnippets/
  attachments/
    archive/
    copied/
    imports/
    resources/
    <snippet-id>/
  snippets/
```

The Library Attachments tab supports:

- Adding images from the device gallery
- Attaching screenshots to a selected snippet
- Importing arbitrary local files
- Downloading starter resources
- Browsing stored folders
- Copying files
- Moving files
- Deleting files

Exported snippets are stored locally in `.txt`, `.js`, or `.json` format and appear in the Library Exports tab.

## AI Integration Workflow

The Settings screen stores a Groq API key securely on-device. From a snippet details screen, the user can request an explanation. The app sends the selected code and language to the configured AI provider, then stores the returned summary, walkthrough, and improvement suggestions in SQLite alongside the snippet.

AI generation requires internet access. Previously saved explanations remain available offline.

## Sharing

The snippet details screen can export snippets locally and share exported `.txt` files with other applications through Expo Sharing.
