export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
  tier: number;
}

export interface AuthResponse {
  token: string;
  refresh_token: string;
  user: User;
}

export interface ModelConfig {
  id: number;
  display_name: string;
  ollama_name: string;
  description?: string;
  system_prompt: string;
  tier: number;
  sort_order?: number;
  is_active: boolean;
  is_default: boolean;
  max_tokens: number;
  think_default: boolean;
  search_default: boolean;
  search_enabled: boolean;
  think_enabled: boolean;
  supports_vision: boolean;
  supports_files: boolean;
  created_at: string;
}

export interface Persona {
  id: number;
  name: string;
  description: string;
  system_prompt: string;
  icon: string;
  is_active: boolean;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  images?: string[];
}

export interface ChatAttachment {
  name?: string;
  type?: "image" | "document";
  previewUrl?: string;
  id?: number;
  filename?: string;
  mime_type?: string;
  size_bytes?: number;
  is_image?: boolean;
}

export interface SearchStep {
  query: string;
  timestamp: number; // epoch ms
  type?: "search" | "fetch" | "bash";
  description?: string;
  reasoning?: string; // inner monologue AI sebelum step ini
}

export interface ChatHistory {
  id: number;
  session_id: string;
  role: "user" | "assistant";
  content: string;
  thinking?: string;
  thinking_duration_ms?: number; // total durasi thinking dari mulai sampe selesai
  tool_used?: string;
  token_count: number;
  is_partial: boolean;
  created_at: string;
  attachments?: ChatAttachment[];
  searchResults?: SearchResult[];
  searchSteps?: SearchStep[]; // list of queries yang dilakukan
  branches?: MessageBranchInfo[];
  branch_count?: number;
  active_branch_index?: number;
  branch_type?: "edit" | "try_again";
}

export interface ChatSession {
  id: number;
  session_id: string;
  user_id?: number;
  model_config_id: number;
  persona_id?: number;
  title: string;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface SearchResult {
  title: string;
  url: string;
  description: string;
}

export interface SSEEvent {
  type: "content" | "thinking" | "searching" | "search_result" | "fetching_url" | "fetch_result" | "reasoning" | "bash_start" | "bash_exec" | "done" | "error" | "message_saved";
  content?: string;
  query?: string;
  results?: SearchResult[];
  partial?: boolean;
  message?: string;
  message_id?: number;
  branch_id?: number;
  user_message_id?: number;
}

export interface Setting {
  key: string;
  value: string;
}

export interface APIKey {
  id: number;
  user_id: number;
  name: string;
  key: string;
  permissions: string[];
  token_quota: number;
  token_used: number;
  is_active: boolean;
  last_used_at?: string;
  created_at: string;
}

export interface MessageBranchInfo {
  id: number;
  branch_index: number;
  is_active: boolean;
  user_content?: string;
  assistant_history_id?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}