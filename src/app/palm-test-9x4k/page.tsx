export default function PalmTestPage() {
  // BASLAT_TUNNEL.bat calistirildiginda cikan https://....trycloudflare.com adresini buraya yazin
  const TUNNEL_URL = "https://festival-sulfide-agreement.ngrok-free.dev";

  return (
    <main style={{ margin: 0, padding: 0, width: "100vw", height: "100vh", overflow: "hidden", background: "#0b1120" }}>
      <iframe
        src={TUNNEL_URL}
        title="PALM AI Test"
        style={{ width: "100%", height: "100%", border: "none" }}
        allow="camera; clipboard-write"
      />
    </main>
  );
}
