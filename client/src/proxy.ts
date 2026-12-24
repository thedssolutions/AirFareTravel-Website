import { NextRequest, NextResponse } from "next/server";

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

  const response = NextResponse.next();
  const canonicalPath = url.pathname === "/" ? "/" : url.pathname.replace(/\/+$/, "") || "/";
  response.headers.set("Link", `<${SITE_ORIGIN}${canonicalPath}>; rel="canonical"`);
  response.headers.set("X-Robots-Tag", url.pathname.startsWith("/my-account")
    ? "noindex, nofollow"
    : "index, follow");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"],
};
