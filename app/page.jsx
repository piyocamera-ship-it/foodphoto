"use client";

import { useState } from "react";

export default function Home() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  }

  async function handleAnalyze() {
    if (!image) return;
    setLoading(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(image);
      reader.onload = async () => {
        const base64 = reader.result.split(",")[1];
        const mediaType = image.type;

        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ base64, mediaType }),
        });

        if (!res.ok) {
          const { error } = await res.json();
          throw new Error(error || "解析に失敗しました");
        }

        const data = await res.json();
        setResult(data.analysis);
        setLoading(false);
      };
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 600, margin: "0 auto", padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>料理写真 AI 解析</h1>
      <p>食べ物の写真をアップロードすると、AIが料理名・カロリー・栄養素などを解析します。</p>

      <div style={{ marginBottom: "1rem" }}>
        <input type="file" accept="image/*" onChange={handleFileChange} />
      </div>

      {preview && (
        <div style={{ marginBottom: "1rem" }}>
          <img src={preview} alt="プレビュー" style={{ maxWidth: "100%", borderRadius: 8 }} />
        </div>
      )}

      <button
        onClick={handleAnalyze}
        disabled={!image || loading}
        style={{
          padding: "0.6rem 1.4rem",
          backgroundColor: "#e05c2a",
          color: "#fff",
          border: "none",
          borderRadius: 6,
          cursor: image && !loading ? "pointer" : "not-allowed",
          opacity: image && !loading ? 1 : 0.6,
        }}
      >
        {loading ? "解析中…" : "解析する"}
      </button>

      {error && (
        <p style={{ color: "red", marginTop: "1rem" }}>エラー: {error}</p>
      )}

      {result && (
        <div
          style={{
            marginTop: "1.5rem",
            padding: "1rem",
            backgroundColor: "#f9f5f0",
            borderRadius: 8,
            whiteSpace: "pre-wrap",
          }}
        >
          <h2>解析結果</h2>
          <p>{result}</p>
        </div>
      )}
    </main>
  );
}
