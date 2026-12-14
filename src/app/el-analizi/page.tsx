"use client";

import React, { useRef, useState } from "react";

const API_BASE = "https://festival-sulfide-agreement.ngrok-free.dev";
const API_HEADERS: Record<string, string> = {
  "ngrok-skip-browser-warning": "true",
};

type TraitItem = { code?: string; description?: string } | string;
type FeatureItem = { code?: string; name?: string };
type ReportSection = { title?: string; text?: string };

type AnalysisResult = {
  ok: boolean;
  error?: string;
  logs?: string;
  txt?: string;
  has_landmarks?: boolean;
  landmarks_b64?: string;
  report?: {
    title?: string;
    summary?: string;
    sections?: ReportSection[];
    disclaimer?: string;
  };
  analysis?: {
    hand_count?: number;
    features?: FeatureItem[];
    positive_character_codes?: TraitItem[];
    negative_character_codes?: TraitItem[];
  };
};

function cleanFeatureLabel(val: string): string {
  if (!val) return "";
  return val
    .replace(/^\s*[A-Z]{1,4}\d+\s*[:\-–]?\s*/, "")
    .replace(/\s*\([A-Z]{1,4}\d+\)\s*/g, " ")
    .replace(/:\s*$/, "")
    .trim();
}

function cleanBranding(val: string): string {
  return (val || "").replace(/PALM\s*AI\s*[-–—:]?\s*/gi, "").trim();
}

