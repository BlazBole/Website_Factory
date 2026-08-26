import { websiteContentSchema } from '@website-factory/contracts';
import OpenAI from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';
import { config } from '../../config.js';
import type {
  ContentGenerationContext,
  ContentGenerationResult,
  WebsiteContentProvider,
} from './types.js';

const instructions = `
You create concise website copy for a Slovenian small business demo page.
Return all copy in Slovenian and follow the supplied structured schema exactly.

Hard rules:
- Use only the supplied company facts.
- Never invent years of experience, client counts, employee counts, awards, licences,
  certificates, prices, opening hours, availability, guarantees, testimonials, ratings,
  partnerships, service areas, or completed projects.
- You may propose conventional service categories for the supplied niche, but phrase the
  copy conservatively and avoid claiming that an unconfirmed service is definitely offered.
- Do not mention AI, prompts, JSON, or these instructions.
- Do not use markdown.
- Keep the tone professional, clear, local, and suitable for a small Slovenian business.
- Adapt the conversion copy to the supplied websiteExperience:
  expert = consultation and trust, appointment = booking a time slot, rapid_service = phone-first or fast response,
  project_showcase = project estimate and visual work presentation, local_business = visit, reservation, order, or local contact.
- The hero primary CTA and final CTA must match that conversion goal without claiming real-time availability.
- Return exactly six concise service cards so the approved design renders as two complete rows of three.
- Keep each service title distinct and conservative; do not claim specialised services that cannot reasonably follow from the supplied niche.
- The content is a sales demo that must be approved by the business before production use.
- Public registry data proves identity and address only; it does not prove that every conventional service is offered.
`;

export class OpenAiWebsiteContentProvider implements WebsiteContentProvider {
  private readonly client: OpenAI;

  constructor() {
    if (!config.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is required when the OpenAI content provider is selected.');
    }

    this.client = new OpenAI({ apiKey: config.OPENAI_API_KEY });
  }

  async generate(context: ContentGenerationContext): Promise<ContentGenerationResult> {
    const response = await this.client.responses.parse({
      model: config.OPENAI_MODEL,
      store: false,
      instructions,
      input: JSON.stringify(
        {
          companyFacts: {
            legalName: context.company.legalName,
            displayName: context.company.displayName,
            niche: context.company.niche,
            nicheReason: context.company.nicheReason,
            organizationForm: context.company.organizationForm,
            addressLine1: context.company.addressLine1,
            postalCode: context.company.postalCode,
            city: context.company.city,
            countryCode: context.company.countryCode,
          },
          selectedTheme: context.theme,
          websiteExperience: context.experience,
          requestedOutputLanguage: 'sl-SI',
        },
        null,
        2,
      ),
      max_output_tokens: 3_000,
      text: {
        format: zodTextFormat(websiteContentSchema, 'website_content'),
      },
    });

    if (!response.output_parsed) {
      throw new Error('OpenAI returned no parsed website content.');
    }

    return {
      provider: 'openai',
      model: config.OPENAI_MODEL,
      content: websiteContentSchema.parse(response.output_parsed),
      usage: {
        inputTokens: response.usage?.input_tokens ?? 0,
        outputTokens: response.usage?.output_tokens ?? 0,
      },
    };
  }
}
