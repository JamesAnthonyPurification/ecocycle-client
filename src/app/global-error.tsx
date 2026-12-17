"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0, background: "#f3f8f4", color: "#1c2b22" }}>
        <div style={{ textAlign: "center", padding: 24 }}>
          <p style={{ fontSize: 96, fontWeight: 800, color: "#15803d33", margin: 0 }}>500</p>
          <h1 style={{ margin: "0 0 8px" }}>Something went wrong</h1>
          <p style={{ opacity: 0.7 }}>A critical error occurred. Please try again.</p>
          <button onClick={() => reset()} style={{ marginTop: 16, padding: "10px 20px", borderRadius: 10, border: 0, background: "#15803d", color: "#fff", cursor: "pointer" }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
