// Which OpenAI model Backstage uses to describe photos (alt text, filenames).
//
// OpenAI switched off gpt-5 (and its mini/nano/pro versions) on 11 Dec 2026.
// Vercel's OPENAI_VISION_MODEL setting may still say "gpt-5", so any retired
// name is swapped for OpenAI's recommended replacement here. That way the
// site keeps working whatever the Vercel setting says.

export const DEFAULT_VISION_MODEL = "gpt-6.2-sol";

const RETIRED_MODELS: Record<string, string> = {
  "gpt-5": "gpt-6.2-sol",
  "gpt-5-2025-08-07": "gpt-6.2-sol",
  "gpt-5-pro": "gpt-6.2-sol",
  "gpt-5-mini": "gpt-6.1-terra",
  "gpt-5-mini-2025-08-07": "gpt-6.1-terra",
  "gpt-5-nano": "gpt-6-luna",
  "gpt-5-nano-2025-08-07": "gpt-6-luna",
  o3: "gpt-6.2-sol",
  "o3-pro": "gpt-6.2-sol",
};

export function getVisionModel(): string {
  const configured = process.env.OPENAI_VISION_MODEL?.trim();

  if (!configured) {
    return DEFAULT_VISION_MODEL;
  }

  return RETIRED_MODELS[configured.toLowerCase()] ?? configured;
}
