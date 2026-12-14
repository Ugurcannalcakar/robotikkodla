export default function ElAnaliziPage() {
  const TUNNEL_URL = "https://festival-sulfide-agreement.ngrok-free.dev";

  return (
    <main
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        margin: 0,
        padding: 0,
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        background: "#0b1120",
      }}
    >
      <iframe
        src={TUNNEL_URL}
        title="El Analizi"
        style={{ width: "100%", height: "100%", border: "none", display: "block" }}
        allow="camera; clipboard-write"
      />
    </main>
  );
}
