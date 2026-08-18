import {
  nicheSchema,
  type Niche,
  type NicheClassificationMode,
  type NicheClassificationSource,
} from '@website-factory/contracts';
import OpenAI from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';
import { z } from 'zod';
import { config } from '../../config.js';
import type { CompanyRow } from '../../db/schema.js';

export type NicheClassification = {
  niche: Niche;
  confidence: number;
  source: NicheClassificationSource;
  reason: string;
  model: string | null;
  inputTokens: number;
  outputTokens: number;
};

type Rule = {
  niche: Niche;
  pattern: RegExp;
  reason: string;
  confidence: number;
};

const rules: Rule[] = [
  { niche: 'accounting', pattern: /računovod|knjigovod|obračun\s+plač|davčn(?:o|e|i)\s+svetov/i, reason: 'Naziv vsebuje računovodske ali knjigovodske izraze.', confidence: 0.96 },
  { niche: 'electrician', pattern: /elektroinštal|električar|elektromontaž|elektro\s*(?:servis|storitve|montaž)/i, reason: 'Naziv vsebuje električarske ali elektroinštalacijske izraze.', confidence: 0.94 },
  { niche: 'hairdresser', pattern: /frizer|frizersk|kozmetič|lepotni\s+salon|nega\s+las/i, reason: 'Naziv vsebuje frizerske ali lepotne izraze.', confidence: 0.93 },
  { niche: 'car_service', pattern: /avtoservis|avto\s*servis|servis\s+vozil|vulkanizer|avtomehan|avtoklepar|avtoličar/i, reason: 'Naziv vsebuje izraze za servis ali vzdrževanje vozil.', confidence: 0.95 },
  { niche: 'plumbing', pattern: /vodovod|inštalacij.*voda|ogrevanje|centraln.*kurjav|strojne\s+inštalacije/i, reason: 'Naziv vsebuje vodovodne ali strojno-inštalacijske izraze.', confidence: 0.91 },
  { niche: 'construction', pattern: /gradbeništ|gradbene\s+storitve|fasader|krovstvo|tesarstvo|slikopleskar|keramičar|zemeljska\s+dela|gradbena\s+mehanizacija/i, reason: 'Naziv vsebuje gradbene ali zaključne obrtne izraze.', confidence: 0.89 },
  { niche: 'cleaning', pattern: /čiščen|čistilni\s+servis|pranje\s+oken|vzdrževanje\s+objektov/i, reason: 'Naziv vsebuje izraze za čiščenje ali vzdrževanje objektov.', confidence: 0.92 },
  { niche: 'landscaping', pattern: /vrtnar|hortikultur|urejanje\s+okolice|košnja|drevesnic|cvetličar/i, reason: 'Naziv vsebuje vrtnarske ali krajinske izraze.', confidence: 0.91 },
  { niche: 'carpentry', pattern: /mizar|mizarstvo|pohištvo\s+po\s+meri|lesene\s+izdelke|stavbno\s+pohištvo/i, reason: 'Naziv vsebuje mizarske ali lesarske izraze.', confidence: 0.94 },
  { niche: 'transport', pattern: /transport|prevoz|logistik|selitv|avtoprevozni/i, reason: 'Naziv vsebuje transportne ali logistične izraze.', confidence: 0.9 },
  { niche: 'hospitality', pattern: /gostiln|restavracij|picerij|okrepčevalnic|hotel|apartmaj|turistična\s+kmetija|catering/i, reason: 'Naziv vsebuje gostinske ali nastanitvene izraze.', confidence: 0.9 },
  { niche: 'legal', pattern: /odvetni|pravne\s+storitve|notar|mediacij/i, reason: 'Naziv vsebuje pravne ali odvetniške izraze.', confidence: 0.94 },
  { niche: 'health', pattern: /fizioterap|zobozdrav|ambulant|masaž|terapevt|zdravstven|optik|veterinar/i, reason: 'Naziv vsebuje zdravstvene ali terapevtske izraze.', confidence: 0.86 },
  { niche: 'it_services', pattern: /računalni|informatik|programir|spletne\s+rešitve|it\s+storitve|digitalne\s+rešitve/i, reason: 'Naziv vsebuje informacijske ali računalniške izraze.', confidence: 0.88 },
  { niche: 'real_estate', pattern: /nepremičnin|upravljanje\s+nepremičnin|posredovanje\s+nepremičnin/i, reason: 'Naziv vsebuje nepremičninske izraze.', confidence: 0.94 },
  { niche: 'consulting', pattern: /svetovanje|consulting|poslovne\s+storitve|projektno\s+vodenje/i, reason: 'Naziv vsebuje svetovalne ali poslovne izraze.', confidence: 0.78 },
  { niche: 'retail', pattern: /trgovin|prodajaln|maloprodaj|spletna\s+trgovina/i, reason: 'Naziv vsebuje trgovske ali prodajne izraze.', confidence: 0.82 },
];

