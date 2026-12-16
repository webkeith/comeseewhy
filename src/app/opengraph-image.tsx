import { ImageResponse } from "next/og";

export const alt = "Come See Why — Find hope. Explore truth. Meet Jesus.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(180deg, #f7f2e8 0%, #f5ead6 55%, #efd3a1 100%)",
          color: "#142238",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, textTransform: "uppercase", color: "#9a4a22", fontWeight: 600 }}>
          Hope in the risen Jesus
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 92, lineHeight: 1.04, fontWeight: 700 }}>
          <span>Find hope.</span>
          <span>Explore truth.</span>
          <span style={{ color: "#ad572b" }}>Meet Jesus.</span>
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#25282a" }}>comeseewhy.com</div>
        <div
          style={{
            position: "absolute",
            right: 110,
            bottom: 150,
            width: 180,
            height: 180,
            borderRadius: 999,
            background: "radial-gradient(circle, #fff4dc 0%, #fff4dc 22%, rgba(230,184,102,0.55) 40%, rgba(230,184,102,0) 70%)",
          }}
        />
      </div>
    ),
    size
  );
}
