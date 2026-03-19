"use client";
import { useState } from "react";

export default function Navbar() {
  const [lang, setLang] = useState("English");
  return (
    <nav style={{ background: "#fff", borderBottom: "1px solid var(--border)" }}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-3">
      
      <div className="flex items-center gap-2">
        <div style={{
          background: "linear-gradient(135deg, var(--saffron), var(--gold))",
          width: 40, height: 40, borderRadius: 10,
          display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          <span style={{ fontSize: 18 }}>☿</span>
        </div>
        <div>
          <span className="font-display" style={{ fontSize: 22, fontWeight: 600, color: "var(--charcoal)" }}>
            Astrozence
          </span>
        </div>
      </div>

     
      <div className="flex items-center gap-1 mr-auto ml-4">
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          style={{ border: "1px solid var(--border)", borderRadius: 8, padding: "4px 10px",
            fontSize: 13, color: "var(--muted)", background: "#fff", cursor: "pointer" }}>
          <option>English</option>
          <option>Hindi</option>
          <option>Sanskrit</option>
        </select>
      </div>

      <div className="flex items-center gap-6">
        {["About", "Blog", "Contact"].map(l => (
          <a key={l} href="#" style={{ color: "var(--muted)", fontSize: 14, textDecoration: "none", fontWeight: 400 }}
            className="hover:text-orange-500 transition-colors">{l}</a>
        ))}
        <div className="relative">
          <a href="#" style={{ color: "var(--muted)", fontSize: 14, textDecoration: "none" }}>Policies ▾</a>
        </div>
      </div>
    </nav>
  );
}
