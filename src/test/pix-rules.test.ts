import { describe, expect, it } from "vitest";
import {
  canManagePlatform,
  canManageStudio,
  canUpload,
  canSearch,
  validatePhoto,
} from "@/lib/validation";
import { api, ApiError } from "@/lib/api/client";

describe("PODDAR PIX access rules", () => {
  it("only super administrators can manage the platform", () => {
    expect(canManagePlatform("super_admin")).toBe(true);
    for (const role of ["photographer", "event_manager", "guest"] as const)
      expect(canManagePlatform(role)).toBe(false);
    expect(canManagePlatform()).toBe(false);
  });
  it("event managers cannot manage studios", () => {
    expect(canManageStudio("event_manager")).toBe(false);
    expect(canManageStudio("photographer")).toBe(true);
    expect(canManageStudio("guest")).toBe(false);
  });
  it("photographers and assigned event managers can upload, but guests cannot", () => {
    expect(canUpload("photographer")).toBe(true);
    expect(canUpload("event_manager")).toBe(true);
    expect(canUpload("guest")).toBe(false);
    expect(canUpload()).toBe(false);
  });
});
describe("Photo validation", () => {
  it("accepts JPEG, PNG and WebP but rejects other formats", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"])
      expect(validatePhoto({ type, size: 1024 })).toBeNull();
    expect(validatePhoto({ type: "image/gif", size: 1024 })).not.toBeNull();
    expect(validatePhoto({ type: "application/pdf", size: 1024 })).not.toBeNull();
  });
  it("enforces the external service’s exact byte limit", () => {
    expect(validatePhoto({ type: "image/jpeg", size: 4096 }, 4096)).toBeNull();
    expect(validatePhoto({ type: "image/jpeg", size: 4097 }, 4096)).not.toBeNull();
  });
  it("rejects empty photographs", () => {
    expect(validatePhoto({ type: "image/jpeg", size: 0 })).not.toBeNull();
  });
});
describe("Biometric consent", () => {
  const selfie = new File(["selfie"], "selfie.jpg", { type: "image/jpeg" });
  it("cannot search without explicit consent", () => {
    expect(canSearch(false, "event-token", selfie)).toBe(false);
    expect(canSearch(true, "event-token", selfie)).toBe(true);
  });
  it("requires a specific event access token", () => {
    expect(canSearch(true, "", selfie)).toBe(false);
  });
  it("requires a valid selfie", () => {
    expect(canSearch(true, "event-token", null)).toBe(false);
    expect(
      canSearch(true, "event-token", new File(["data"], "selfie.gif", { type: "image/gif" })),
    ).toBe(false);
  });
});
describe("Unavailable integration", () => {
  it("does not authenticate an account when no external API is configured", async () => {
    await expect(api.login("person@example.com", "not-a-real-password")).rejects.toBeInstanceOf(
      ApiError,
    );
  });
});
