const express = require("express");
const router = express.Router();

const fetch = global.fetch; // Node 22 already includes fetch

router.post("/ask-ollama", async (req, res) => {
  try {
    const { prompt, model } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Missing prompt" });
    }

    const usedModel = model || "mistral";

    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: usedModel,
        prompt,
        stream: false,
      }),
    });

    const json = await response.json();
    return res.json({ success: true, model: usedModel, output: json.response });

  } catch (err) {
    console.error("Ollama error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
