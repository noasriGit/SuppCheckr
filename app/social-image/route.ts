import { createElement as h } from "react";
import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    h("div", {
      style: {
        width: "100%", height: "100%", display: "flex", flexDirection: "column",
        justifyContent: "space-between", background: "#0b1120", color: "#f8fafc",
        padding: "72px 84px", borderTop: "14px solid #22d3ee", fontFamily: "sans-serif",
      },
    },
    h("div", { style: { display: "flex", fontSize: 46, fontWeight: 700, color: "#22d3ee" } }, "SuppCheckr"),
    h("div", { style: { display: "flex", fontSize: 76, fontWeight: 700, lineHeight: 1.1, maxWidth: 1000 } },
      "Check the supplement before you buy."),
    h("div", { style: { display: "flex", fontSize: 28, color: "#cbd5e1" } },
      "Label facts. Testing transparency. Clear comparisons."),
    h("div", { style: { display: "flex", fontSize: 24, color: "#94a3b8" } }, "suppcheckr.com")),
    { width: 1200, height: 630 },
  );
}
