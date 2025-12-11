export interface FileSet {
  id: string;
  name: string;
}

export type Role = 'user' | 'assistant' | 'system';

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
  sources?: string[]; // Optional sources from RAG
}

export interface RagResponse {
  // We assume the RAG package returns a structure that contains text chunks.
  // Since the exact shape wasn't provided, we'll try to adapt based on common patterns.
  results?: Array<{ text: string; source?: string }>;
  data?: any; // Fallback
}

export interface AIResponse {
  choices?: Array<{ message: { content: string } }>;
  output?: string; // Some Domo endpoints return direct output
  response?: string;
}
