import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// In production /api/chat is a serverless function (netlify/functions/chat.ts).
// This serves the same handler during `npm run dev`, reading the server-only
// variables from .env. Those variables are never exposed to browser code.
const devChatApi = (env: Record<string, string>): Plugin => ({
  name: "dev-chat-api",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use("/api/chat", async (req, res) => {
      try {
        const chunks: Buffer[] = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 16_384) break;
          chunks.push(chunk);
        }
        const headers = new Headers();
        for (const [name, value] of Object.entries(req.headers)) {
          if (typeof value === "string") headers.set(name, value);
        }
        const hasBody = req.method !== "GET" && req.method !== "HEAD";
        const request = new Request(`http://${req.headers.host}/api/chat`, {
          method: req.method,
          headers,
          body: hasBody ? Buffer.concat(chunks) : undefined,
        });
        const { handleChat } = await server.ssrLoadModule("/server/chat.ts");
        const response: Response = await handleChat(request, req.socket.remoteAddress ?? "local", {
          GEMINI_API_KEY: env.GEMINI_API_KEY,
          GEMINI_MODEL: env.GEMINI_MODEL,
          GEMINI_GROUNDING: env.GEMINI_GROUNDING,
        });
        res.statusCode = response.status;
        response.headers.forEach((value, name) => res.setHeader(name, value));
        res.end(await response.text());
      } catch (error) {
        console.error("dev-chat-api:", error);
        res.statusCode = 500;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ error: "Internal error." }));
      }
    });
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    server: {
      port: 8080,
    },
    plugins: [react(), devChatApi(env)],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
