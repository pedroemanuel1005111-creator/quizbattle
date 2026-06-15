import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const origin = req.headers.get("x-forwarded-host")
      ? `${req.headers.get("x-forwarded-proto") || "https"}://${req.headers.get("x-forwarded-host")}`
      : req.nextUrl.origin;

    const url = `${origin}/join/${code}`;

    const qrDataUrl = await QRCode.toDataURL(url, {
      width: 400,
      margin: 2,
      color: {
        dark: "#FFFFFF",
        light: "#00000000",
      },
    });

    return NextResponse.json({ qrCode: qrDataUrl, url });
  } catch (error) {
    console.error("Error generating QR code:", error);
    return NextResponse.json({ error: "Erro ao gerar QR code" }, { status: 500 });
  }
}