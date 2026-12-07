// Client for the AI assistant. The browser talks only to our own /api/chat
// endpoint; the Gemini key and prompt live on the server (server/chat.ts).

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export interface AIResponse {
  answer: string;
  /** The model's own 0-100 estimate, or null if it gave none. */
  confidence: number | null;
  /** True when Google Search results back this answer. */
  grounded: boolean;
  sources: Array<{
    name: string;
    url: string;
    snippet: string;
    type: string;
  }>;
  trust_breakdown?: {
    internal_used: boolean;
    external_count: number;
    agreements: string;
    conflicts: string;
    missing: string;
  };
}

/** Asks the assistant a question. Throws an Error with a user-readable message on failure. */
export const queryAI = async (question: string): Promise<AIResponse> => {
  let response: Response;
  try {
    response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });
  } catch {
    throw new Error("Couldn't reach the assistant. Check your connection and try again.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || !data || typeof data.answer !== 'string') {
    throw new Error(
      typeof data?.error === 'string' ? data.error : 'The assistant is unavailable right now. Please try again.',
    );
  }
  return {
    ...data,
    sources: Array.isArray(data.sources) ? data.sources : [],
  } as AIResponse;
};

export const getTrustScoreColor = (score: number): string => {
  if (score >= 80) return 'trust-high';
  if (score >= 60) return 'trust-medium';
  return 'trust-low';
};

export const getTrustScoreLabel = (score: number): string => {
  if (score >= 90) return 'Excellent';
  if (score >= 80) return 'Very Good';
  if (score >= 70) return 'Good';
  if (score >= 60) return 'Fair';
  return 'Needs Review';
};
