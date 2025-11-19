import React, { useState } from "react";
import { motion } from "framer-motion";
import "./AskAI.css";

/**
 * AskAI.jsx
 * - Sends a prompt to your backend at /api/ask-ollama
 * - Backend should proxy to local Ollama (model: "mistral")
 * - Displays the returned text
 */

export default function AskAI() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");

  async function handleAsk(e) {
    e && e.preventDefault();
    setError("");
    setAnswer("");
    if (!prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }
    setLoading(true);

    try {
      const res = await fetch("/api/ask-ollama", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), model: "mistral" })
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `Server returned ${res.status}`);
      }

      const json = await res.json();
      // Expect { success: true, response: "..." }
      if (!json || !json.response) {
        throw new Error("No response from AI");
      }
      setAnswer(json.response);
    } catch (err) {
      console.error("AskAI error:", err);
      setError(
        typeof err === "string" ? err : err.message || "Failed to contact AI"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="askai-page">
      <div className="container py-5">
        <motion.div
          className="askai-card mx-auto"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2>Ask the AI (Mistral — local)</h2>
          <p>Type a question or paste text and press Ask.</p>

          <form onSubmit={handleAsk}>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={6}
              placeholder="Ask the AI something..."
              className="form-control mb-2"
            />

            <div style={{ display: "flex", gap: 8 }}>
              <button
                className="btn btn-primary"
                type="submit"
                disabled={loading}
              >
                {loading ? "Thinking…" : "Ask Mistral"}
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => {
                  setPrompt("");
                  setAnswer("");
                  setError("");
                }}
              >
                Clear
              </button>
            </div>
          </form>

          {error && (
            <div className="alert alert-danger mt-3" role="alert">
              {error}
            </div>
          )}

          {answer && (
            <div className="mt-4">
              <h5>AI response</h5>
              <div className="card p-3">
                <pre style={{ whiteSpace: "pre-wrap", margin: 0 }}>{answer}</pre>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
