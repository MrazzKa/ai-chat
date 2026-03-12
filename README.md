# AI Chat with Voice Input

Веб-приложение для общения с ИИ с поддержкой голосового ввода.

## Технологии
- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes (serverless)
- **AI**: Groq (основной) → OpenRouter (fallback) → Google Gemini (fallback)
- **Голосовой ввод**: Web Speech API

## Демо
🔗 [Открыть приложение](https://ai-chat-test-comp.vercel.app/)

## Запуск локально

1. Клонировать репозиторий:
   ```bash
   git clone https://github.com/your-username/ai-chat.git
   cd ai-chat
   ```

2. Установить зависимости:
   ```bash
   npm install
   ```

3. Создать файл `.env.local`:
   ```
   GROQ_API_KEY=ваш_ключ_groq
   OPENROUTER_API_KEY=ваш_ключ_openrouter
   GEMINI_API_KEY=ваш_ключ_gemini
   AI_PROVIDER=groq
   ```

   Получить ключи:
   - **Groq** (бесплатно): https://console.groq.com
   - **OpenRouter** (бесплатные модели): https://openrouter.ai
   - **Google Gemini**: https://aistudio.google.com/apikey

4. Запустить:
   ```bash
   npm run dev
   ```

5. Открыть http://localhost:3000

## Деплой на Vercel
1. Push проект на GitHub
2. Импортировать в [Vercel](https://vercel.com)
3. Добавить переменные окружения (`GROQ_API_KEY`, `OPENROUTER_API_KEY` и т.д.)
4. Deploy

## Архитектура
- `/app/page.tsx` — главная страница
- `/app/api/chat/route.ts` — серверный endpoint с автоматическим fallback между провайдерами
- `/components/ChatInterface.tsx` — основной UI-компонент чата
- `/components/MessageBubble.tsx` — компонент отображения сообщений
- `/components/VoiceButton.tsx` — кнопка голосового ввода (Web Speech API)
- `/components/LoadingIndicator.tsx` — индикатор загрузки (typing dots)

## Как работает fallback
Если основной AI-провайдер (Groq) возвращает ошибку (например, лимит запросов), система автоматически переключается на OpenRouter, а затем на Gemini. Это обеспечивает максимальную стабильность работы.

## Голосовой ввод
- Работает в Chrome, Edge и других браузерах с поддержкой Web Speech API
- Требуется HTTPS (или localhost) и разрешение на использование микрофона
- Язык распознавания: русский (ru-RU)
