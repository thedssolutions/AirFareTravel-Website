import { NextRequest, NextResponse } from "next/server";
import { decodeQueryValue, encodeQueryValue } from "./lib/url-query";

const SITE_ORIGIN = "https://www.airfaretravelinfo.com";

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const rawHost = request.headers.get("host")?.toLowerCase() ?? "";
  const host = rawHost.split(":")[0];

  if (host === "airfaretravelinfo.com") {
    return NextResponse.redirect(
      `${SITE_ORIGIN}${url.pathname}${url.search}`,
      308,
    );
  }

  if (host === "www.airfaretravelinfo.com" && rawHost !== "www.airfaretravelinfo.com") {
    return NextResponse.redirect(
      `${SITE_ORIGIN}${url.pathname}${url.search}`,
      308,
    );
  }

  if (url.pathname !== url.pathname.toLowerCase()) {
    url.pathname = url.pathname.toLowerCase();
    return NextResponse.redirect(url, 308);
  }

  if (url.pathname === "/form-page") {
    url.pathname = "/contact-us";
    url.searchParams.delete("service");
    url.searchParams.delete("destination");
    url.hash = "";
    return NextResponse.redirect(url, 308);
  }

  if (url.pathname === "/contact-us" && (url.searchParams.has("service") || url.searchParams.has("destination"))) {
    url.searchParams.delete("service");
    url.searchParams.delete("destination");
    return NextResponse.redirect(url, 308);
  }

  const fragmentKeys: Record<string, string[]> = {
    "/get-a-quote": ["from", "to", "destination"],
    "/cheap-holiday-deals": ["q"],
    "/visa-assistance-services": ["destination"],
  };
  const keysToMove = fragmentKeys[url.pathname];
  if (keysToMove) {
    const fragment = new URLSearchParams(url.hash.slice(1));
    let queryChanged = false;
    for (const key of keysToMove) {
      const value = url.searchParams.get(key);
      if (value !== null) {
        fragment.set(key, encodeQueryValue(decodeQueryValue(value)));
        url.searchParams.delete(key);
        queryChanged = true;
      }
    }
    if (queryChanged) {
      url.hash = fragment.toString();
      return NextResponse.redirect(url, 308);
    }
  }

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", url.pathname.startsWith("/my-account")
    ? "noindex, nofollow"
    : "index, follow");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"],
};
