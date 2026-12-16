import type { Metadata, Viewport } from "next";
import "vazirmatn/Vazirmatn-Variable-font-face.css";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: {
    default: "جیم — دفترچه تمرین باشگاه",
    template: "%s | جیم",
  },
  description:
    "جیم؛ دفترچه تمرین باشگاه به زبان فارسی: ثبت جلسات و ست‌ها، تایمر استراحت، پیشرفت و رکوردها، نقشه عضلات، تغذیه و برنامه تمرینی — بدون حساب کاربری، داده فقط نزد خودتان.",
  icons: [{ url: process.env.NEXT_EXPORT === "1" ? "/Gym/icon.svg" : "/icon.svg", type: "image/svg+xml" }],
};

export const viewport: Viewport = {
  themeColor: "#090b10",
  width: "device-width",
  initialScale: 1,
};

/* جلوگیری از پرش رنگ قبل از بارگذاری */
const themeInit = `(function(){try{var raw=localStorage.getItem('gym-store');if(raw){var s=JSON.parse(raw).state;if(s&&s.settings&&s.settings.theme==='light'){document.documentElement.dataset.theme='light'}}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="font-sans bg-bg text-fg antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
