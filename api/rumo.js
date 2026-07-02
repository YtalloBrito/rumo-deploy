// api/rumo.js
// Backend mínimo (Vercel Serverless Function) que faz proxy para a API da Anthropic,
// mantendo a chave (ANTHROPIC_API_KEY) apenas no servidor. O front-end nunca vê a chave.

module.exports = async function handler(req, res) {
  // CORS básico — libera qualquer origem por simplicidade.
  // Se quiser travar para o seu domínio, troque '*' por 'https://seu-dominio.vercel.app'.
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido. Use POST." });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: "ANTHROPIC_API_KEY não configurada no servidor." });
  }

  try {
    const { system, messages, max_tokens } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Campo 'messages' é obrigatório." });
    }

    // Proteção simples contra abuso/custo: nunca deixa passar de 1500 tokens de saída,
    // e limita o tamanho do conteúdo enviado.
    const cappedTokens = Math.min(Number(max_tokens) || 800, 1500);
    const safeMessages = messages.map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: typeof m.content === "string" ? m.content.slice(0, 12000) : "",
    }));

    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        // Troque pelo model id que sua conta tiver disponível, se necessário.
        model: "claude-sonnet-5",
        max_tokens: cappedTokens,
        // Desliga o "raciocínio estendido": para respostas curtas em JSON, ele só
        // consome o orçamento de tokens sem necessidade, deixando a saída vazia.
        thinking: { type: "disabled" },
        system: typeof system === "string" ? system.slice(0, 4000) : undefined,
        messages: safeMessages,
      }),
    });

    const data = await upstream.json();

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: (data && data.error && data.error.message) || "Erro ao consultar a API da Anthropic.",
      });
    }

    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message || "Erro interno no servidor." });
  }
};
