import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "send -ai: Send AI credits like cash";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

function PlaneIcon({ size = 82, color = "#07100B" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M22 2L11 13" stroke={color} strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke={color} strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: "#07100B",
          color: "#F7F3EA",
          fontFamily: "Inter, Arial, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(135deg, #07100B 0%, #0E2B1F 48%, #17D985 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -110,
            top: -130,
            width: 470,
            height: 470,
            borderRadius: 999,
            background: "rgba(247, 243, 234, 0.18)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 78,
            top: 72,
            display: "flex",
            alignItems: "center",
            gap: 22,
          }}
        >
          <div
            style={{
              width: 104,
              height: 104,
              borderRadius: 30,
              background: "#19DE8A",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 24px 70px rgba(0,0,0,0.34)",
            }}
          >
            <PlaneIcon size={58} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 32, fontWeight: 950, lineHeight: 1 }}>send -ai</div>
            <div style={{ marginTop: 8, fontSize: 21, fontWeight: 800, color: "rgba(247,243,234,0.68)" }}>universal AI credits</div>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 78,
            bottom: 70,
            width: 660,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ fontSize: 86, fontWeight: 980, lineHeight: 0.92, letterSpacing: 0 }}>
            Send AI credits like cash.
          </div>
          <div style={{ marginTop: 26, fontSize: 30, fontWeight: 820, lineHeight: 1.18, color: "rgba(247,243,234,0.78)" }}>
            Buy one AI balance. Send it to friends and family. Use it across supported AI tools.
          </div>
          <div style={{ marginTop: 30, display: "flex", gap: 12 }}>
            {["Buy", "Send", "Use"].map((label) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  height: 48,
                  padding: "0 24px",
                  borderRadius: 999,
                  background: label === "Send" ? "#19DE8A" : "rgba(247,243,234,0.12)",
                  color: label === "Send" ? "#07100B" : "#F7F3EA",
                  fontSize: 22,
                  fontWeight: 900,
                }}
              >
                {label}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            right: 82,
            bottom: 64,
            width: 310,
            height: 430,
            borderRadius: 46,
            background: "#F7F3EA",
            color: "#07100B",
            padding: 28,
            display: "flex",
            flexDirection: "column",
            boxShadow: "0 34px 90px rgba(0,0,0,0.38)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontSize: 20, fontWeight: 950 }}>Wallet</div>
            <div style={{ width: 44, height: 44, borderRadius: 16, background: "#19DE8A", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <PlaneIcon size={25} />
            </div>
          </div>
          <div style={{ marginTop: 44, fontSize: 52, fontWeight: 980, lineHeight: 0.95 }}>10,000 AI</div>
          <div style={{ marginTop: 10, fontSize: 25, fontWeight: 850, color: "rgba(7,16,11,0.52)" }}>about $100</div>
          <div style={{ marginTop: 44, display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              ["+ 2,000 AI", "From @James"],
              ["- 500 AI", "To @Kiki"],
              ["+ 5,000 AI", "Purchased"],
            ].map(([amount, label]) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid rgba(7,16,11,0.1)", paddingTop: 14 }}>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <div style={{ fontSize: 22, fontWeight: 950 }}>{amount}</div>
                  <div style={{ marginTop: 4, fontSize: 16, fontWeight: 760, color: "rgba(7,16,11,0.48)" }}>{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
