import { describe, it, expect } from "vitest";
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
});
