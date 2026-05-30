export type Snippet = {
  id: string;
  title: string;
  code: string;
  language: string;
  tags: string;
  isFavorite: number;
  explanation: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SnippetInput = {
  title: string;
  code: string;
  language: string;
  tags: string;
};
