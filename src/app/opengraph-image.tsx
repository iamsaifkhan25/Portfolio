import { ImageResponse } from "next/og";
import { socialImageAlt } from "@/lib/site";

export const alt = socialImageAlt;

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          padding: "80px",
          // Ink & Paper: warm sumi ink with paper-white type and one vermilion seal.
          background: "#13110F",
          backgroundImage:
            "radial-gradient(ellipse at 50% -10%, rgba(255,232,200,0.08), transparent 60%), radial-gradient(circle at 90% 100%, rgba(116,70,138,0.18), transparent 45%)",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            marginBottom: 40,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 10,
              background: "#C83C24",
              boxShadow: "inset 0 0 0 4px #C83C24, inset 0 0 0 6px rgba(255,248,240,0.85)",
              color: "#FFF8F0",
              fontSize: 40,
              fontFamily: "serif",
              transform: "rotate(-4deg)",
            }}
          >
            S
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#A79E91", fontWeight: 600, letterSpacing: 2 }}>
            SAIFKHANS.NETLIFY.APP
          </div>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 84,
            fontWeight: 800,
            color: "#F1EADF",
            lineHeight: 1.1,
          }}
        >
          Saif Khan
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 40,
            fontWeight: 600,
            marginTop: 16,
            color: "#F2795B",
          }}
        >
          I build things I&apos;m curious about.
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 26,
            marginTop: 32,
            color: "#D6CDBF",
            maxWidth: 900,
          }}
        >
          Web tools, interactive experiences, and little experiments.
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
