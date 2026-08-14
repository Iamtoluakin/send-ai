import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "send -ai: Send sAI like money";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#F5F3EF",
          color: "#0A0A0A",
          padding: 72,
          fontFamily: "Inter, Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div
            style={{
              width: 132,
              height: 132,
              borderRadius: 38,
              background: "#15C984",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 24px 60px rgba(10,10,10,0.16)",
            }}
          >
            <svg width="72" height="72" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22 2L11 13" stroke="#0A0A0A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="#0A0A0A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: 3, color: "rgba(10,10,10,0.45)" }}>SEND -AI</div>
            <div style={{ fontSize: 72, fontWeight: 950, lineHeight: 0.95 }}>send -ai</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 86, fontWeight: 950, lineHeight: 0.95, maxWidth: 920 }}>Send sAI like money.</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 34, fontWeight: 850, color: "rgba(10,10,10,0.58)" }}>
            <span>Buy it.</span>
            <span>Send it.</span>
            <span>Use it.</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
