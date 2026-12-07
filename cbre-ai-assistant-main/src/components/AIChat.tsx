import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Mic, Sparkles, ExternalLink, Loader2, X } from "lucide-react";
import { queryAI, type ChatMessage, type AIResponse } from "@/lib/gemini";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

interface AIChatProps {
  className?: string;
  onClose?: (messages: ChatMessage[]) => void;
  initialMessages?: ChatMessage[];
}

const AIChat = ({ className, onClose, initialMessages }: AIChatProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>(
    initialMessages && initialMessages.length > 0
      ? initialMessages
      : [{
          role: 'assistant',
          content: "Hi! I'm your AI real estate assistant powered by Gemini. Ask me anything about properties, market trends, or risks. I answer from this app's sample property dataset and, where available, check claims against Google Search.",
          timestamp: new Date().toISOString(),
        }]
  );
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [lastResponse, setLastResponse] = useState<AIResponse | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleClose = () => {
    onClose?.(messages);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: input,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await queryAI(userMessage.content);

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: response.answer,
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      setLastResponse(response);
    } catch (error) {
      const reason = error instanceof Error ? error.message : "The assistant is unavailable right now.";
      toast.error(reason);
      setLastResponse(null);
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: `Sorry, I couldn't answer that. ${reason}`,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, assistantMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceInput = () => {
    // TODO: Implement voice input using Web Speech API
    /*
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
    };
    recognition.start();
    */
    toast.info("Voice input - Coming soon!");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const suggestedQuestions = [
    "What are the key risks for Class A office space in downtown Austin?",
    "Find me industrial properties near Port of Long Beach",
    "Show me properties with trust scores above 90",
    "What's the market trend for retail in Miami?",
  ];

  return (
    <Card className={`glass flex flex-col h-full ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-border/50 flex items-center gap-2 flex-shrink-0">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center animate-pulse-glow">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold">AI Assistant</h3>
          <p className="text-xs text-muted-foreground">Powered by Gemini</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            Real-time
          </Badge>
          {onClose && (
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 rounded-md bg-background/80 hover:bg-background border border-border/50 hover:scale-110 transition-all"
              onClick={handleClose} 
              aria-label="Close assistant"
            >
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 min-h-0 p-4" ref={scrollRef}>
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                }`}
              >
                {message.role === 'assistant' ? (
                  <div className="text-sm prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown
                      components={{
                        p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                        ul: ({ children }) => <ul className="list-disc list-inside mb-2">{children}</ul>,
                        ol: ({ children }) => <ol className="list-decimal list-inside mb-2">{children}</ol>,
                        li: ({ children }) => <li className="mb-1">{children}</li>,
                        strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                        em: ({ children }) => <em className="italic">{children}</em>,
                        h1: ({ children }) => <h1 className="text-lg font-bold mb-2">{children}</h1>,
                        h2: ({ children }) => <h2 className="text-base font-bold mb-2">{children}</h2>,
                        h3: ({ children }) => <h3 className="text-sm font-bold mb-1">{children}</h3>,
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                )}
                <p className="text-xs opacity-70 mt-2">
                  {new Date(message.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-lg p-3 flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Thinking...</span>
              </div>
            </div>
          )}

          {/* Confidence & sources for the latest answer */}
          {lastResponse && !isLoading && messages[messages.length - 1]?.role === 'assistant' && (
            <Card className="bg-muted/50 p-3 animate-slide-up">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                {lastResponse.confidence !== null && (
                  <Badge
                    variant="outline"
                    className={`text-xs ${
                      lastResponse.confidence >= 80 ? 'border-green-500 text-green-600' :
                      lastResponse.confidence >= 60 ? 'border-yellow-500 text-yellow-600' :
                      'border-red-500 text-red-600'
                    }`}
                    title="The model's own estimate of how well supported this answer is"
                  >
                    Model confidence: {lastResponse.confidence}%
                  </Badge>
                )}
                <Badge variant="secondary" className="text-xs">
                  {lastResponse.grounded ? 'Checked with Google Search' : 'Not checked against the web'}
                </Badge>
              </div>

              {lastResponse.trust_breakdown && (
                <div className="space-y-1.5 text-xs">
                  {lastResponse.trust_breakdown.agreements && (
                    <div className="bg-green-500/10 p-2 rounded">
                      <span className="font-medium">Agreements:</span> {lastResponse.trust_breakdown.agreements}
                    </div>
                  )}
                  {lastResponse.trust_breakdown.conflicts && (
                    <div className="bg-yellow-500/10 p-2 rounded">
                      <span className="font-medium">Conflicts:</span> {lastResponse.trust_breakdown.conflicts}
                    </div>
                  )}
                  {lastResponse.trust_breakdown.missing && (
                    <div className="bg-red-500/10 p-2 rounded">
                      <span className="font-medium">Missing:</span> {lastResponse.trust_breakdown.missing}
                    </div>
                  )}
                </div>
              )}

              {lastResponse.sources.length > 0 && (
                <div className="mt-3 pt-3 border-t border-border/30">
                  <div className="text-xs font-semibold mb-2">Sources</div>
                  <div className="space-y-2">
                    {lastResponse.sources.map((source, idx) => {
                      const isLink = /^https?:\/\//i.test(source.url);
                      return (
                        <div key={idx} className="flex items-start gap-2 text-xs bg-background/50 p-2 rounded">
                          {isLink && <ExternalLink className="h-3 w-3 mt-0.5 flex-shrink-0 text-primary" />}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              {isLink ? (
                                <a
                                  href={source.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-medium hover:text-primary transition-colors break-words"
                                >
                                  {source.name}
                                </a>
                              ) : (
                                <span className="font-medium">{source.name}</span>
                              )}
                              {source.type && (
                                <Badge variant="secondary" className="text-[10px] px-1 py-0">
                                  {source.type}
                                </Badge>
                              )}
                            </div>
                            {source.snippet && (
                              <div className="text-muted-foreground mt-1">{source.snippet}</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>
      </ScrollArea>

      {/* Suggested questions */}
      {messages.length === 1 && (
        <div className="px-4 pb-3 flex-shrink-0">
          <div className="text-xs text-muted-foreground mb-2">Try asking:</div>
          <div className="flex flex-wrap gap-2">
            {suggestedQuestions.slice(0, 2).map((question, idx) => (
              <Button
                key={idx}
                variant="outline"
                size="sm"
                className="text-xs h-auto py-2"
                onClick={() => setInput(question)}
              >
                {question}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-border/50 flex-shrink-0">
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={handleVoiceInput}
            className="flex-shrink-0"
          >
            <Mic className="h-4 w-4" />
          </Button>
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            maxLength={1000}
            placeholder="Ask anything about real estate..."
            className="flex-1"
            disabled={isLoading}
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="flex-shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default AIChat;
