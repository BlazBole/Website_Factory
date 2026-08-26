import type { Niche, WebsiteContent } from '@website-factory/contracts';
import type {
  ContentGenerationContext,
  ContentGenerationResult,
  WebsiteContentProvider,
} from './types.js';


type ExperienceCopy = {
  primaryCta: string;
  serviceEyebrow: string;
  ctaHeadline: string;
  ctaText: string;
  ctaLabel: string;
};

const experienceCopy: Record<ContentGenerationContext['experience'], ExperienceCopy> = {
  expert: {
    primaryCta: 'Dogovorite uvodni posvet',
    serviceEyebrow: 'Strokovna podpora',
    ctaHeadline: 'Začnimo z jasnim uvodnim pogovorom',
    ctaText: 'Opišite izhodišče in cilj. Podjetje vam lahko nato potrdi primeren način sodelovanja in naslednje korake.',
    ctaLabel: 'Pošljite povpraševanje',
  },
  appointment: {
    primaryCta: 'Rezervirajte termin',
    serviceEyebrow: 'Storitve po dogovoru',
    ctaHeadline: 'Izberite termin, ki vam ustreza',
    ctaText: 'Pošljite želeni termin in osnovne informacije. Dejanska razpoložljivost se potrdi neposredno pri izvajalcu.',
    ctaLabel: 'Rezervirajte termin',
  },
  rapid_service: {
    primaryCta: 'Pokličite za hiter odziv',
    serviceEyebrow: 'Hitra pomoč in izvedba',
    ctaHeadline: 'Potrebujete odziv ali oceno situacije?',
    ctaText: 'Opišite lokacijo in težavo oziroma pokličite. Izvajalec potrdi razpoložljivost, obseg in možen termin izvedbe.',
    ctaLabel: 'Pošljite podatke',
  },
  project_showcase: {
    primaryCta: 'Zahtevajte oceno projekta',
    serviceEyebrow: 'Izvedba po meri',
    ctaHeadline: 'Predstavite svoj projekt',
    ctaText: 'Pošljite osnovne mere, fotografije ali opis želenega rezultata. Podjetje lahko nato pripravi naslednji korak.',
    ctaLabel: 'Pošljite povpraševanje',
  },
  local_business: {
    primaryCta: 'Preverite ponudbo ali termin',
    serviceEyebrow: 'Ponudba za obiskovalce',
    ctaHeadline: 'Preverite razpoložljivost in podrobnosti',
    ctaText: 'Za rezervacijo, naročilo ali dodatne informacije stopite v stik neposredno s podjetjem.',
    ctaLabel: 'Vzpostavite stik',
  },
};

type NichePreset = {
  eyebrow: string;
  headline: string;
  serviceIntro: string;
  services: [string, string, string, string, string, string];
};

