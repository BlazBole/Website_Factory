import { config } from '../config.js';

export function estimateOpenAiCostUsd(inputTokens: number, outputTokens: number): number {
  const inputCost = (inputTokens / 1_000_000) * config.OPENAI_INPUT_USD_PER_MILLION;
  const outputCost = (outputTokens / 1_000_000) * config.OPENAI_OUTPUT_USD_PER_MILLION;
  return Number((inputCost + outputCost).toFixed(8));
}
