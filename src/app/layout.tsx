import "./globals.css";

export const metadata = {
  title: "Magic Arena",
  description: "3D browser magic combat arena",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
