export interface Pagination {
  offset: number;
  limit: number;
  total: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
}

export interface Chat {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface CreateChatResponse {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface SendMessageResponse {
  id: string;
  session_id: string;
  role: 'assistant';
  content: string;
  created_at: string;
}

