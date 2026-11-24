import "./globals.css";

export const metadata = {
  title: "Foodies — Find your perfect meal",
  description: "Discover your next favorite meal with Foodies.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
