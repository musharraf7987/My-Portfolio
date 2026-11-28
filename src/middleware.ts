import { NextResponse, type NextRequest } from "next/server";

/**
 * The home page shows one of the two designs at random. The choice happens
 * here, before any HTML is sent, so the browser only ever receives and paints
 * the chosen page. The address stays "/".
 */
export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  // Prefer the blue cinematic design (option2); option1 stays available at /option1.
  url.pathname = "/option2";
  return NextResponse.rewrite(url);
}

export const config = { matcher: "/" };
