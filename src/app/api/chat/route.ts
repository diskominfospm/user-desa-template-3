import { NextResponse } from 'next/server';
import { getEnv } from '@/lib/get-runtime-env';

export async function POST(req: Request) {
  try {
    const { message, provider, apiHost, model, chatflowId } = await req.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Pesan tidak boleh kosong' },
        { status: 400 }
      );
    }

    // Tentukan provider yang digunakan (Default: 'ollama')
    const activeProvider = provider || getEnv('NEXT_PUBLIC_CHATBOT_PROVIDER', 'ollama');

    // 1. PROVIDER: OLLAMA (LOKAL AI - QWEN2.5 dll)
    if (activeProvider === 'ollama' || activeProvider === 'local') {
      const targetHost = apiHost || getEnv('NEXT_PUBLIC_OLLAMA_HOST', 'http://10.10.5.58:11434');
      const targetModel = model || getEnv('NEXT_PUBLIC_OLLAMA_MODEL', 'qwen2.5:7b');

      const ollamaRes = await fetch(`${targetHost.replace(/\/$/, '')}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: targetModel,
          prompt: message,
          stream: false,
        }),
      });

      if (!ollamaRes.ok) {
        throw new Error(`Ollama Server (${targetHost}) mengembalikan status: ${ollamaRes.status}`);
      }

      const data = await ollamaRes.json();
      return NextResponse.json({ reply: data.response });
    }

    // 2. PROVIDER: FLOWISE
    if (activeProvider === 'flowise') {
      const targetHost = apiHost || getEnv('NEXT_PUBLIC_CHATBOT_BASE_URL', 'http://10.10.5.58:3000');
      const targetId = chatflowId || getEnv('NEXT_PUBLIC_CHATBOT_ID');

      if (!targetId) {
        throw new Error('Chatflow ID Flowise belum dikonfigurasi.');
      }

      const flowiseRes = await fetch(`${targetHost.replace(/\/$/, '')}/api/v1/prediction/${targetId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: message }),
      });

      if (!flowiseRes.ok) {
        throw new Error(`Flowise Server (${targetHost}) mengembalikan status: ${flowiseRes.status}`);
      }

      const data = await flowiseRes.json();
      return NextResponse.json({ reply: data.text || data.json?.text || JSON.stringify(data) });
    }

    // 3. PROVIDER: OPENAI / OPENAI-COMPATIBLE API (vLLM / LM Studio / LocalAI)
    if (activeProvider === 'openai') {
      const targetHost = apiHost || getEnv('NEXT_PUBLIC_OPENAI_HOST', 'https://api.openai.com');
      const apiKey = process.env.OPENAI_API_KEY || '';
      const targetModel = model || 'gpt-3.5-turbo';

      const openaiRes = await fetch(`${targetHost.replace(/\/$/, '')}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
        body: JSON.stringify({
          model: targetModel,
          messages: [{ role: 'user', content: message }],
        }),
      });

      if (!openaiRes.ok) {
        throw new Error(`OpenAI API (${targetHost}) mengembalikan status: ${openaiRes.status}`);
      }

      const data = await openaiRes.json();
      const reply = data.choices?.[0]?.message?.content || 'Tidak ada respons dari OpenAI API';
      return NextResponse.json({ reply });
    }

    // 4. PROVIDER: CUSTOM ENDPOINT
    if (activeProvider === 'custom') {
      const targetHost = apiHost || getEnv('NEXT_PUBLIC_CHATBOT_BASE_URL');

      if (!targetHost) {
        throw new Error('Custom API Host belum dikonfigurasi.');
      }

      const customRes = await fetch(targetHost, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, prompt: message }),
      });

      if (!customRes.ok) {
        throw new Error(`Custom API Server (${targetHost}) mengembalikan status: ${customRes.status}`);
      }

      const data = await customRes.json();
      return NextResponse.json({ reply: data.reply || data.response || data.message || JSON.stringify(data) });
    }

    throw new Error(`Provider chatbot '${activeProvider}' tidak dikenali.`);
  } catch (error: any) {
    console.error('[API /api/chat Error]:', error);
    return NextResponse.json(
      { error: error?.message || 'Terjadi kesalahan pada server AI' },
      { status: 500 }
    );
  }
}
