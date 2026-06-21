// Shown while a submitted player is being indexed from Steam on first view.
export default function Loading() {
  return (
    <main style={{ padding: 32, maxWidth: 640 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div
          style={{
            width: 84,
            height: 84,
            borderRadius: 6,
            background: "#e5e5e5",
            animation: "pulse 1.2s ease-in-out infinite",
          }}
        />
        <div>
          <div
            style={{
              width: 160,
              height: 20,
              background: "#e5e5e5",
              borderRadius: 4,
            }}
          />
          <div
            style={{
              width: 120,
              height: 13,
              marginTop: 8,
              background: "#eee",
              borderRadius: 4,
            }}
          />
        </div>
      </div>
      <p style={{ color: "#888", marginTop: 32 }}>Indexing player from Steam…</p>
      <style>{`@keyframes pulse { 0%,100% { opacity: 1 } 50% { opacity: .5 } }`}</style>
    </main>
  );
}
