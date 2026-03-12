interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
}

export default function MessageBubble({ role, content }: MessageBubbleProps) {
  const isUser = role === "user";

  return (
    <div
      className={`flex items-start gap-3 animate-message-in ${
        isUser ? "flex-row-reverse" : ""
      }`}
    >
      {/* Аватар */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
          isUser
            ? "bg-accent/90 glow-accent-sm"
            : "bg-secondary/80 border border-white/5"
        }`}
      >
        {isUser ? (
          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
          </svg>
        ) : (
          <svg className="w-4 h-4 text-accent" fill="currentColor" viewBox="0 0 24 24">
            <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
          </svg>
        )}
      </div>

      {/* Содержимое сообщения */}
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-3 whitespace-pre-wrap break-words text-sm leading-relaxed ${
          isUser
            ? "bg-accent/90 text-white rounded-tr-sm"
            : "glass text-gray-100 rounded-tl-sm"
        }`}
      >
        {content}
      </div>
    </div>
  );
}
