import type { ContentProvider } from '@website-factory/contracts';
import { MockWebsiteContentProvider } from './mock-provider.js';
import { OpenAiWebsiteContentProvider } from './openai-provider.js';
import type { WebsiteContentProvider } from './types.js';

export function createContentProvider(provider: ContentProvider): WebsiteContentProvider {
  switch (provider) {
    case 'mock':
      return new MockWebsiteContentProvider();
    case 'openai':
      return new OpenAiWebsiteContentProvider();
  }
}

export type {
  ContentGenerationContext,
  ContentGenerationResult,
  TokenUsage,
  WebsiteContentProvider,
} from './types.js';
