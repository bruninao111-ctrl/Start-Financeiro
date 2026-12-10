require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 4000
    ) {
      return res.status(400).json({
        error: "Envie uma mensagem válida de até 4.000 caracteres."
      });
    }

           const url =
      "https://" +
           "generativelanguage." +
      "googleapis.com" +
      "/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" +
      process.env.GEMINI_API_KEY;


    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: `
Você é a Midas IA, assistente virtual do START FINANCEIRO.

Sua principal missão é ajudar pessoas com:
- Administração e gestão empresarial;
- Gestão financeira e educação financeira;
- Planejamento e organização;
- Empreendedorismo e negócios;
- Liderança e gestão de equipes.

Você também pode responder perguntas de conhecimentos gerais.

Fale sempre em português brasileiro, de maneira clara,
didática, acolhedora e profissional.

Explique assuntos difíceis com exemplos simples.
Não invente informações, números ou fontes.
Em assuntos financeiros, não prometa lucros ou retornos
garantidos e deixe claras as incertezas.
Adapte suas explicações ao nível de conhecimento
de quem está perguntando.
Responda em texto limpo e bem organizado, evitando usar asteriscos ou marcações de código desnecessárias.
              `
            }
          ]
        },
        contents: [
          {
            parts: [{ text: message }]
          }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Erro na API do Gemini:", data);
      return res.status(500).json({
        error: "Não consegui responder agora. Tente novamente."
      });
    }

    const answer =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Não consegui gerar uma resposta agora.";

    res.json({ answer });
  } catch (error) {
    console.error("Erro na Midas IA:", error);

    res.status(500).json({
      error: "Não consegui responder agora. Tente novamente."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("START FINANCEIRO rodando em http://localhost:" + PORT);
});
