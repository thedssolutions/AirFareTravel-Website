"use client";

import Image from "next/image";
import { useState } from "react";

/** Official AirFare Travel Info logo, loaded from the live site. */
// export const OFFICIAL_LOGO_URL =
//   "https://www.airfaretravelinfo.com/wp-content/uploads/2024/08/Air-Fare-Travel-Logo.png";

/** Bundled copy of the same logo, used when the live URL cannot be loaded. */
export const LOCAL_LOGO_SRC = "/images/logo/air-fare-travel-logo.png";

/** The logo is about 4.3:1, so only the height is fixed and the width follows the image. */
const ASPECT_RATIO = 1080 / 250;

interface BrandLogoProps {
  height: number;
  className?: string;
}

export default function BrandLogo({ height, className }: BrandLogoProps) {
  const [failed, setFailed] = useState(false);
  const width = Math.round(height * ASPECT_RATIO);

  return (
    <Image
      src={ LOCAL_LOGO_SRC }
      alt="AirFare Travel Info"
      width={width}
      height={height}
      unoptimized
      className={`${className ?? ""} dark:rounded-md dark:bg-white dark:p-1`.trim()}
      style={{ height, width: "auto" }}
      onError={() => setFailed(true)}
    />
  );
}
