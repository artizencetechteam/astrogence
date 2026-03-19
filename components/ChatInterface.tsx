"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import BirthForm from "./BirthForm";
import Sidebar, { ChatHistoryItem } from "./Sidebar";
import ReactMarkdown from "react-markdown";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  type?: "text" | "form";
  formSubmitted?: boolean;
}

interface Chat {
  id: string;
  messages: Message[];
  apiMessages: { role: string; content: string }[];
  title: string;
  type: "chat" | "kundli";
  timestamp: Date;
}

const AVATAR = (
  <div style={{
    width: 36, height: 36, borderRadius: "50%", flexShrink: 0,
    background: "linear-gradient(135deg, var(--saffron), var(--gold))",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 16, boxShadow: "0 2px 8px rgba(232,115,42,0.3)",
  }}>☿</div>
);

const USER_AVATAR = (
  <div style={{
    width: 36, height: 36, borderRadius: "50%", flexShrink: 0,
    background: "var(--charcoal)", display: "flex", alignItems: "center",
    justifyContent: "center", fontSize: 14, color: "#fff",
  }}>✦</div>
);

function makeWelcomeMessages(): Message[] {
  return [
    { id: "welcome", role: "assistant", content: "Namaste 🙏 Welcome to **Astrozence**. I am your personal Vedic astrology guide.\n\nTo prepare your birth chart (Kundli), I need a few details about you. Please fill in the form below:", type: "text" },
    { id: "form-1", role: "assistant", content: "", type: "form" },
  ];
}

function makeNewChat(): Chat {
  return {
    id: `chat-${Date.now()}`,
    messages: makeWelcomeMessages(),
    apiMessages: [],
    title: "New Kundli Reading",
    type: "kundli",
    timestamp: new Date(),
  };
}

