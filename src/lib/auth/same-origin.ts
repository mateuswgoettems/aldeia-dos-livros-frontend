import { NextRequest, NextResponse } from "next/server";

/**
 * Login-CSRF guard for /api/auth/*. Compares against the request's own origin
 * (not site.url, which points at production on Vercel previews). A missing
 * Origin is allowed; the JSON Content-Type check covers cross-site forms.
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
    (origin && origin !== req.nextUrl.origin) ||
    (requireJson && type !== "application/json")
  ) {
    return NextResponse.json(
      { error: "Requisição inválida." },
      { status: 403 },
    );
  }
  return null;
}
