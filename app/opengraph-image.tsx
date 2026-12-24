import { ImageResponse } from "next/og";

export const alt = "HMS — Hospital Management System";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0C1322 0%, #132544 55%, #1B5FD9 100%)",
          color: "#FFFFFF",
          padding: "56px 64px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Brand Row */}
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "58px",
              height: "58px",
              borderRadius: "16px",
              background: "#1B5FD9",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "38px",
              fontWeight: 800,
              boxShadow: "0 10px 25px rgba(0,0,0,0.28)",
            }}
          >
            +
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.02em" }}>
              HMS
            </span>
            <span style={{ fontSize: "16px", color: "#93C5FD" }}>
              Hospital Management System
            </span>
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "900px" }}>
          <div
            style={{
              fontSize: "54px",
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
            }}
          >
            Unified Clinical &amp; Hospital Operations
          </div>
          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.4,
              color: "#CBD5E1",
            }}
          >
            Reception Desk, UHID Registration, OPD Queues, IPD Wards, Billing, Pharmacy &amp; Laboratory in one command center.
          </div>
        </div>

        {/* Bottom Module Pills */}
        <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
          {[
            "Dashboard",
            "Reception Desk",
            "Appointments",
            "OPD Queue",
            "IPD Wards",
            "Billing & Accounts",
            "Pharmacy",
            "Laboratory",
          ].map((pill) => (
            <div
              key={pill}
              style={{
                padding: "10px 18px",
                borderRadius: "999px",
                background: "rgba(255, 255, 255, 0.12)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                fontSize: "17px",
                fontWeight: 600,
                color: "#F8FAFC",
              }}
            >
              {pill}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
