import { afterEach, describe, expect, it } from "vitest";
import { isTextPreviewEnabled } from "@/lib/feature-flags";

describe("feature flags", () => {
  const originalValue = process.env.NEXT_PUBLIC_ENABLE_TEXT_PREVIEW;

  afterEach(() => {
    process.env.NEXT_PUBLIC_ENABLE_TEXT_PREVIEW = originalValue;
  });

  it("enables preview by default when value is undefined", () => {
    delete process.env.NEXT_PUBLIC_ENABLE_TEXT_PREVIEW;
    expect(isTextPreviewEnabled()).toBe(true);
  });

  it("parses enabled values", () => {
    process.env.NEXT_PUBLIC_ENABLE_TEXT_PREVIEW = "true";
    expect(isTextPreviewEnabled()).toBe(true);

    process.env.NEXT_PUBLIC_ENABLE_TEXT_PREVIEW = "1";
    expect(isTextPreviewEnabled()).toBe(true);

    process.env.NEXT_PUBLIC_ENABLE_TEXT_PREVIEW = "yes";
    expect(isTextPreviewEnabled()).toBe(true);
  });

  it("parses disabled values", () => {
    process.env.NEXT_PUBLIC_ENABLE_TEXT_PREVIEW = "false";
    expect(isTextPreviewEnabled()).toBe(false);

    process.env.NEXT_PUBLIC_ENABLE_TEXT_PREVIEW = "0";
    expect(isTextPreviewEnabled()).toBe(false);

    process.env.NEXT_PUBLIC_ENABLE_TEXT_PREVIEW = "no";
    expect(isTextPreviewEnabled()).toBe(false);
  });
});