function searchableText(company: Pick<CompanyRow, 'legalName' | 'displayName' | 'organizationForm'>): string {
  return [company.legalName, company.displayName, company.organizationForm]
    .filter((value): value is string => Boolean(value))
    .join(' | ')
    .normalize('NFC');
}

export function classifyNicheByRules(
  company: Pick<CompanyRow, 'legalName' | 'displayName' | 'organizationForm'>,
): NicheClassification {
  const text = searchableText(company);
  for (const rule of rules) {
    if (rule.pattern.test(text)) {
      return {
        niche: rule.niche,
        confidence: rule.confidence,
        source: 'rules',
        reason: rule.reason,
        model: null,
        inputTokens: 0,
        outputTokens: 0,
      };
    }
  }

  return {
    niche: 'generic',
    confidence: 0.25,
    source: 'fallback',
    reason: 'Iz javnega naziva podjetja ni bilo mogoče dovolj zanesljivo določiti pripravljene niše.',
    model: null,
    inputTokens: 0,
    outputTokens: 0,
  };
}

const aiResultSchema = z.object({
  niche: nicheSchema,
  confidence: z.number().min(0).max(1),
  reason: z.string().trim().min(5).max(300),
});

async function classifyNicheWithOpenAi(
  company: Pick<CompanyRow, 'legalName' | 'displayName' | 'organizationForm' | 'city'>,
): Promise<NicheClassification> {
  if (!config.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY ni nastavljen, zato AI klasifikacija ni na voljo.');
  }

  const client = new OpenAI({ apiKey: config.OPENAI_API_KEY });
  const response = await client.responses.parse({
    model: config.OPENAI_MODEL,
    store: false,
    instructions: `
Razvrsti slovensko podjetje v natanko eno dovoljeno nišo za predlogo spletne strani.
Dovoljene niše so: accounting, electrician, hairdresser, car_service, construction,
plumbing, cleaning, landscaping, carpentry, transport, hospitality, legal, health,
consulting, it_services, real_estate, retail in generic.

Uporabi samo naziv, pravnoorganizacijsko obliko in kraj. Iz naziva lahko razbereš očitno
vrsto dejavnosti, vendar ne izmišljaj storitev. Kadar naziv ni dovolj poveden, izberi generic.
Odgovor naj bo v slovenščini in naj pojasni samo razlog razvrstitve.
`,
    input: JSON.stringify({
      legalName: company.legalName,
      displayName: company.displayName,
      organizationForm: company.organizationForm,
      city: company.city,
    }),
    max_output_tokens: 300,
    text: { format: zodTextFormat(aiResultSchema, 'niche_classification') },
  });

  if (!response.output_parsed) throw new Error('AI klasifikator ni vrnil strukturiranega rezultata.');
  const parsed = aiResultSchema.parse(response.output_parsed);
  const belowThreshold = parsed.confidence < config.AI_NICHE_MIN_CONFIDENCE;

  return {
    niche: belowThreshold ? 'generic' : parsed.niche,
    confidence: parsed.confidence,
    source: 'openai',
    reason: belowThreshold
      ? `Rezultat ni dosegel praga ${config.AI_NICHE_MIN_CONFIDENCE}: ${parsed.reason}`
      : parsed.reason,
    model: config.OPENAI_MODEL,
    inputTokens: response.usage?.input_tokens ?? 0,
    outputTokens: response.usage?.output_tokens ?? 0,
  };
}

export async function classifyNiche(
  company: Pick<CompanyRow, 'legalName' | 'displayName' | 'organizationForm' | 'city'>,
  mode: NicheClassificationMode,
): Promise<NicheClassification> {
  const deterministic = classifyNicheByRules(company);
  if (mode === 'rules') return deterministic;
  if (mode === 'hybrid' && deterministic.niche !== 'generic') return deterministic;

  try {
    return await classifyNicheWithOpenAi(company);
  } catch (error) {
    if (mode === 'openai') throw error;
    return {
      ...deterministic,
      reason: `${deterministic.reason} AI dopolnitev ni bila na voljo.`,
    };
  }
}
