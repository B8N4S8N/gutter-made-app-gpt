import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "GutterMade", template: "%s · GutterMade" },
  description: "Flat-rate gutter cleaning, professionally handled.",
  applicationName: "GutterMade",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#070707",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
