// Netlify adapter for the chat handler: served at /api/chat.
import { handleChat } from "../../server/chat";

export default (request: Request, context: { ip?: string }) =>
  handleChat(
    request,
    context.ip ||
      request.headers.get("x-nf-client-connection-ip") ||
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      "unknown",
    {
      GEMINI_API_KEY: process.env.GEMINI_API_KEY,
      GEMINI_MODEL: process.env.GEMINI_MODEL,
      GEMINI_GROUNDING: process.env.GEMINI_GROUNDING,
    },
  );

export const config = { path: "/api/chat" };
