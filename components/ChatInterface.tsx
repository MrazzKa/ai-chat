"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import MessageBubble from "./MessageBubble";
import VoiceButton from "./VoiceButton";
import LoadingIndicator from "./LoadingIndicator";

interface Message {
  role: "user" | "assistant";
  content: string;
}

// Примеры быстрых промптов
const QUICK_PROMPTS = [
  { icon: "💬", text: "Расскажи о себе" },
  { icon: "✍️", text: "Напиши стихотворение" },
  { icon: "🔬", text: "Объясни квантовую физику" },
  { icon: "💻", text: "Помоги с кодом" },
];

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Автоскролл при новом сообщении
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Автоматическая высота textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + "px";
    }
  }, [inputText]);

  // Отправка сообщения
  const sendMessage = useCallback(
    async (textOverride?: string) => {
      const text = (textOverride ?? inputText).trim();
      if (!text || isLoading) return;

      setError(null);
      setInputText("");
      setMessages((prev) => [...prev, { role: "user", content: text }]);
      setIsLoading(true);

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Ошибка сервера");
        }

        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.reply },
        ]);
      } catch (err) {
        const msg =
          err instanceof TypeError
            ? "Не удалось подключиться к серверу"
            : err instanceof Error
            ? err.message
            : "Не удалось получить ответ";
        setError(msg);
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: `⚠️ ${msg}` },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [inputText, isLoading]
  );

  // Enter = отправить, Shift+Enter = новая строка
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Обработка голосового ввода
  const handleVoiceTranscript = useCallback((text: string) => {
    setInputText(text);
  }, []);

  // Клик по быстрому промпту
  const handlePromptClick = (prompt: string) => {
    sendMessage(prompt);
  };

  const canSend = inputText.trim().length > 0 && !isLoading;
  const hasMessages = messages.length > 0;

  return (
    <div
      className="w-full max-w-2xl mx-auto flex flex-col"
      style={{ height: "100dvh" }}
    >
      {/* ======================= Область сообщений ======================= */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {!hasMessages ? (
          /* ---------- Экран приветствия ---------- */
          <div className="flex flex-col items-center justify-center h-full text-center gap-5">
            {/* Иконка чат-пузырька с эффектом свечения */}
            <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center glow-accent">
              <svg
                className="w-8 h-8 text-white"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
              </svg>
            </div>

            <p className="text-accent text-lg font-medium tracking-wide">
              Привет! 👋
            </p>
            <h1 className="text-gradient text-2xl sm:text-3xl font-bold leading-tight">
              Чем могу помочь?
            </h1>
            <p className="text-gray-400 text-sm max-w-md leading-relaxed">
              Выберите один из готовых запросов ниже или задайте свой вопрос
            </p>

            {/* Быстрые промпты */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2 w-full max-w-lg">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt.text}
                  type="button"
                  onClick={() => handlePromptClick(prompt.text)}
                  className="group px-4 py-3.5 glass hover:bg-white/10 text-gray-300 hover:text-white rounded-xl text-sm transition-all duration-200 text-left cursor-pointer flex items-center gap-3"
                >
                  <span className="text-lg group-hover:scale-110 transition-transform duration-200">
                    {prompt.icon}
                  </span>
                  {prompt.text}
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* ---------- Список сообщений ---------- */
          <div className="flex flex-col gap-4">
            {messages.map((msg, i) => (
              <MessageBubble key={i} role={msg.role} content={msg.content} />
            ))}
            {isLoading && <LoadingIndicator />}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* ======================= Ошибка ======================= */}
      {error && (
        <div className="mx-4 mb-2 px-4 py-2.5 bg-red-500/15 border border-red-500/20 text-red-300 rounded-xl text-sm flex items-center gap-2">
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      {/* ======================= Поле ввода ======================= */}
      <div className="p-4 flex-shrink-0">
        <div className="flex items-end gap-2 glass rounded-2xl focus-within:border-accent/40 transition-all duration-300 px-3 py-2 focus-within:glow-accent-sm">
          <VoiceButton onTranscript={handleVoiceTranscript} disabled={isLoading} />

          <textarea
            ref={textareaRef}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Спросите что угодно..."
            rows={1}
            className="flex-1 bg-transparent text-white placeholder-gray-500 resize-none outline-none py-2 text-sm max-h-[120px] leading-relaxed"
          />

          <button
            type="button"
            onClick={() => sendMessage()}
            disabled={!canSend}
            className={`w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0 transition-all duration-200 ${
              canSend
                ? "bg-accent hover:bg-blue-500 text-white cursor-pointer hover:scale-105 active:scale-95 glow-accent-sm"
                : "bg-white/5 text-gray-600 cursor-not-allowed"
            }`}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 5l7 7-7 7M5 12h14"
              />
            </svg>
          </button>
        </div>

        <p className="text-center text-gray-600 text-xs mt-2.5">
          ИИ может ошибаться. Проверяйте важную информацию.
        </p>
      </div>
    </div>
  );
}
