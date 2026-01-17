
import { GoogleGenAI, Type } from "@google/genai";
import { LiturgicalSuggestion, MassPartType, LiturgicalColor } from "../types";

export async function fetchLiturgicalSuggestions(date: string): Promise<LiturgicalSuggestion> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Você é um perito em liturgia católica da CNBB (Brasil). 
  Sua tarefa é fornecer os textos e metadados litúrgicos precisos para o dia ${date}.
  
  REGRAS CRÍTICAS DE CONTEÚDO:
  1. "Aclamação ao Evangelho": Deve conter APENAS o versículo que acompanha o Aleluia (ex: "Fala, Senhor, que teu servo escuta...").
  2. "Evangelho": Deve conter o TEXTO COMPLETO e INTEGRAL da proclamação do Evangelho do dia.
  3. Não repita o texto da Aclamação dentro do campo do Evangelho.
  4. Identifique a cor litúrgica e o tempo litúrgico corretamente. Exemplos de tempos: Advento, Natal, Quaresma, Semana Santa, Páscoa, Tempo Comum, Solenidades e Festas.
  5. Se houver Memória ou Festa, use o título específico da celebração.

  Use estes títulos exatos no array de partes:
  - "Primeira Leitura"
  - "Salmo Responsorial"
  - "Segunda Leitura" (se houver no dia)
  - "Aclamação ao Evangelho"
  - "Evangelho"
  - "Antífona de Entrada"
  - "Antífona da Comunhão"`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            color: { 
              type: Type.STRING, 
              enum: Object.values(LiturgicalColor),
              description: "A cor litúrgica principal do dia."
            },
            season: { 
              type: Type.STRING,
              description: "O tempo litúrgico."
            },
            title: { 
              type: Type.STRING,
              description: "O título da celebração do dia."
            },
            parts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  content: { type: Type.STRING },
                  type: { 
                    type: Type.STRING, 
                    enum: Object.values(MassPartType) 
                  }
                },
                required: ["title", "content", "type"]
              }
            }
          },
          required: ["color", "season", "title", "parts"]
        }
      }
    });

    const text = response.text;
    if (!text || text.trim() === "") {
      throw new Error("O modelo não gerou conteúdo. Por favor, tente novamente.");
    }

    const cleanJson = text.replace(/```json|```/g, "").trim();
    const suggestion = JSON.parse(cleanJson) as LiturgicalSuggestion;

    return {
      title: String(suggestion.title || ""),
      season: String(suggestion.season || "Tempo Comum"),
      color: suggestion.color,
      parts: (suggestion.parts || []).map(part => ({
        title: String(part.title || ""),
        type: part.type,
        content: String(part.content || "")
          .replace(/\\n/g, '\n')
          .replace(/\n\n+/g, '\n\n')
      }))
    };
  } catch (error: any) {
    console.error("Erro na geração litúrgica:", error);
    const errorMsg = error?.message || "Erro desconhecido";
    throw new Error(typeof errorMsg === 'string' ? errorMsg : "Falha na sincronização. Verifique sua conexão ou tente outra data.");
  }
}
