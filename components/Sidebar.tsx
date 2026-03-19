"use client";
import { useState } from "react";

export interface ChatHistoryItem {
  id: string;
  title: string;
  type: "chat" | "kundli";
  timestamp: Date;
}

interface Props {
  history: ChatHistoryItem[];
  activeChatId: string;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
}

export default function Sidebar({ history, activeChatId, onNewChat, onSelectChat, onDeleteChat }: Props) {
  const [search, setSearch] = useState("");
  const [hovered, setHovered] = useState<string | null>(null);

  const filtered = history.filter(h =>
    h.title.toLowerCase().includes(search.toLowerCase())
  );

  const grouped = {
    today: filtered.filter(h => isToday(h.timestamp)),
    older: filtered.filter(h => !isToday(h.timestamp)),
  };

  return (
    <aside style={{
      width: 260, flexShrink: 0, height: "100vh", position: "fixed", left: 0, top: 0,
      background: "#fff", borderRight: "1px solid var(--border)",
      display: "flex", flexDirection: "column", zIndex: 40,
    }}>
      
      <div style={{ padding: "16px 16px 12px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <div style={{
            background: "linear-gradient(135deg, var(--saffron), var(--gold))",
            width: 34, height: 34, borderRadius: 9,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
          }}>☿</div>
          <span className="font-display" style={{ fontSize: 20, fontWeight: 600, color: "var(--charcoal)" }}>
            Astrozence
          </span>
        </div>

       
        <button onClick={onNewChat} style={{
          width: "100%", padding: "9px 14px", borderRadius: 10, border: "1px solid var(--border)",
          background: "#fff", color: "var(--charcoal)", fontSize: 13, fontWeight: 500,
          cursor: "pointer", display: "flex", alignItems: "center", gap: 8,
          transition: "all 0.15s", fontFamily: "inherit",
        }}
          onMouseEnter={e => (e.currentTarget.style.background = "var(--saffron-pale)")}
          onMouseLeave={e => (e.currentTarget.style.background = "#fff")}
        >
          <span style={{ fontSize: 16 }}>✦</span> New Chat
        </button>
      </div>

      <div style={{ padding: "10px 12px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", fontSize: 13, color: "var(--muted)" }}>🔍</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search chats..."
            style={{
              width: "100%", padding: "8px 10px 8px 30px",
              borderRadius: 8, border: "1px solid var(--border)",
              fontSize: 13, outline: "none", background: "var(--bg)",
              color: "var(--charcoal)", fontFamily: "inherit",
            }}
          />
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "8px 8px" }}>
        {grouped.today.length > 0 && (
          <>
            <p style={{ fontSize: 11, fontWeight: 600, color: "var(--muted)", padding: "6px 8px 4px", letterSpacing: "0.06em", textTransform: "uppercase" }}>Today</p>
            {grouped.today.map(item => (
              <HistoryItem key={item.id} item={item} active={item.id === activeChatId}
                hovered={hovered === item.id}
                onHover={setHovered}
                onSelect={() => onSelectChat(item.id)}
                onDelete={() => onDeleteChat(item.id)} />
            ))}
          </>
        )}
        {grouped.older.length > 0 && (
          <>
            <p style={{ fontSize: 11, fontWeight: 600, color: "var(--muted)", padding: "10px 8px 4px", letterSpacing: "0.06em", textTransform: "uppercase" }}>Earlier</p>
            {grouped.older.map(item => (
              <HistoryItem key={item.id} item={item} active={item.id === activeChatId}
                hovered={hovered === item.id}
                onHover={setHovered}
                onSelect={() => onSelectChat(item.id)}
                onDelete={() => onDeleteChat(item.id)} />
            ))}
          </>
        )}
        {filtered.length === 0 && (
          <p style={{ textAlign: "center", color: "var(--muted)", fontSize: 13, marginTop: 40 }}>No chats yet</p>
        )}
      </div>

      <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)", fontSize: 12, color: "var(--muted)" }}>
        <div style={{ display: "flex", gap: 16 }}>
          {["About", "Blog", "Policies"].map(l => (
            <a key={l} href="#" style={{ color: "var(--muted)", textDecoration: "none" }}
              className="hover:text-orange-500">{l}</a>
          ))}
        </div>
      </div>
    </aside>
  );
}

function HistoryItem({ item, active, hovered, onHover, onSelect, onDelete }: {
  item: ChatHistoryItem; active: boolean; hovered: boolean;
  onHover: (id: string | null) => void;
  onSelect: () => void; onDelete: () => void;
}) {
  return (
    <div
      onClick={onSelect}
      onMouseEnter={() => onHover(item.id)}
      onMouseLeave={() => onHover(null)}
      style={{
        display: "flex", alignItems: "center", gap: 8, padding: "8px 10px",
        borderRadius: 8, cursor: "pointer", transition: "all 0.15s",
        background: active ? "var(--saffron-pale)" : hovered ? "#fafaf8" : "transparent",
        border: active ? "1px solid rgba(232,115,42,0.2)" : "1px solid transparent",
        marginBottom: 2,
      }}
    >
      <span style={{ fontSize: 14, flexShrink: 0 }}>{item.type === "kundli" ? "🔯" : "💬"}</span>
      <span style={{
        flex: 1, fontSize: 13, color: active ? "var(--saffron)" : "var(--charcoal)",
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: active ? 500 : 400,
      }}>{item.title}</span>
      {hovered && (
        <button onClick={e => { e.stopPropagation(); onDelete(); }} style={{
          border: "none", background: "none", cursor: "pointer",
          color: "var(--muted)", fontSize: 13, padding: "0 2px", flexShrink: 0,
        }}>✕</button>
      )}
    </div>
  );
}

function isToday(date: Date) {
  const now = new Date();
  return date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();
}
