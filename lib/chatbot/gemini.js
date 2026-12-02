// lib/chatbot/gemini.js
// Server-only Google Gemini REST client for generateContent.
// Uses process.env.LLM_API_KEY. Never exposes the key or logs student input.

import { CHATBOT_CONFIG } from "./config.js";

const RETRYABLE_HTTP_STATUSES = new Set([404, 408, 500, 502, 503, 504]);

async function requestGeminiModel({ model, apiKey, requestBody, timeoutMs }) {
  const endpoint = `${CHATBOT_CONFIG.baseUrl}/models/${encodeURIComponent(model)}:generateContent`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const status = response.status;
      if (status === 429) {
        return { ok: false, code: "chatbot_busy", retryable: false };
      }

      let errorStatusText = response.statusText;
      try {
        const errJson = await response.json();
        if (errJson?.error?.status) {
          errorStatusText = errJson.error.status;
        }
      } catch {
        // Fall back to HTTP statusText
      }

      if (status === 404) {
        console.error(
          `Gemini API returned 404 (${errorStatusText}) for model ${model}.`
        );
      } else if (status === 400 || status === 401 || status === 403) {
        console.error(`Gemini API error HTTP ${status}: ${errorStatusText}`);
      } else {
        console.error(`Gemini API returned server error HTTP ${status} for model ${model}`);
      }

      return {
        ok: false,
        code: "chatbot_unavailable",
        retryable: RETRYABLE_HTTP_STATUSES.has(status),
      };
    }

    const data = await response.json();
    const candidate = data?.candidates?.[0];
    if (!candidate) {
      return { ok: false, code: "no_answer", retryable: false };
    }

    const finishReason = candidate.finishReason;
    if (finishReason && finishReason !== "STOP" && finishReason !== "MAX_TOKENS") {
      if (
        finishReason === "SAFETY" ||
        finishReason === "RECITATION" ||
        finishReason === "BLOCKLIST" ||
        finishReason === "PROHIBITED_CONTENT"
      ) {
        return { ok: false, code: "no_answer", retryable: false };
      }
    }

    const parts = candidate.content?.parts;
    if (!Array.isArray(parts) || parts.length === 0) {
      return { ok: false, code: "no_answer", retryable: false };
    }

    const textPieces = parts
      .filter((p) => !p.thought && typeof p.text === "string")
      .map((p) => p.text);

    const fullAnswer = textPieces.join("\n").trim();
    if (!fullAnswer) {
      return { ok: false, code: "no_answer", retryable: false };
    }

    return { ok: true, answer: fullAnswer };
  } catch (err) {
    clearTimeout(timeoutId);

    if (err.name === "AbortError") {
      console.error(`Gemini API request timed out for model ${model}.`);
    } else {
      console.error("Gemini network error:", err.message);
    }
    return { ok: false, code: "chatbot_unavailable", retryable: true };
  }
}

/**
 * Calls Google's Gemini REST API with the system prompt and conversation history.
 * Automatically falls back to configured stable models if the primary model
 * returns transient 503/5xx capacity or 404 errors.
 *
 * @param {Object} params
 * @param {string} params.systemInstruction - Complete system prompt with verified context
 * @param {Array<{ role: "user" | "model", parts: Array<{ text: string }> }>} params.contents - Message history
 * @returns {Promise<{ ok: true, answer: string } | { ok: false, code: string }>}
 */
export async function callGemini({ systemInstruction, contents }) {
  const apiKey = process.env.LLM_API_KEY?.trim();
  if (!apiKey) {
    console.error("Gemini API call failed: LLM_API_KEY is not configured.");
    return { ok: false, code: "chatbot_unavailable" };
  }

  const models = Array.from(
    new Set(
      [CHATBOT_CONFIG.modelName, ...(CHATBOT_CONFIG.fallbackModels || [])]
        .map((m) => (typeof m === "string" ? m.trim() : ""))
        .filter(Boolean)
    )
  );

  const requestBody = {
    systemInstruction: {
      parts: [{ text: systemInstruction }],
    },
    contents,
    generationConfig: {
      temperature: CHATBOT_CONFIG.generationConfig.temperature,
      maxOutputTokens: CHATBOT_CONFIG.generationConfig.maxOutputTokens,
    },
  };

  const perAttemptTimeoutMs =
    models.length > 1
      ? Math.min(CHATBOT_CONFIG.requestTimeoutMs, 14000)
      : CHATBOT_CONFIG.requestTimeoutMs;

  let lastResult = { ok: false, code: "chatbot_unavailable" };

  for (let i = 0; i < models.length; i++) {
    const result = await requestGeminiModel({
      model: models[i],
      apiKey,
      requestBody,
      timeoutMs: perAttemptTimeoutMs,
    });

    if (result.ok) {
      return { ok: true, answer: result.answer };
    }

    lastResult = { ok: false, code: result.code };
    if (!result.retryable) {
      break;
    }
  }

  return lastResult;
}
