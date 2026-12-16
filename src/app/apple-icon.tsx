import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon: the logo mark on a solid background (no transparency on iOS). */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAFAF9",
        }}
      >
        <div
          style={{
            width: 132,
            height: 132,
            borderRadius: 38,
            border: "9px dashed #0C0A09",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ width: 58, height: 58, borderRadius: 17, backgroundColor: "#6D28D9" }} />
        </div>
      </div>
    ),
    size,
  );
}
