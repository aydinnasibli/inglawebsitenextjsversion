import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Ingla School — Bakıda beynəlxalq standartlarda təhsil";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
    // Inlined as a data URI: ImageResponse cannot resolve /public paths itself.
    const logo = await readFile(join(process.cwd(), "public/assets/logoingla.png"));
    const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    background: "#23200f",
                    padding: 72,
                    fontFamily: "sans-serif",
                }}
            >
                {/* Brand accent bar */}
                <div style={{ display: "flex", width: 120, height: 10, background: "#ffd900", borderRadius: 999 }} />

                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    <div
                        style={{
                            display: "flex",
                            fontSize: 62,
                            fontWeight: 800,
                            color: "#ffffff",
                            lineHeight: 1.1,
                            letterSpacing: -1.5,
                            maxWidth: 900,
                        }}
                    >
                        Bakıda beynəlxalq standartlarda təhsil
                    </div>
                    <div style={{ display: "flex", fontSize: 30, color: "#ffd900", fontWeight: 600 }}>
                        Dil kursları · Preschool · Xaricdə təhsil · Təlim mərkəzi
                    </div>
                </div>

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        borderTop: "2px solid rgba(255,217,0,0.25)",
                        paddingTop: 32,
                    }}
                >
                    <img src={logoSrc} alt="" height={64} />
                    <div style={{ display: "flex", fontSize: 28, color: "#a8a29e" }}>inglaschool.az</div>
                </div>
            </div>
        ),
        { ...size },
    );
}
