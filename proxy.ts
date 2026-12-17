import { jwtVerify } from "jose";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Login and health check must remain accessible without a token.
  if (path === "/api/login" || path === "/api/health") {
    return NextResponse.next();
  }

  const token = request.cookies.get("token")?.value;
  const jwtSecret = process.env.JWT_SECRET;

  if (token && jwtSecret) {
    try {
      const secret = new TextEncoder().encode(jwtSecret);
      const { payload } = await jwtVerify(token, secret, {
        algorithms: ["HS256"],
      });

      if (payload.sub === "admin") {
        return NextResponse.next();
      }
    } catch {
      // Invalid or expired token: deny access below.
    }
  }

  if (path.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: ["/", "/api/:path*"],
};