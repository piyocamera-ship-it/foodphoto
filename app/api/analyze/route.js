import Anthropic from "@anthropic-ai/sdk";

// APIキーは .env.local の ANTHROPIC_API_KEY から読み込まれます
// このファイル内にAPIキーを直接書かないでください
const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request) {
  const { base64, mediaType } = await request.json();

  if (!base64 || !mediaType) {
    return Response.json({ error: "画像データが不正です" }, { status: 400 });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "APIキーが設定されていません。.env.local を確認してください。" },
      { status: 500 }
    );
  }

  const message = await client.messages.create({
    model: "claude-opus-4-6",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: mediaType,
              data: base64,
            },
          },
          {
            type: "text",
            text: "この料理の写真を解析してください。以下の情報を日本語で答えてください：\n1. 料理名\n2. 推定カロリー\n3. 主な栄養素\n4. 料理の特徴や食材",
          },
        ],
      },
    ],
  });

  const analysis = message.content[0].text;
  return Response.json({ analysis });
}