export default function ChatInterface() {
  const [chats, setChats] = useState<Chat[]>([makeNewChat()]);
  const [activeChatId, setActiveChatId] = useState<string>(() => {
    const c = makeNewChat();
    return c.id;
  });
  const [streaming, setStreaming] = useState(false);
  const [typingId, setTypingId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  
  useEffect(() => {
    const initial = makeNewChat();
    setChats([initial]);
    setActiveChatId(initial.id);
 
  }, []);

  const activeChat = chats.find(c => c.id === activeChatId) ?? chats[0];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages, typingId]);

  const updateChat = useCallback((chatId: string, updater: (chat: Chat) => Chat) => {
    setChats(prev => prev.map(c => c.id === chatId ? updater(c) : c));
  }, []);

  const streamReply = useCallback(async (chatId: string, userMessage: string, userApiMsg: string) => {
    setChats(prev => prev.map(c => c.id === chatId
      ? { ...c, apiMessages: [...c.apiMessages, { role: "user", content: userApiMsg }] }
      : c
    ));

    const assistantId = `ast-${Date.now()}`;
    setTypingId(assistantId);
    setChats(prev => prev.map(c => c.id === chatId
      ? { ...c, messages: [...c.messages, { id: assistantId, role: "assistant", content: "", type: "text" }] }
      : c
    ));

    const chat = chats.find(c => c.id === chatId);
    const apiMsgs = [...(chat?.apiMessages ?? []), { role: "user", content: userApiMsg }];

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMsgs }),
      });

      setTypingId(null);
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = decoder.decode(value).split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") break;
            try {
              const { text } = JSON.parse(data);
              fullText += text;
              setChats(prev => prev.map(c => c.id === chatId
                ? { ...c, messages: c.messages.map(m => m.id === assistantId ? { ...m, content: fullText } : m) }
                : c
              ));
            } catch {}
          }
        }
      }

      setChats(prev => prev.map(c => c.id === chatId
        ? { ...c, apiMessages: [...c.apiMessages, { role: "user", content: userApiMsg }, { role: "assistant", content: fullText }] }
        : c
      ));
    } catch {
      setTypingId(null);
      setChats(prev => prev.map(c => c.id === chatId
        ? { ...c, messages: c.messages.map(m => m.id === assistantId ? { ...m, content: "Sorry, something went wrong. Please try again." } : m) }
        : c
      ));
    }
    setStreaming(false);
  }, [chats]);

  const handleFormSubmit = useCallback((data: any) => {
    const chatId = activeChatId;
    updateChat(chatId, c => ({ ...c, messages: c.messages.map(m => m.type === "form" ? { ...m, formSubmitted: true } : m), title: `${data.name}'s Kundli`, type: "kundli" as const }));
    const display = `📋 **Birth Details Submitted**\n**Name:** ${data.name}\n**Gender:** ${data.gender}\n**Born:** ${data.dateTime}\n**Place:** ${data.city || "Not specified"}`;
    const apiMsg = `My name is ${data.name}. Gender: ${data.gender}. I was born on ${data.dateTime}${data.city ? ` in ${data.city}` : ""}${data.lat ? ` (lat: ${data.lat.toFixed(4)}, lng: ${data.lng?.toFixed(4)})` : ""}. Please create my Kundli and give me a detailed Vedic astrology reading.`;
    const userMsgId = `usr-${Date.now()}`;
    updateChat(chatId, c => ({ ...c, messages: [...c.messages, { id: userMsgId, role: "user" as const, content: display, type: "text" as const }] }));
    setStreaming(true);
    streamReply(chatId, display, apiMsg);
  }, [activeChatId, updateChat, streamReply]);

  const handleSend = () => {
    const msg = input.trim();
    if (!msg || streaming) return;
    setInput("");
    const chatId = activeChatId;
    const userMsgId = `usr-${Date.now()}`;
    updateChat(chatId, c => ({
      ...c,
      messages: [...c.messages, { id: userMsgId, role: "user" as const, content: msg, type: "text" as const }],
      title: c.title === "New Kundli Reading" ? msg.slice(0, 32) : c.title,
    }));
    setStreaming(true);
    streamReply(chatId, msg, msg);
  };

  const handleNewChat = () => {
    const newChat = makeNewChat();
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setInput("");
  };

  const handleDeleteChat = (id: string) => {
    setChats(prev => {
      const remaining = prev.filter(c => c.id !== id);
      if (remaining.length === 0) {
        const fresh = makeNewChat();
        setActiveChatId(fresh.id);
        return [fresh];
      }
      if (id === activeChatId) setActiveChatId(remaining[0].id);
      return remaining;
    });
  };

  const historyItems: ChatHistoryItem[] = chats.map(c => ({
    id: c.id, title: c.title, type: c.type, timestamp: c.timestamp,
  }));

  const messages = activeChat?.messages ?? [];

  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--bg)" }}>
      {/* Sidebar */}
      <Sidebar
        history={historyItems}
        activeChatId={activeChatId}
        onNewChat={handleNewChat}
        onSelectChat={setActiveChatId}
        onDeleteChat={handleDeleteChat}
      />

      <div style={{ flex: 1, marginLeft: 260, display: "flex", flexDirection: "column", height: "100vh" }}>
        <div style={{
          position: "sticky", top: 0, background: "rgba(250,250,248,0.95)", backdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--border)", padding: "12px 24px", zIndex: 30,
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <h1 className="font-display" style={{ fontSize: 18, fontWeight: 600, color: "var(--charcoal)", margin: 0 }}>
            {activeChat?.title ?? "Astrozence"}
          </h1>
          <div style={{ display: "flex", gap: 16 }}>
            {["About", "Blog", "Contact"].map(l => (
              <a key={l} href="#" style={{ color: "var(--muted)", fontSize: 13, textDecoration: "none" }}>{l}</a>
            ))}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "24px 0 110px" }}>
          <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 24px" }}>
            {messages.map((msg) => (
              <div key={msg.id} className="msg-anim" style={{ marginBottom: 22 }}>
                {msg.role === "assistant" ? (
                  <div>
                    <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                      {AVATAR}
                      {msg.type === "text" && msg.content && (
                        <div style={{
                          background: "#fff", borderRadius: "4px 16px 16px 16px",
                          padding: "13px 17px", border: "1px solid var(--border)",
                          maxWidth: "72%", lineHeight: 1.7, fontSize: 14,
                          boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
                        }}>
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                      )}
                      {msg.type === "text" && !msg.content && typingId === msg.id && (
                        <div style={{
                          background: "#fff", borderRadius: "4px 16px 16px 16px",
                          padding: "14px 18px", border: "1px solid var(--border)",
                          boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
                          display: "flex", gap: 5, alignItems: "center",
                        }}>
                          <span className="dot-1" style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--saffron)", display: "inline-block" }} />
                          <span className="dot-2" style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--saffron)", display: "inline-block" }} />
                          <span className="dot-3" style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--saffron)", display: "inline-block" }} />
                        </div>
                      )}
                    </div>
                    {msg.type === "form" && !msg.formSubmitted && (
                      <div style={{ marginTop: 12, marginLeft: 48 }}>
                        <BirthForm onSubmit={handleFormSubmit} />
                      </div>
                    )}
                    {msg.type === "form" && msg.formSubmitted && (
                      <div style={{ marginLeft: 48, marginTop: 6 }}>
                        <span style={{ fontSize: 13, color: "var(--muted)", fontStyle: "italic" }}>✓ Birth details submitted</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ display: "flex", gap: 12, alignItems: "flex-start", justifyContent: "flex-end" }}>
                    <div style={{
                      background: "var(--saffron-pale)", borderRadius: "16px 4px 16px 16px",
                      padding: "13px 17px", border: "1px solid rgba(232,115,42,0.2)",
                      maxWidth: "70%", lineHeight: 1.7, fontSize: 14,
                    }}>
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                    {USER_AVATAR}
                  </div>
                )}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        </div>

        <div style={{
          position: "fixed", bottom: 0, right: 0, left: 260,
          background: "rgba(250,250,248,0.96)", backdropFilter: "blur(12px)",
          borderTop: "1px solid var(--border)", padding: "14px 24px",
        }}>
          <div style={{ maxWidth: 720, margin: "0 auto", display: "flex", gap: 10, alignItems: "flex-end" }}>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder="Ask about your horoscope, planets, remedies…"
              rows={1}
              style={{
                flex: 1, padding: "12px 16px", borderRadius: 14, border: "1px solid var(--border)",
                fontSize: 14, outline: "none", background: "#fff", color: "var(--charcoal)",
                resize: "none", fontFamily: "inherit", lineHeight: 1.5,
                boxShadow: "0 2px 12px rgba(0,0,0,0.05)",
              }}
            />
            <button onClick={handleSend} disabled={streaming || !input.trim()} style={{
              width: 44, height: 44, borderRadius: 12, border: "none",
              background: streaming || !input.trim()
                ? "var(--border)"
                : "linear-gradient(135deg, var(--saffron), var(--gold))",
              color: "#fff", fontSize: 18, cursor: streaming || !input.trim() ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s", flexShrink: 0,
              boxShadow: streaming || !input.trim() ? "none" : "0 4px 12px rgba(232,115,42,0.4)",
            }}>➤</button>
          </div>
        </div>
      </div>
    </div>
  );
}
