import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "send -AI: Send AI credits like money";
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

function Spark({ left, top, size }: { left: number; top: number; size: number }) {
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: size,
        height: size,
        borderRadius: 999,
        background: "#1AF08F",
        boxShadow: "0 0 34px rgba(26,240,143,0.75)",
      }}
    />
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
            background:
              "linear-gradient(135deg, #07100B 0%, #0B1D18 38%, #0F5737 70%, #18E487 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 30,
            border: "2px solid rgba(247,243,234,0.14)",
            borderRadius: 42,
          }}
        />
        <Spark left={765} top={105} size={18} />
        <Spark left={878} top={168} size={12} />
        <Spark left={956} top={86} size={26} />
        <Spark left={1032} top={244} size={16} />

        <div
          style={{
            position: "absolute",
            left: 74,
            top: 66,
            display: "flex",
            alignItems: "center",
            gap: 22,
          }}
        >
          <div
            style={{
              width: 102,
              height: 102,
              borderRadius: 28,
              background: "#1AF08F",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 26px 70px rgba(0,0,0,0.35)",
            }}
          >
            <PlaneIcon size={56} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 34, fontWeight: 950, lineHeight: 1 }}>send -AI</div>
            <div style={{ marginTop: 8, fontSize: 22, fontWeight: 850, color: "rgba(247,243,234,0.68)" }}>
              universal AI credit wallet
            </div>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 74,
            bottom: 68,
            width: 655,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ fontSize: 92, fontWeight: 980, lineHeight: 0.9, letterSpacing: 0 }}>
            Send AI credits like money.
          </div>
          <div style={{ marginTop: 26, fontSize: 31, fontWeight: 840, lineHeight: 1.16, color: "rgba(247,243,234,0.8)" }}>
            Buy one balance. Send AI access in seconds. Let people choose the tools they use.
          </div>
          <div style={{ marginTop: 31, display: "flex", gap: 12 }}>
            {["Buy credits", "Send instantly", "Use for AI"].map((label) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  height: 50,
                  padding: "0 24px",
                  borderRadius: 999,
                  background: label === "Send instantly" ? "#1AF08F" : "rgba(247,243,234,0.13)",
                  color: label === "Send instantly" ? "#07100B" : "#F7F3EA",
                  fontSize: 22,
                  fontWeight: 930,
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
            top: 86,
            width: 320,
            height: 462,
            borderRadius: 48,
            background: "#F7F3EA",
            color: "#07100B",
            padding: 28,
            display: "flex",
            flexDirection: "column",
            boxShadow: "0 36px 95px rgba(0,0,0,0.42)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontSize: 20, fontWeight: 950 }}>Wallet</div>
            <div
              style={{
                height: 38,
                padding: "0 15px",
                borderRadius: 999,
                background: "#07100B",
                color: "#F7F3EA",
                display: "flex",
                alignItems: "center",
                fontSize: 16,
                fontWeight: 950,
              }}
            >
              Live
            </div>
          </div>
          <div style={{ marginTop: 42, fontSize: 28, fontWeight: 900, color: "rgba(7,16,11,0.5)" }}>Balance</div>
          <div style={{ marginTop: 8, display: "flex", alignItems: "flex-end", gap: 10 }}>
            <div style={{ fontSize: 72, fontWeight: 980, lineHeight: 0.9 }}>500</div>
            <div style={{ paddingBottom: 6, fontSize: 29, fontWeight: 980, color: "#0A8F55" }}>sAI</div>
          </div>
          <div
            style={{
              marginTop: 35,
              borderRadius: 28,
              background: "#07100B",
              color: "#F7F3EA",
              padding: "22px 20px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ fontSize: 19, fontWeight: 900, color: "rgba(247,243,234,0.62)" }}>Sending to</div>
            <div style={{ marginTop: 8, fontSize: 32, fontWeight: 980 }}>Alex</div>
            <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 15,
                  background: "#1AF08F",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <PlaneIcon size={23} />
              </div>
              <div style={{ fontSize: 21, fontWeight: 930 }}>250 sAI sent</div>
            </div>
          </div>
          <div style={{ marginTop: 21, fontSize: 20, fontWeight: 900, color: "rgba(7,16,11,0.54)" }}>
            AI credits that feel simple to gift.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
