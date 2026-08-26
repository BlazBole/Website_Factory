import {
  resolveWebsiteExperience,
  resolveWebsiteTheme,
  type Niche,
  type Theme,
  type ThemeSelection,
  type WebsiteExperience,
} from '@website-factory/contracts';

export type ExperiencePresentation = {
  key: WebsiteExperience;
  label: string;
  description: string;
  heroKicker: string;
  primaryLabel: string;
  secondaryLabel: string;
  servicesEyebrow: string;
  servicesTitle: string;
  servicesText: string;
  conversionEyebrow: string;
  conversionTitle: string;
  conversionText: string;
  conversionAnchor: string;
  navigation: Array<{ href: string; label: string }>;
};

export const experiencePresentations: Record<WebsiteExperience, ExperiencePresentation> = {
  expert: {
    key: 'expert',
    label: 'Strokovni lead',
    description: 'Za računovodstvo, pravo, svetovanje, IT in druge storitve, kjer sta ključna zaupanje in uvodni pogovor.',
    heroKicker: 'Strokovna podpora',
    primaryLabel: 'Dogovorite uvodni posvet',
    secondaryLabel: 'Spoznajte pristop',
    servicesEyebrow: 'Področja sodelovanja',
    servicesTitle: 'Jasna pot od vprašanja do rešitve',
    servicesText: 'Predstavitev obiskovalca vodi od razumevanja storitev do varnega prvega stika.',
    conversionEyebrow: 'Uvodni posvet',
    conversionTitle: 'Povejte, kaj želite urediti',
    conversionText: 'Kratek opis izhodišča pomaga podjetju pripraviti primeren naslednji korak.',
    conversionAnchor: '#kontakt',
    navigation: [
      { href: '#storitve', label: 'Storitve' },
      { href: '#proces', label: 'Pristop' },
      { href: '#o-nas', label: 'O podjetju' },
      { href: '#kontakt', label: 'Kontakt' },
    ],
  },
  appointment: {
    key: 'appointment',
    label: 'Rezervacija termina',
    description: 'Za frizerstvo, lepoto, terapije in druge storitve, pri katerih je glavni cilj rezervacija termina.',
    heroKicker: 'Termin po dogovoru',
    primaryLabel: 'Rezervirajte termin',
    secondaryLabel: 'Poglejte storitve',
    servicesEyebrow: 'Storitve in obravnave',
    servicesTitle: 'Izberite storitev, nato predlagajte termin',
    servicesText: 'Demo prikazuje premium rezervacijsko izkušnjo, ki jo v WordPressu povežete z obrazcem ali booking vtičnikom.',
    conversionEyebrow: 'Koledar terminov',
    conversionTitle: 'Najdite termin, ki vam ustreza',
    conversionText: 'Izbira spodaj je vizualni demo. Dejanski termin potrdi izvajalec oziroma booking sistem.',
    conversionAnchor: '#termin',
    navigation: [
      { href: '#storitve', label: 'Storitve' },
      { href: '#termin', label: 'Termini' },
      { href: '#o-nas', label: 'O izvajalcu' },
      { href: '#kontakt', label: 'Kontakt' },
    ],
  },
  rapid_service: {
    key: 'rapid_service',
    label: 'Klic in hiter odziv',
    description: 'Za električarje, vodovodarje, servise in prevoze, kjer obiskovalec potrebuje hiter klic ali oceno težave.',
    heroKicker: 'Hiter prvi stik',
    primaryLabel: 'Pokličite za odziv',
    secondaryLabel: 'Opišite težavo',
    servicesEyebrow: 'Pomoč na terenu',
    servicesTitle: 'Pravi podatek ob pravem času',
    servicesText: 'Telefon, lokacija in kratek opis situacije so v ospredju, brez nepotrebnih korakov.',
    conversionEyebrow: 'Hiter postopek',
    conversionTitle: 'Od klica do dogovorjene izvedbe',
    conversionText: 'Obiskovalec hitro razume, katere podatke naj pripravi in kako poteka naslednji korak.',
    conversionAnchor: '#hiter-stik',
    navigation: [
      { href: '#storitve', label: 'Storitve' },
      { href: '#proces', label: 'Kako poteka' },
      { href: '#obmocje', label: 'Območje' },
      { href: '#kontakt', label: 'Povpraševanje' },
    ],
  },
  project_showcase: {
    key: 'project_showcase',
    label: 'Predstavitev izvedb',
    description: 'Za gradbeništvo, mizarstvo, vrtnarstvo, čiščenje in nepremičnine, kjer odloča vizualna predstavitev projekta.',
    heroKicker: 'Projekt po meri',
    primaryLabel: 'Zahtevajte oceno projekta',
    secondaryLabel: 'Poglejte možnosti',
    servicesEyebrow: 'Možnosti izvedbe',
    servicesTitle: 'Od ideje do konkretnega rezultata',
    servicesText: 'Velike vizualne površine, proces in jasen obrazec za oceno projekta ustvarijo močan prvi vtis.',
    conversionEyebrow: 'Ocena projekta',
    conversionTitle: 'Pošljite opis, mere ali fotografije',
    conversionText: 'Podjetje lahko na podlagi osnovnih informacij predlaga ogled, vprašanja in naslednji korak.',
    conversionAnchor: '#projekt',
    navigation: [
      { href: '#storitve', label: 'Storitve' },
      { href: '#izvedbe', label: 'Predstavitev' },
      { href: '#proces', label: 'Proces' },
      { href: '#kontakt', label: 'Ocena projekta' },
    ],
  },
  local_business: {
    key: 'local_business',
    label: 'Lokalni obisk in ponudba',
    description: 'Za gostinstvo, nastanitve, trgovino in druga lokalna podjetja, kjer so pomembni obisk, rezervacija ali naročilo.',
    heroKicker: 'Lokalna ponudba',
    primaryLabel: 'Preverite ponudbo ali rezervacijo',
    secondaryLabel: 'Kako do nas',
    servicesEyebrow: 'Ponudba',
    servicesTitle: 'Vse bistveno za odločitev o obisku',
    servicesText: 'Ponudba, lokacija in neposreden stik so zbrane v hitri mobilni izkušnji.',
    conversionEyebrow: 'Obisk ali rezervacija',
    conversionTitle: 'Preverite podrobnosti neposredno pri ponudniku',
    conversionText: 'Razpoložljivost, odpiralni čas in končno ponudbo vedno potrdi podjetje.',
    conversionAnchor: '#obisk',
    navigation: [
      { href: '#ponudba', label: 'Ponudba' },
      { href: '#obisk', label: 'Obisk' },
      { href: '#o-nas', label: 'O podjetju' },
      { href: '#kontakt', label: 'Kontakt' },
    ],
  },
};

export function getExperiencePresentation(niche: Niche): ExperiencePresentation {
  return experiencePresentations[resolveWebsiteExperience(niche)];
}

export function getResolvedTheme(niche: Niche, selection: ThemeSelection): Theme {
  return resolveWebsiteTheme(niche, selection);
}