const presets: Record<Niche, NichePreset> = {
  accounting: {
    eyebrow: 'Računovodske storitve',
    headline: 'Računovodstvo za boljši pregled nad poslovanjem',
    serviceIntro: 'računovodsko podporo za podjetnike in organizacije',
    services: ['Vodenje poslovnih knjig', 'Obračun plač', 'Davčne evidence', 'Letna poročila', 'Priprava pregledov in poročil', 'Podpora pri poslovnih vprašanjih'],
  },
  electrician: {
    eyebrow: 'Elektro storitve',
    headline: 'Pregledne elektro rešitve za dom in poslovni prostor',
    serviceIntro: 'elektroinštalacijske in povezane storitve po dogovoru',
    services: ['Elektroinštalacije', 'Razsvetljava', 'Stikala in vtičnice', 'Pregled napeljave', 'Pametne inštalacije', 'Vzdrževanje in manjša popravila'],
  },
  hairdresser: {
    eyebrow: 'Frizerske in lepotne storitve',
    headline: 'Nega in oblikovanje po vaših željah',
    serviceIntro: 'frizerske oziroma lepotne storitve z osebnim dogovorom',
    services: ['Striženje', 'Barvanje', 'Oblikovanje', 'Nega las in videza', 'Svetovanje glede nege', 'Priprava na posebne priložnosti'],
  },
  car_service: {
    eyebrow: 'Avtoservisne storitve',
    headline: 'Skrb za zanesljivo in urejeno vozilo',
    serviceIntro: 'servisne in vzdrževalne storitve za vozila',
    services: ['Redni servis', 'Diagnostika', 'Menjava obrabnih delov', 'Priprava vozila', 'Menjava pnevmatik', 'Pregled pred daljšo potjo'],
  },
  construction: {
    eyebrow: 'Gradbene storitve',
    headline: 'Dogovorjena izvedba za vaš gradbeni projekt',
    serviceIntro: 'gradbena, obnovitvena in zaključna dela po dogovoru',
    services: ['Gradbena dela', 'Obnove prostorov', 'Zaključna dela', 'Ogled in ocena projekta', 'Sanacije in popravila', 'Svetovanje pred izvedbo'],
  },
  plumbing: {
    eyebrow: 'Vodovodne in strojne inštalacije',
    headline: 'Praktične rešitve za napeljave in ogrevanje',
    serviceIntro: 'vodovodne, ogrevalne in strojno-inštalacijske storitve',
    services: ['Vodovodne inštalacije', 'Ogrevalni sistemi', 'Sanitarna oprema', 'Pregled in vzdrževanje', 'Odprava puščanj', 'Manjša popravila in servis'],
  },
  cleaning: {
    eyebrow: 'Čistilne storitve',
    headline: 'Urejen prostor brez nepotrebnih skrbi',
    serviceIntro: 'čiščenje in vzdrževanje stanovanjskih ali poslovnih prostorov',
    services: ['Redno čiščenje', 'Generalno čiščenje', 'Čiščenje poslovnih prostorov', 'Čiščenje po dogovoru', 'Čiščenje po selitvi ali prenovi', 'Prilagojen načrt čiščenja'],
  },
  landscaping: {
    eyebrow: 'Vrtnarske storitve',
    headline: 'Urejena okolica, prilagojena vašemu prostoru',
    serviceIntro: 'vrtnarska dela in urejanje zunanjih površin',
    services: ['Urejanje okolice', 'Vzdrževanje zelenic', 'Sajenje in obrezovanje', 'Sezonska opravila', 'Priprava zasaditev', 'Odvoz zelenega odreza'],
  },
  carpentry: {
    eyebrow: 'Mizarske storitve',
    headline: 'Lesene rešitve po meri prostora in potreb',
    serviceIntro: 'mizarske izdelke in storitve po predhodnem dogovoru',
    services: ['Pohištvo po meri', 'Leseni elementi', 'Montaža', 'Popravila in prilagoditve', 'Notranja oprema', 'Svetovanje in izmera'],
  },
  transport: {
    eyebrow: 'Prevozne storitve',
    headline: 'Organiziran prevoz po dogovorjenih pogojih',
    serviceIntro: 'prevozne, logistične ali selitvene storitve',
    services: ['Lokalni prevozi', 'Poslovni prevozi', 'Dostava blaga', 'Načrtovanje prevoza', 'Selitve po dogovoru', 'Pomoč pri organizaciji logistike'],
  },
  hospitality: {
    eyebrow: 'Gostinstvo in nastanitve',
    headline: 'Prijeten obisk in preprost stik z ponudnikom',
    serviceIntro: 'gostinsko oziroma nastanitveno ponudbo, ki jo potrdi ponudnik',
    services: ['Ponudba hrane ali pijače', 'Rezervacije', 'Dogodki po dogovoru', 'Informacije za obiskovalce', 'Skupine in posebne priložnosti', 'Darilne možnosti po dogovoru'],
  },
  legal: {
    eyebrow: 'Pravne storitve',
    headline: 'Jasna predstavitev pravne podpore in načina sodelovanja',
    serviceIntro: 'pravne storitve glede na področje dela in dogovor',
    services: ['Uvodni pravni posvet', 'Pregled dokumentacije', 'Priprava pravnih rešitev', 'Zastopanje po dogovoru', 'Pravna mnenja', 'Podpora pri pogajanjih'],
  },
  health: {
    eyebrow: 'Zdravstvene in terapevtske storitve',
    headline: 'Pregleden dostop do informacij in naročanja',
    serviceIntro: 'zdravstvene, terapevtske ali negovalne storitve po potrditvi izvajalca',
    services: ['Uvodni posvet', 'Obravnava po dogovoru', 'Individualni pristop', 'Nadaljnje usmeritve', 'Preventivno svetovanje', 'Spremljanje napredka'],
  },
  consulting: {
    eyebrow: 'Svetovalne storitve',
    headline: 'Od vprašanja do jasnega naslednjega koraka',
    serviceIntro: 'svetovanje in podporo pri poslovnih ali strokovnih izzivih',
    services: ['Uvodna analiza', 'Svetovalni sestanek', 'Priprava priporočil', 'Podpora pri izvedbi', 'Delavnice po dogovoru', 'Spremljanje napredka'],
  },
  it_services: {
    eyebrow: 'IT in digitalne storitve',
    headline: 'Digitalne rešitve, prilagojene dejanskim potrebam',
    serviceIntro: 'računalniške, programske ali digitalne storitve',
    services: ['Tehnična podpora', 'Spletne rešitve', 'Vzdrževanje sistemov', 'Digitalno svetovanje', 'Varnostne kopije in zaščita', 'Uvajanje uporabnikov'],
  },
  real_estate: {
    eyebrow: 'Nepremičninske storitve',
    headline: 'Pregledne informacije za naslednjo nepremičninsko odločitev',
    serviceIntro: 'nepremičninske storitve glede na področje in pooblastila ponudnika',
    services: ['Uvodni pogovor', 'Predstavitev nepremičnin', 'Podpora pri postopku', 'Upravljanje po dogovoru', 'Priprava predstavitve nepremičnine', 'Koordinacija ogledov'],
  },
  retail: {
    eyebrow: 'Prodaja in ponudba izdelkov',
    headline: 'Pregledna predstavitev ponudbe in preprost stik',
    serviceIntro: 'prodajo oziroma ponudbo izdelkov, ki jo potrdi podjetje',
    services: ['Predstavitev ponudbe', 'Svetovanje pri izbiri', 'Naročilo ali rezervacija', 'Podpora kupcem', 'Posebna naročila', 'Poprodajna podpora'],
  },
  generic: {
    eyebrow: 'Storitve za naročnike',
    headline: 'Jasna predstavitev podjetja in preprost stik',
    serviceIntro: 'storitve, prilagojene dogovorjenim potrebam naročnika',
    services: ['Uvodni pogovor', 'Priprava rešitve', 'Izvedba storitve', 'Nadaljnja podpora', 'Svetovanje pred začetkom', 'Prilagoditve po izvedbi'],
  },
};

