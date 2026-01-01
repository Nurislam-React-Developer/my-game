import "./globals.css";
import { Inter } from "next/font/google";
import Header from "@/components/layout/Header";
import ReduxProvider from "@/components/providers/ReduxProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "AnimeGlass - Современный аниме сайт",
  description: "Отслеживайте аниме с современным glassmorphism дизайном",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body className={inter.className} suppressHydrationWarning={true}>
        <ReduxProvider>
          <div className="min-h-screen">
            <Header />
            <main className="pt-16">{children}</main>
          </div>
        </ReduxProvider>
      </body>
    </html>
  );
}
