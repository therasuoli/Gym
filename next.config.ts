import type { NextConfig } from "next";

/* جیم — دفترچه تمرین باشگاه (نسخه وب فارسی) */
const nextConfig: NextConfig = {
  /* خروجی استاتیک برای GitHub Pages یا هر هاست ثابت:
     NEXT_EXPORT=1 npm run build  →  پوشه out/ */
  ...(process.env.NEXT_EXPORT === "1"
    ? { output: "export" as const, images: { unoptimized: true } }
    : {}),
};

export default nextConfig;