function truncate(value: string, maxLength: number): string {
  const normalized = value.trim().replace(/\s+/g, ' ');
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, Math.max(1, maxLength - 1)).trimEnd()}…`;
}

function companyName(context: ContentGenerationContext): string {
  return truncate(context.company.displayName ?? context.company.legalName, 78);
}

function locationSuffix(context: ContentGenerationContext): string {
  return context.company.city ? ` v kraju ${truncate(context.company.city, 55)}` : '';
}

function services(preset: NichePreset): WebsiteContent['services'] {
  return preset.services.map((title) => ({
    title,
    description: `${title} se pripravi oziroma izvede glede na dejanske potrebe, razpoložljive podatke in predhodni dogovor z naročnikom.`,
  }));
}

const benefits: WebsiteContent['benefits'] = [
  {
    title: 'Jasen prvi korak',
    description: 'Obiskovalec hitro razume, kako stopiti v stik in katere informacije naj pripravi.',
  },
  {
    title: 'Pregledna predstavitev',
    description: 'Glavne možnosti sodelovanja so predstavljene v razumljivih in kratkih sklopih.',
  },
  {
    title: 'Dogovor po meri',
    description: 'Končni obseg, roki in pogoji se določijo glede na konkretno povpraševanje.',
  },
];

const faq: WebsiteContent['faq'] = [
  {
    question: 'Kako pošljem povpraševanje?',
    answer: 'Uporabite objavljeni kontakt in na kratko opišite, kaj potrebujete ter kje naj bi se storitev izvedla.',
  },
  {
    question: 'Kako se določi obseg storitve?',
    answer: 'Obseg se določi po uvodnem pogovoru, ko so znani cilj, izhodiščno stanje in posebne zahteve.',
  },
  {
    question: 'Kako se pripravi cena?',
    answer: 'Cena je odvisna od zahtevnosti, potrebnega časa, materiala in dogovorjenega obsega izvedbe.',
  },
  {
    question: 'Kdaj lahko pričakujem odgovor?',
    answer: 'Čas odgovora je odvisen od razpoložljivosti podjetja. Za časovno občutljive zadeve je smiseln telefonski stik.',
  },
];

export class MockWebsiteContentProvider implements WebsiteContentProvider {
  async generate(context: ContentGenerationContext): Promise<ContentGenerationResult> {
    const preset = presets[context.company.niche];
    const experience = experienceCopy[context.experience];
    const name = companyName(context);
    const location = locationSuffix(context);

    const content: WebsiteContent = {
      hero: {
        eyebrow: preset.eyebrow,
        headline: preset.headline,
        subheadline: `${name}${location} predstavlja ${preset.serviceIntro}. Za točen obseg ponudbe in pogoje pošljite povpraševanje.`,
        primaryCtaLabel: experience.primaryCta,
      },
      services: services(preset),
      benefits,
      about: {
        title: `O podjetju ${name}`,
        paragraphs: [
          `${name} je poslovni subjekt${location}, predstavljen na podlagi javnih registrskih podatkov. Vsebina te demo strani je osnutek in pred dejansko objavo zahteva potrditev podjetja.`,
          'Spletna predstavitev obiskovalcu ponuja osnovni pregled možnih storitev in dostop do kontaktnih podatkov. Dejanska ponudba, pogoji ter razpoložljivost se vedno preverijo neposredno pri podjetju.',
        ],
      },
      faq,
      cta: {
        headline: experience.ctaHeadline,
        text: experience.ctaText,
        label: experience.ctaLabel,
      },
      seo: {
        title: truncate(`${name} | ${preset.eyebrow}`, 70),
        description: truncate(
          `${name}${location}: osnovna predstavitev, možne storitve in kontakt za dodatne informacije.`,
          170,
        ),
      },
    };

    return {
      provider: 'mock',
      model: 'deterministic-template-v3',
      content,
      usage: { inputTokens: 0, outputTokens: 0 },
    };
  }
}
