const SENSITIVE_PATTERNS = [
  /(password["']?\s*[:=]\s*["']?)([^"'\s,}]+)/gi,
  /(passwd["']?\s*[:=]\s*["']?)([^"'\s,}]+)/gi,
  /(api_?key["']?\s*[:=]\s*["']?)([^"'\s,}]+)/gi,
  /(GEMINI_API_KEY\s*[:=]\s*)([^\s]+)/gi,
];

export function maskSecrets(input: string, explicitSecrets: string[] = []): string {
  let masked = input;
  for (const secret of explicitSecrets) {
    if (secret && secret.length > 0) {
      masked = masked.split(secret).join("***MASKED***");
    }
  }
  for (const pattern of SENSITIVE_PATTERNS) {
    masked = masked.replace(pattern, "$1***MASKED***");
  }
  return masked;
}

export function safeLog(
  level: "info" | "warn" | "error",
  message: string,
  explicitSecrets: string[] = []
) {
  const sanitized = maskSecrets(message, explicitSecrets);
  const prefix = `[classi-auto-assistant]`;
  if (level === "error") {
    console.error(`${prefix} ${sanitized}`);
  } else if (level === "warn") {
    console.warn(`${prefix} ${sanitized}`);
  } else {
    console.info(`${prefix} ${sanitized}`);
  }
}
