function parseBooleanFlag(value: string | undefined): boolean {
  if (value === undefined) {
    return true;
  }

  const normalized = value.trim().toLowerCase();
  return normalized === "true" || normalized === "1" || normalized === "yes";
}

export function isTextPreviewEnabled(): boolean {
  return parseBooleanFlag(process.env.NEXT_PUBLIC_ENABLE_TEXT_PREVIEW);
}

