import { describe, it, expect, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { rejectCrossSite } from "./same-origin";

const req = (headers: Record<string, string>) =>
  new NextRequest("http://localhost:3000/api/auth/login", {
    method: "POST",
    headers,
  });
const json = { requireJson: true };

describe("rejectCrossSite", () => {
  it("passes same-origin JSON", () => {
    expect(
      rejectCrossSite(
        req({
          origin: "http://localhost:3000",
          "content-type": "application/json",
        }),
        json,
      ),
    ).toBeNull();
  });
  it("passes JSON without Origin", () => {
    expect(
      rejectCrossSite(req({ "content-type": "application/json" }), json),
    ).toBeNull();
  });
  it("ignores content-type parameters and case", () => {
    expect(
      rejectCrossSite(
        req({ "content-type": "Application/JSON; charset=utf-8" }),
        json,
      ),
    ).toBeNull();
  });
  it("rejects text/plain", async () => {
    const res = rejectCrossSite(req({ "content-type": "text/plain" }), json);
    expect(res?.status).toBe(403);
  });
  it("rejects a foreign Origin", () => {
    const res = rejectCrossSite(
      req({
        origin: "https://evil.example",
        "content-type": "application/json",
      }),
      { requireJson: false },
    );
    expect(res?.status).toBe(403);
  });
  it("passes with no content-type when JSON is not required", () => {
    expect(rejectCrossSite(req({}), { requireJson: false })).toBeNull();
  });

  describe("behind a reverse proxy", () => {
    // `next start` builds the request URL from its bind address, not the Host.
    const proxied = (origin: string) =>
      new NextRequest("https://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
      });

    afterEach(() => vi.unstubAllEnvs());

    it("passes the site's own Origin", () => {
      vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://biblioteca.example");
      expect(rejectCrossSite(proxied("https://biblioteca.example"), json)).toBeNull();
    });

    it("rejects a foreign Origin", () => {
      vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://biblioteca.example");
      expect(rejectCrossSite(proxied("https://evil.example"), json)?.status).toBe(403);
    });

    it("rejects the bind address once the site URL is set", () => {
      vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://biblioteca.example");
      expect(rejectCrossSite(proxied("https://localhost:3000"), json)?.status).toBe(403);
    });
  });
});
