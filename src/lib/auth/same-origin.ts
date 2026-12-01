import { NextRequest, NextResponse } from "next/server";
import { publicOrigin } from "./public-origin";

/**
 * Login-CSRF guard for /api/auth/*. Compares against the origin the visitor is
 * on (see publicOrigin: behind a proxy the request's own is the bind address).
 * A missing Origin is allowed; the JSON Content-Type check covers cross-site forms.
 */
export function rejectCrossSite(
  req: NextRequest,
  { requireJson }: { requireJson: boolean },
): NextResponse | null {
  const origin = req.headers.get("origin");
  const type = (req.headers.get("content-type") ?? "")
    .split(";")[0]
    .trim()
    .toLowerCase();
  if (
    (origin && origin !== publicOrigin(req)) ||
    (requireJson && type !== "application/json")
  ) {
    return NextResponse.json(
      { error: "Requisição inválida." },
      { status: 403 },
    );
  }
  return null;
}