export default function ElAnaliziPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<"dashboard" | "raw" | "logs">("dashboard");
  const [dragOver, setDragOver] = useState(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setStatusMsg({ text: "Lütfen geçerli bir resim dosyası seçin.", isError: true });
      return;
    }
    setSelectedFile(file);
    setStatusMsg(null);
    const reader = new FileReader();
    reader.onload = (e) => setPreviewUrl(String(e.target?.result || ""));
    reader.readAsDataURL(file);
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    setStatusMsg(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const compressToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 1400;
        let w = img.width;
        let h = img.height;
        if (w > maxSide || h > maxSide) {
          if (w >= h) {
            h = Math.round((h * maxSide) / w);
            w = maxSide;
          } else {
            w = Math.round((w * maxSide) / h);
            h = maxSide;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas hatası"));
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        resolve(dataUrl.split(",")[1]);
      };
      img.onerror = reject;
      const r = new FileReader();
      r.onload = () => {
        img.src = String(r.result || "");
      };
      r.onerror = reject;
      r.readAsDataURL(file);
    });

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setResult(null);
    setStatusMsg({
      text: "Analiz çalışıyor (ölçüm, özellik tespiti ve AI raporu)... Bu işlem 1-3 dakika sürebilir.",
      isError: false,
    });

    try {
      const base64 = await compressToBase64(selectedFile);
      const res = await fetch(`${API_BASE}/api/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...API_HEADERS,
        },
        body: JSON.stringify({ filename: selectedFile.name, data: base64 }),
      });

      const startText = await res.text();
      let startData: { ok?: boolean; job_id?: string; error?: string };
      try {
        startData = JSON.parse(startText);
      } catch {
        throw new Error("Sunucudan geçersiz yanıt alındı.");
      }

      if (!res.ok || !startData.ok || !startData.job_id) {
        setStatusMsg({ text: "Hata: " + (startData.error || "Analiz başlatılamadı."), isError: true });
        return;
      }

      const jobId = startData.job_id;
      let finalData: AnalysisResult | null = null;
      while (true) {
        await new Promise((r) => setTimeout(r, 3000));
        const stRes = await fetch(`${API_BASE}/api/status/${encodeURIComponent(jobId)}`, {
          headers: API_HEADERS,
        });
        const stText = await stRes.text();
        let stData: AnalysisResult & { status?: string };
        try {
          stData = JSON.parse(stText);
        } catch {
          continue;
        }
        if (stData.status === "running") continue;
        finalData = stData;
        break;
      }

      if (!finalData || !finalData.ok) {
        setStatusMsg({
          text: "Hata: " + ((finalData && finalData.error) || "Analiz başarısız oldu."),
          isError: true,
        });
        if (finalData?.logs) {
          setResult(finalData);
          setActiveTab("logs");
        }
        return;
      }

      setStatusMsg(null);
      setResult(finalData);
      setActiveTab("dashboard");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Bilinmeyen hata";
      setStatusMsg({ text: "Bağlantı hatası: " + message, isError: true });
    } finally {
      setLoading(false);
    }
  };

  const report = result?.report || {};
  const analysis = result?.analysis || {};
  const features = analysis.features || [];
  const posCodes = analysis.positive_character_codes || [];
  const negCodes = analysis.negative_character_codes || [];
  const handCount = analysis.hand_count || 1;

  const totalTraits = posCodes.length + negCodes.length;
  const posPct = totalTraits ? Math.round((posCodes.length / totalTraits) * 100) : 0;
  const negPct = totalTraits ? 100 - posPct : 0;

  const r = 52;
  const c = 2 * Math.PI * r;
  const posDash = (posPct / 100) * c;
  const negDash = c - posDash;

  const sections = report.sections || [];
  const posSec = sections[1]?.text || "";
  const negSec = sections[2]?.text || "";
  const genSec = sections[3]?.text || "";

  const uniqueLabels = Array.from(
    new Set(features.map((f) => cleanFeatureLabel(f.name || "")).filter(Boolean))
  );

  return (
    <main
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        overflowY: "auto",
        background: "radial-gradient(circle at top right, #172554 0%, #0b1120 45%)",
        color: "#f8fafc",
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        padding: "28px 16px 72px",
      }}
    >
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        <header style={{ textAlign: "center", marginBottom: 28 }}>
          <h1
            style={{
              margin: "0 0 8px",
              fontSize: "2.2rem",
              fontWeight: 800,
              background: "linear-gradient(90deg, #38bdf8, #818cf8)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            El Analizi
          </h1>
          <p style={{ margin: 0, color: "#94a3b8" }}>
            El fotoğrafınızı yükleyin; ölçüm, özellik dağılımı ve karakter analizi görsel olarak hazırlansın.
          </p>
        </header>

        <div
          style={{
            background: "rgba(17, 24, 39, 0.88)",
            border: "1px solid #334155",
            borderRadius: 16,
            padding: 24,
            marginBottom: 20,
          }}
        >
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
            }}
            style={{
              border: `2px dashed ${dragOver ? "#38bdf8" : "#334155"}`,
              background: dragOver ? "rgba(56, 189, 248, 0.08)" : "transparent",
              borderRadius: 14,
              padding: "36px 20px",
              textAlign: "center",
              cursor: "pointer",
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => {
                if (e.target.files?.length) handleFile(e.target.files[0]);
              }}
            />
            <p style={{ margin: "0 0 6px", fontWeight: 700, fontSize: "1.05rem" }}>
              Fotoğraf seçmek için tıklayın veya buraya sürükleyin
            </p>
            <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.9rem" }}>JPG, PNG desteklenir</p>
          </div>

          {previewUrl && (
            <div style={{ marginTop: 20, textAlign: "center" }}>
              <img
                src={previewUrl}
                alt="Önizleme"
                style={{ maxWidth: "100%", maxHeight: 320, borderRadius: 12, border: "1px solid #334155" }}
              />
              <div style={{ marginTop: 8, color: "#94a3b8", fontSize: "0.9rem" }}>{selectedFile?.name}</div>
            </div>
          )}

          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 20, flexWrap: "wrap" }}>
            <button
              onClick={handleAnalyze}
              disabled={!selectedFile || loading}
              style={{
                background: "linear-gradient(135deg, #38bdf8, #818cf8)",
                color: "#0b1120",
                border: "none",
                borderRadius: 10,
                padding: "12px 26px",
                fontSize: "1rem",
                fontWeight: 700,
                cursor: !selectedFile || loading ? "not-allowed" : "pointer",
                opacity: !selectedFile || loading ? 0.45 : 1,
              }}
            >
              {loading ? "Analiz Ediliyor..." : "Analizi Başlat"}
            </button>
            {selectedFile && (
              <button
                onClick={handleClear}
                disabled={loading}
                style={{
                  background: "transparent",
                  color: "#f8fafc",
                  border: "1px solid #334155",
                  borderRadius: 10,
                  padding: "12px 22px",
                  fontSize: "1rem",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Temizle
              </button>
            )}
          </div>

          {statusMsg && (
            <div
              style={{
                marginTop: 16,
                padding: "14px 16px",
                borderRadius: 10,
                textAlign: "center",
                background: statusMsg.isError ? "rgba(239, 68, 68, 0.12)" : "rgba(56, 189, 248, 0.1)",
                border: `1px solid ${statusMsg.isError ? "rgba(239, 68, 68, 0.4)" : "rgba(56, 189, 248, 0.3)"}`,
                color: statusMsg.isError ? "#fca5a5" : "#38bdf8",
              }}
            >
              {statusMsg.text}
            </div>
          )}
        </div>

        {result && (
          <div
            style={{
              background: "rgba(17, 24, 39, 0.88)",
              border: "1px solid #334155",
              borderRadius: 16,
              padding: 24,
            }}
          >
            <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
              {(
                [
                  ["dashboard", "Görsel Panel"],
                  ["raw", "Ham Metin (TXT)"],
                  ["logs", "Çalışma Logu"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  style={{
                    padding: "8px 16px",
                    fontSize: "0.9rem",
                    borderRadius: 8,
                    fontWeight: 600,
                    cursor: "pointer",
                    border: activeTab === key ? "1px solid transparent" : "1px solid #334155",
                    background:
                      activeTab === key ? "linear-gradient(135deg, #38bdf8, #818cf8)" : "#1e293b",
                    color: activeTab === key ? "#0b1120" : "#94a3b8",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {activeTab === "dashboard" && result.ok && (
              <div>
                <h2 style={{ margin: "0 0 8px" }}>{cleanBranding(report.title || "El Analizi Raporu")}</h2>
                <p style={{ color: "#cbd5e1", marginTop: 0, marginBottom: 20 }}>
                  {cleanBranding(report.summary || "")}
                </p>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                    gap: 14,
                    marginBottom: 20,
                  }}
                >
                  {[
                    { val: features.length, label: "Tespit Edilen Özellik", color: "#38bdf8" },
                    { val: posCodes.length, label: "Pozitif Karakter Kodu", color: "#4ade80" },
                    { val: negCodes.length, label: "Dikkat Karakter Kodu", color: "#fbbf24" },
                    { val: handCount, label: "Analiz Edilen El", color: "#818cf8" },
                  ].map((k, i) => (
                    <div
                      key={i}
                      style={{
                        background: "#1e293b",
                        border: "1px solid #334155",
                        borderRadius: 14,
                        padding: 18,
                        textAlign: "center",
                      }}
                    >
                      <div style={{ fontSize: "2rem", fontWeight: 800, color: k.color }}>{k.val}</div>
                      <div style={{ fontSize: "0.85rem", color: "#94a3b8" }}>{k.label}</div>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    background: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: 14,
                    padding: 20,
                    marginBottom: 20,
                  }}
                >
                  <h3 style={{ margin: "0 0 14px", fontSize: "1.05rem", color: "#38bdf8" }}>
                    Pozitif / Dikkat Özellik Dağılımı
                  </h3>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24, flexWrap: "wrap" }}>
                    <svg width="140" height="140" viewBox="0 0 140 140">
                      <circle cx="70" cy="70" r={r} fill="none" stroke="#1e293b" strokeWidth="18" />
                      <circle
                        cx="70"
                        cy="70"
                        r={r}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="18"
                        strokeDasharray={`${c}`}
                        transform="rotate(-90 70 70)"
                      />
                      <circle
                        cx="70"
                        cy="70"
                        r={r}
                        fill="none"
                        stroke="#22c55e"
                        strokeWidth="18"
                        strokeDasharray={`${posDash} ${negDash}`}
                        transform="rotate(-90 70 70)"
                      />
                      <text x="70" y="75" textAnchor="middle" fill="#f8fafc" fontSize="18" fontWeight="700">
                        %{posPct}
                      </text>
                    </svg>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                        <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
                        Pozitif: <strong>%{posPct}</strong> ({posCodes.length})
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#f59e0b", display: "inline-block" }} />
                        Dikkat: <strong>%{negPct}</strong> ({negCodes.length})
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                    gap: 20,
                    marginBottom: 20,
                  }}
                >
                  <div
                    style={{
                      background: "rgba(34, 197, 94, 0.12)",
                      border: "1px solid rgba(34, 197, 94, 0.35)",
                      borderRadius: 14,
                      padding: 20,
                    }}
                  >
                    <h3 style={{ margin: "0 0 12px", color: "#4ade80", display: "flex", justifyContent: "space-between" }}>
                      <span>Pozitif Karakter Özellikleri</span>
                      <span>%{posPct}</span>
                    </h3>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
                      {posCodes.slice(0, 12).map((x, idx) => (
                        <span
                          key={idx}
                          style={{
                            fontSize: "0.82rem",
                            padding: "4px 10px",
                            borderRadius: 999,
                            fontWeight: 600,
                            background: "rgba(34, 197, 94, 0.2)",
                            color: "#86efac",
                            border: "1px solid rgba(34, 197, 94, 0.4)",
                          }}
                        >
                          {typeof x === "string" ? x : x.description || x.code}
                        </span>
                      ))}
                    </div>
                    <p style={{ whiteSpace: "pre-wrap", margin: 0, fontSize: "0.95rem" }}>{posSec}</p>
                  </div>

                  <div
                    style={{
                      background: "rgba(245, 158, 11, 0.12)",
                      border: "1px solid rgba(245, 158, 11, 0.35)",
                      borderRadius: 14,
                      padding: 20,
                    }}
                  >
                    <h3 style={{ margin: "0 0 12px", color: "#fbbf24", display: "flex", justifyContent: "space-between" }}>
                      <span>Dikkat Edilmesi Gerekenler</span>
                      <span>%{negPct}</span>
                    </h3>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
                      {negCodes.slice(0, 12).map((x, idx) => (
                        <span
                          key={idx}
                          style={{
                            fontSize: "0.82rem",
                            padding: "4px 10px",
                            borderRadius: 999,
                            fontWeight: 600,
                            background: "rgba(245, 158, 11, 0.2)",
                            color: "#fde68a",
                            border: "1px solid rgba(245, 158, 11, 0.4)",
                          }}
                        >
                          {typeof x === "string" ? x : x.description || x.code}
                        </span>
                      ))}
                    </div>
                    <p style={{ whiteSpace: "pre-wrap", margin: 0, fontSize: "0.95rem" }}>{negSec}</p>
                  </div>
                </div>

                <div
                  style={{
                    background: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: 14,
                    padding: 20,
                    marginBottom: 20,
                  }}
                >
                  <h3 style={{ margin: "0 0 12px", color: "#38bdf8" }}>Tespit Edilen Teknik El Özellikleri</h3>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {uniqueLabels.map((label, idx) => (
                      <span
                        key={idx}
                        style={{
                          fontSize: "0.82rem",
                          padding: "4px 10px",
                          borderRadius: 999,
                          fontWeight: 600,
                          background: "rgba(56, 189, 248, 0.14)",
                          color: "#bae6fd",
                          border: "1px solid rgba(56, 189, 248, 0.35)",
                        }}
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                </div>

                {result.has_landmarks && result.landmarks_b64 && (
                  <div
                    style={{
                      background: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: 14,
                      padding: 20,
                      marginBottom: 20,
                      textAlign: "center",
                    }}
                  >
                    <h3 style={{ margin: "0 0 12px", color: "#38bdf8" }}>İşaretlenen El Noktaları (Landmarks)</h3>
                    <img
                      src={`data:image/jpeg;base64,${result.landmarks_b64}`}
                      alt="El Landmark"
                      style={{ maxWidth: "100%", maxHeight: 360, borderRadius: 12, border: "1px solid #334155" }}
                    />
                  </div>
                )}

                {genSec && (
                  <div
                    style={{
                      background: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: 14,
                      padding: 20,
                    }}
                  >
                    <h3 style={{ margin: "0 0 10px", color: "#38bdf8" }}>Genel Değerlendirme</h3>
                    <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>{genSec}</p>
                  </div>
                )}

                {report.disclaimer && (
                  <div style={{ fontSize: "0.88rem", color: "#94a3b8", borderTop: "1px solid #334155", paddingTop: 14, marginTop: 18 }}>
                    {report.disclaimer}
                  </div>
                )}
              </div>
            )}

            {activeTab === "raw" && (
              <pre
                style={{
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
                  fontSize: "0.85rem",
                  background: "#0b1120",
                  padding: 16,
                  borderRadius: 10,
                  border: "1px solid #334155",
                  maxHeight: 460,
                  overflowY: "auto",
                  whiteSpace: "pre-wrap",
                }}
              >
                {cleanBranding(result.txt || "")}
              </pre>
            )}

            {activeTab === "logs" && (
              <pre
                style={{
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
                  fontSize: "0.85rem",
                  background: "#0b1120",
                  padding: 16,
                  borderRadius: 10,
                  border: "1px solid #334155",
                  maxHeight: 460,
                  overflowY: "auto",
                  whiteSpace: "pre-wrap",
                }}
              >
                {result.logs || ""}
              </pre>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
