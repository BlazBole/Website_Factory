import type {
  Company,
  ContentProvider,
  Theme,
  WebsiteContent,
  WebsiteExperience,
} from '@website-factory/contracts';

export type ContentGenerationContext = {
  company: Company;
  theme: Theme;
  experience: WebsiteExperience;
};

export type TokenUsage = {
  inputTokens: number;
  outputTokens: number;
};

export type ContentGenerationResult = {
  provider: ContentProvider;
  model: string;
  content: WebsiteContent;
  usage: TokenUsage;
};

export interface WebsiteContentProvider {
  generate(context: ContentGenerationContext): Promise<ContentGenerationResult>;
}
