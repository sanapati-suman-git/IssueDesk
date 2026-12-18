import { describe, expect, it, vi } from "vitest";
import { requireRole } from "../middleware/authorize.js";

describe("requireRole middleware", () => {
  it("allows an admin when admin role is required", () => {
    const request = { user: { role: "admin" } };
    const next = vi.fn();

    requireRole("admin")(request, {}, next);

    expect(next).toHaveBeenCalledOnce();
    expect(next).toHaveBeenCalledWith();
  });

  it("rejects a member when admin role is required", () => {
    const request = { user: { role: "member" } };
    const next = vi.fn();

    requireRole("admin")(request, {}, next);

    expect(next).toHaveBeenCalledOnce();

    const error = next.mock.calls[0][0];

    expect(error.status).toBe(403);
    expect(error.code).toBe("FORBIDDEN");
  });

  it("rejects requests without an authenticated user", () => {
    const request = {};
    const next = vi.fn();

    requireRole("admin")(request, {}, next);

    const error = next.mock.calls[0][0];

    expect(error.status).toBe(403);
    expect(error.code).toBe("FORBIDDEN");
  });

  it("allows a member when member role is permitted", () => {
    const request = { user: { role: "member" } };
    const next = vi.fn();

    requireRole("member", "admin")(request, {}, next);

    expect(next).toHaveBeenCalledWith();
  });
});
