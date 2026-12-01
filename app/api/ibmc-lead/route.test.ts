import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "@/app/api/ibmc-lead/route";
import { openSession, readCookie } from "@/lib/ibmc-booking";

const FORM_URL = "https://crm.example.test/api/webhooks/forms/ws/form";
const SECRET = "test-secret";
const TOKEN = "tok_abcdefghijklmnopqrstuvwxyz";

let fetchMock: ReturnType<typeof vi.fn>;
let ip = 0;

const submit = (extra: Record<string, unknown> = {}, referer?: string) =>
  POST(
    new Request("http://localhost:3000/api/ibmc-lead", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "http://localhost:3000",
        Host: "localhost:3000",
        ...(referer && { Referer: referer }),
        "x-forwarded-for": `10.1.0.${++ip}`,
      },
      body: JSON.stringify({
        kind: "wizard",
        businessType: "Prop Trading Firm",
        website: "example.com",
        firstName: "Test",
        lastName: "Wizard",
        email: `test${ip}@example.com`,
        phone: "+447700900123",
        company_confirm: "",
        ts: Date.now() - 10_000,
        ...extra,
      }),
    }),
  );

const receipt = (booking?: Record<string, unknown>) =>
  new Response(
    JSON.stringify({
      ok: true,
      result: booking ? "pending_booking" : "accepted",
      dealId: booking ? null : "d-1",
      submissionId: "r-1",
      ...(booking ? { booking } : {}),
    }),
    { status: 200 },
  );

beforeEach(() => {
  vi.stubEnv("IBMC_FORM_URL", FORM_URL);
  vi.stubEnv("IBMC_FORM_SECRET", SECRET);
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("POST /api/ibmc-lead booking hand-off", () => {
  it("API delivery: seals the token in an HttpOnly cookie and returns only the receipt id", async () => {
    fetchMock.mockResolvedValue(
      receipt({ status: "pending", deliveryMethod: "api", url: `https://crm.example.test/form-booking#${TOKEN}` }),
    );
    const res = await submit();
    const text = await res.text();
    expect(JSON.parse(text)).toEqual({ ok: true, delivered: true, booking: { mode: "api", receiptId: "r-1" } });
    expect(text).not.toContain(TOKEN);

    const setCookie = res.headers.get("set-cookie") || "";
    expect(setCookie).toMatch(/HttpOnly/);
    expect(setCookie).toMatch(/Path=\/api\/ibmc-booking/);
    expect(setCookie).toMatch(/SameSite=Strict/);
    expect(setCookie).not.toContain(TOKEN);
    const session = openSession(readCookie(setCookie.split(";")[0]), SECRET);
    expect(session).toMatchObject({ receiptId: "r-1", origin: "https://crm.example.test", token: TOKEN });
  });

  it("hosted delivery: hands the page the booking link and sets no cookie", async () => {
    fetchMock.mockResolvedValue(
      receipt({ status: "pending", deliveryMethod: "hosted", url: `https://crm.example.test/form-booking#${TOKEN}` }),
    );
    const res = await submit();
    expect(await res.json()).toEqual({
      ok: true,
      delivered: true,
      bookingUrl: `https://crm.example.test/form-booking#${TOKEN}`,
    });
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  it("API delivery without a receipt id: usual confirmation, the token url never reaches the page", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: true,
          result: "pending_booking",
          booking: { status: "pending", deliveryMethod: "api", url: `https://crm.example.test/form-booking#${TOKEN}` },
        }),
        { status: 200 },
      ),
    );
    const res = await submit();
    const text = await res.text();
    expect(JSON.parse(text)).toEqual({ ok: true, delivered: true });
    expect(text).not.toContain(TOKEN);
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  it("no booking: the usual confirmation", async () => {
    fetchMock.mockResolvedValue(receipt());
    const res = await submit();
    expect(await res.json()).toEqual({ ok: true, delivered: true });
    expect(res.headers.get("set-cookie")).toBeNull();
  });
});

describe("promoted demo intake", () => {
  it.each([
    [undefined, undefined, "/demo"],
    ["http://localhost:3000/demo?utm_source=launch", undefined, "/demo"],
    [undefined, "https://quantsentry.com/demo2?utm_source=test", "/demo2"],
    ["http://localhost:3000/demo2", "https://quantsentry.com/demo", "/demo2"],
    [undefined, "https://other.example/demo2", "/demo"],
  ])("records the canonical page for Referer %s and visitor page %s", async (referer, landingPage, path) => {
    fetchMock.mockResolvedValue(receipt());
    const response = await submit({ attribution: { landingPage } }, referer);
    expect(response.status).toBe(200);
    const payload = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(payload.pageUrl).toBe(`https://quantsentry.com${path}`);
  });

  it("requires a valid challenge on both demo routes when Turnstile is enabled", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "test-cloudflare-secret");
    vi.stubEnv("TURNSTILE_SITE_KEY", "test-site-key");
    for (const page of ["/demo", "/demo2"]) {
      const response = await submit({}, "http://localhost:3000" + page);
      expect(await response.json()).toMatchObject({ delivered: false, dropped: true });
    }
    expect(fetchMock).not.toHaveBeenCalled();
    fetchMock.mockResolvedValueOnce(Response.json({ success: true })).mockResolvedValueOnce(receipt());
    const response = await submit({ "cf-turnstile-response": "test-challenge" });
    expect(await response.json()).toMatchObject({ delivered: true });
    expect(fetchMock.mock.calls.map(([url]) => String(url))).toEqual([
      "https://challenges.cloudflare.com/turnstile/v0/siteverify", FORM_URL,
    ]);
    expect(fetchMock.mock.calls[1][1].body).not.toContain("test-challenge");
  });
});
