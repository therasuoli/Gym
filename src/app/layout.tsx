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
    "جیم؛ دفترچه تمرین باشگاه به زبان فارسی: ثبت جلسات و ست‌ها، تایمر استراحت، پیشرفت و رکوردها، نقشه عضلات، آموزش تصویری حرکات، تغذیه و برنامه تمرینی — بدون حساب کاربری، داده فقط نزد شما.",
  applicationName: "جیم",
  manifest: process.env.NEXT_EXPORT === "1" ? "/Gym/manifest.webmanifest" : "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "جیم",
  },
  icons: {
    icon: [{ url: process.env.NEXT_EXPORT === "1" ? "/Gym/icon.svg" : "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: process.env.NEXT_EXPORT === "1" ? "/Gym/apple-touch-icon.png" : "/apple-touch-icon.png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#090b10",
  width: "device-width",
  initialScale: 1,
  /* برای صفحه‌های ناچ/ایاف روی موبایل */
  viewportFit: "cover",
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
