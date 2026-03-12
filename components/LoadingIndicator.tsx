export default function LoadingIndicator() {
  return (
    <div className="flex items-start gap-3 animate-message-in">
      {/* Аватар ассистента */}
      <div className="w-8 h-8 rounded-full bg-secondary/80 border border-white/5 flex items-center justify-center flex-shrink-0">
        <svg className="w-4 h-4 text-accent animate-shimmer" fill="currentColor" viewBox="0 0 24 24">
          <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
        </svg>
      </div>
      {/* Пульсирующие точки */}
      <div className="glass rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-accent/60 rounded-full animate-pulse-dot-1" />
          <span className="w-2 h-2 bg-accent/60 rounded-full animate-pulse-dot-2" />
          <span className="w-2 h-2 bg-accent/60 rounded-full animate-pulse-dot-3" />
        </div>
      </div>
    </div>
  );
}
