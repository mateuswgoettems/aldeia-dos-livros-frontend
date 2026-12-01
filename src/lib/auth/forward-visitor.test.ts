import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { visitorHeaders } from "./forward-visitor";

function request(headers: Record<string, string>) {
  return new Request("http://localhost:3000/api/auth/login", { headers });
}

describe("visitorHeaders", () => {
  const keys = [
    "INTERNAL_PROXY_SECRET",
    "VERCEL",
    "TRUSTED_PROXY_HOPS",
  ] as const;
  const originals = Object.fromEntries(keys.map((k) => [k, process.env[k]]));

  beforeEach(() => {
    delete process.env.VERCEL;
    delete process.env.TRUSTED_PROXY_HOPS;
    process.env.INTERNAL_PROXY_SECRET = "shared-with-the-api";
  });

  afterEach(() => {
    for (const k of keys) {
      if (originals[k] === undefined) delete process.env[k];
      else process.env[k] = originals[k];
    }
  });

  it("sends no address when no proxy is trusted, even with a client-supplied XFF", () => {
    delete process.env.TRUSTED_PROXY_HOPS;

    expect(visitorHeaders(request({ "x-forwarded-for": "1.2.3.4" }))).toEqual({
      "x-internal-secret": "shared-with-the-api",
    });
  });

  it.each(["0", "abc", "-1", "1.5"])(
    "sends no address for TRUSTED_PROXY_HOPS=%s",
    (v) => {
      process.env.TRUSTED_PROXY_HOPS = v;

      expect(
        visitorHeaders(request({ "x-forwarded-for": "1.2.3.4" }))[
          "x-client-ip"
        ],
      ).toBeUndefined();
    },
  );

  it("uses x-vercel-forwarded-for on Vercel and ignores spoofed headers", () => {
    process.env.VERCEL = "1";
    process.env.TRUSTED_PROXY_HOPS = "1";

    const headers = visitorHeaders(
      request({
        "x-vercel-forwarded-for": " 203.0.113.9 , 10.0.0.1",
        "x-forwarded-for": "1.2.3.4",
        "x-real-ip": "5.6.7.8",
      }),
    );

    expect(headers["x-client-ip"]).toBe("203.0.113.9");
  });

  it("takes the rightmost entry with one trusted hop", () => {
    process.env.TRUSTED_PROXY_HOPS = "1";

    const headers = visitorHeaders(
      request({ "x-forwarded-for": "1.2.3.4, 203.0.113.9" }),
    );

    expect(headers["x-client-ip"]).toBe("203.0.113.9");
  });

  it("takes the Nth entry from the right with N trusted hops", () => {
    process.env.TRUSTED_PROXY_HOPS = "2";

    const headers = visitorHeaders(
      request({ "x-forwarded-for": "a, visitor, edge" }),
    );

    expect(headers["x-client-ip"]).toBe("visitor");
  });

  it("sends no address with fewer entries than hops", () => {
    process.env.TRUSTED_PROXY_HOPS = "3";

    expect(
      visitorHeaders(request({ "x-forwarded-for": "a, b" }))["x-client-ip"],
    ).toBeUndefined();
  });

  it("never uses x-real-ip", () => {
    process.env.TRUSTED_PROXY_HOPS = "1";

    expect(
      visitorHeaders(request({ "x-real-ip": "198.51.100.4" }))["x-client-ip"],
    ).toBeUndefined();
  });

  it("sends nothing at all when no secret is configured", () => {
    delete process.env.INTERNAL_PROXY_SECRET;

    expect(
      visitorHeaders(request({ "x-forwarded-for": "203.0.113.9" })),
    ).toEqual({});
  });

  it("sends the secret without an address when the address is unknown", () => {
    // The API reads this as "cannot attribute" and skips limiting, rather
    // than counting this server as the visitor.
    expect(visitorHeaders(request({}))).toEqual({
      "x-internal-secret": "shared-with-the-api",
    });
  });
});
