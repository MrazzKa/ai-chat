import { NextRequest, NextResponse } from "next/server";

// =============================================================================
// Rate limiting: простая реализация через Map в памяти
// =============================================================================
const rateLimit = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 минута
  const maxRequests = 10;

  const record = rateLimit.get(ip);
  if (!record || now > record.resetTime) {
    rateLimit.set(ip, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (record.count >= maxRequests) {
    return false;
  }

  record.count++;
  return true;
}

// =============================================================================
// Провайдеры AI
// =============================================================================

/** Запрос к Google Gemini API */
async function callGemini(message: string, apiKey: string): Promise<string> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: message }] }],
      }),
    }
  );

  if (!response.ok) {
    const errorData = await response.text();
    console.error(`[Gemini] Ошибка ${response.status}:`, errorData);
    const err = new Error(`Gemini API error: ${response.status}`);
    (err as Error & { status: number }).status = response.status;
    throw err;
  }

  const data = await response.json();
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!reply) {
    console.error("[Gemini] Пустой ответ:", JSON.stringify(data));
    throw new Error("Empty response from Gemini");
  }
  return reply;
}

/** Запрос к Groq API (OpenAI-совместимый формат) */
async function callGroq(message: string, apiKey: string): Promise<string> {
  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: message }],
        temperature: 0.7,
        max_tokens: 2048,
      }),
    }
  );

  if (!response.ok) {
    const errorData = await response.text();
    console.error(`[Groq] Ошибка ${response.status}:`, errorData);
    const err = new Error(`Groq API error: ${response.status}`);
    (err as Error & { status: number }).status = response.status;
    throw err;
  }

  const data = await response.json();
  const reply = data?.choices?.[0]?.message?.content;
  if (!reply) {
    console.error("[Groq] Пустой ответ:", JSON.stringify(data));
    throw new Error("Empty response from Groq");
  }
  return reply;
}

/** Запрос к OpenRouter API (OpenAI-совместимый формат) */
async function callOpenRouter(message: string, apiKey: string): Promise<string> {
  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "meta-llama/llama-3-8b-instruct:free",
        messages: [{ role: "user", content: message }],
        temperature: 0.7,
        max_tokens: 2048,
      }),
    }
  );

  if (!response.ok) {
    const errorData = await response.text();
    console.error(`[OpenRouter] Ошибка ${response.status}:`, errorData);
    const err = new Error(`OpenRouter API error: ${response.status}`);
    (err as Error & { status: number }).status = response.status;
    throw err;
  }

  const data = await response.json();
  const reply = data?.choices?.[0]?.message?.content;
  if (!reply) {
    console.error("[OpenRouter] Пустой ответ:", JSON.stringify(data));
    throw new Error("Empty response from OpenRouter");
  }
  return reply;
}

// =============================================================================
// Основной обработчик с fallback-логикой
// =============================================================================

/**
 * Пытается вызвать основной провайдер (Groq).
 * Если получает 429 (rate limit) — автоматически переключается на OpenRouter.
 * Если OpenRouter тоже не доступен — пробует Gemini.
 */
async function callWithFallback(message: string): Promise<string> {
  const providers: Array<{
    name: string;
    call: () => Promise<string>;
    available: boolean;
  }> = [];

  // Groq — основной
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey) {
    providers.push({
      name: "Groq",
      call: () => callGroq(message, groqKey),
      available: true,
    });
  }

  // OpenRouter — first fallback
  const openRouterKey = process.env.OPENROUTER_API_KEY;
  if (openRouterKey) {
    providers.push({
      name: "OpenRouter",
      call: () => callOpenRouter(message, openRouterKey),
      available: true,
    });
  }

  // Gemini — last fallback
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    providers.push({
      name: "Gemini",
      call: () => callGemini(message, geminiKey),
      available: true,
    });
  }

  if (providers.length === 0) {
    throw new Error("Нет доступных API ключей. Добавьте хотя бы один ключ в .env.local");
  }

  let lastError: Error | null = null;

  for (const provider of providers) {
    try {
      console.log(`[AI] Пробуем ${provider.name}...`);
      const reply = await provider.call();
      console.log(`[AI] ${provider.name} — успех`);
      return reply;
    } catch (err) {
      lastError = err as Error;
      const status = (err as Error & { status?: number }).status;
      console.warn(`[AI] ${provider.name} — ошибка (${status || "unknown"}), переключаемся...`);

      // Если ошибка не связана с лимитами (400, 403), то пробуем fallback
      // Если 429 — точно переключаемся
      // Другие ошибки — тоже пробуем fallback
      continue;
    }
  }

  throw lastError || new Error("Все провайдеры недоступны");
}

export async function POST(request: NextRequest) {
  // Определяем IP клиента
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Слишком много запросов. Подождите минуту." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const { message } = body;

    // Валидация входных данных
    if (!message || typeof message !== "string" || message.trim().length === 0) {
      return NextResponse.json(
        { error: "Сообщение не может быть пустым" },
        { status: 400 }
      );
    }

    if (message.length > 4000) {
      return NextResponse.json(
        { error: "Сообщение слишком длинное (максимум 4000 символов)" },
        { status: 400 }
      );
    }

    // Вызов AI с автоматическим fallback
    const reply = await callWithFallback(message.trim());

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("[Chat API] Ошибка:", error);

    const errMsg = error instanceof Error ? error.message : "Неизвестная ошибка";

    if (errMsg.includes("429")) {
      return NextResponse.json(
        { error: "Превышен лимит запросов ко всем AI-сервисам. Попробуйте через минуту." },
        { status: 429 }
      );
    }

    if (errMsg.includes("Нет доступных")) {
      return NextResponse.json(
        { error: errMsg },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "Ошибка при обращении к AI. Проверьте ключи в .env.local" },
      { status: 500 }
    );
  }
}
