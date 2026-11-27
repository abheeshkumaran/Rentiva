import Image from "next/image";
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

/** Logo file is white on transparent (public/logo.png, 1013×287). */
export const LOGO = { src: "/logo.png", width: 1013, height: 287 };

/**
 * Brand logo.
 * - `light`: for dark backgrounds — shows the logo in white.
 * - default: for light backgrounds — the same artwork rendered in ink (near-black).
 */
export function Logo({ light = false, href = "/", className = "h-9" }: { light?: boolean; href?: string; className?: string }) {
  return (
    <Link href={href} aria-label={`${APP_NAME} home`} className="inline-flex shrink-0 items-center">
      <Image
        src={LOGO.src}
        width={LOGO.width}
        height={LOGO.height}
        alt={APP_NAME}
        priority
        className={`w-auto ${className} ${light ? "" : "brightness-0"}`}
      />
    </Link>
  );
}
