export interface SearchParams {
  indexName: string;
  query: string;
}

export interface SearchResult {
  id: string;
  type: string;
  title: string;
  description: string;
  url: string;
  preview?: string;
}
