import { SignJWT } from "jose";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  const password = process.env.APP_PASSWORD;
  const jwtSecret = process.env.JWT_SECRET;

  // Refuse login if the server is not configured.
  if (!password || !jwtSecret) {
    return Response.json(
      { error: "Login is not configured." },
      { status: 500 }
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("user" in body) ||
    !("pass" in body) ||
    body.user !== "admin" ||
    body.pass !== password
  ) {
    return Response.json(
      { error: "Invalid username or password." },
      { status: 401 }
    );
  }

  const secret = new TextEncoder().encode(jwtSecret);

  const token = await new SignJWT({ sub: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("1h")
    .sign(secret);

  (await cookies()).set("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60,
  });

  return Response.json({ ok: true });
}