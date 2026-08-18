import type { Niche, WebsiteContent } from '@website-factory/contracts';
import type {
  ContentGenerationContext,
  ContentGenerationResult,
  WebsiteContentProvider,
} from './types.js';

type NichePreset = {
  eyebrow: string;
  headline: string;
  serviceIntro: string;
  services: WebsiteContent['services'];
  benefits: WebsiteContent['benefits'];
  faq: WebsiteContent['faq'];
};

const presets: Record<Niche, NichePreset> = {
  accounting: {
    eyebrow: 'Računovodske storitve',
    headline: 'Računovodstvo, s katerim lažje ohranite pregled',
    serviceIntro: 'pregledno računovodsko podporo za podjetnike in manjša podjetja',
    services: [
      {
        title: 'Vodenje poslovnih knjig',
        description: 'Urejanje knjigovodskih evidenc in dokumentacije glede na dogovorjeni obseg sodelovanja.',
      },
      {
        title: 'Obračun plač',
        description: 'Priprava obračunov plač ter spremljajoče dokumentacije za zaposlene in naročnika.',
      },
      {
        title: 'Davčne evidence',
        description: 'Podpora pri urejanju DDV evidenc, rokov in podatkov, potrebnih za davčne obveznosti.',
      },
      {
        title: 'Letna poročila',
        description: 'Priprava podatkov in dokumentacije za zaključna poročila v dogovorjenem obsegu.',
      },
    ],
    benefits: [
      {
        title: 'Jasna komunikacija',
        description: 'Vprašanja, dokumenti in naslednji koraki so predstavljeni razumljivo in pregledno.',
      },
      {
        title: 'Urejena dokumentacija',
        description: 'Dogovorjen proces pomaga zmanjšati iskanje dokumentov in spremljanje rokov.',
      },
      {
        title: 'Podpora podjetniku',
        description: 'Več časa lahko namenite svoji dejavnosti, administrativne naloge pa obravnavate sistematično.',
      },
    ],
    faq: [
      {
        question: 'Katere podatke potrebujete za pripravo ponudbe?',
        answer: 'Običajno zadoščajo pravna oblika, dejavnost, okvirno število dokumentov, število zaposlenih in želene storitve.',
      },
      {
        question: 'Ali je sodelovanje mogoče tudi na daljavo?',
        answer: 'Način izmenjave dokumentov in komunikacije se določi ob dogovoru, glede na potrebe in možnosti podjetja.',
      },
      {
        question: 'Kako hitro lahko začnemo?',
        answer: 'Začetek je odvisen od razpoložljivosti, urejenosti dokumentacije in dogovorjenega obsega storitev.',
      },
      {
        question: 'Kako se določi cena?',
        answer: 'Cena se praviloma pripravi individualno glede na obseg dokumentacije, zahtevnost in izbrane storitve.',
      },
    ],
  },
  electrician: {
    eyebrow: 'Elektro storitve',
    headline: 'Pregledne elektro rešitve za vaš naslednji poseg',
    serviceIntro: 'elektro storitve za gospodinjstva, poslovne prostore in manjše projekte',
    services: [
      {
        title: 'Elektroinštalacije',
        description: 'Izvedba ali prilagoditev elektroinštalacij glede na dogovorjen načrt in dejansko stanje objekta.',
      },
      {
        title: 'Menjava stikal in vtičnic',
        description: 'Zamenjava ali namestitev osnovnih elektro elementov po predhodnem ogledu in dogovoru.',
      },
      {
        title: 'Razsvetljava',
        description: 'Montaža in prilagoditev svetil ter pomoč pri praktični razporeditvi svetlobnih točk.',
      },
      {
        title: 'Pregled napeljave',
        description: 'Osnovni pregled stanja napeljave in opredelitev predlaganih naslednjih korakov.',
      },
    ],
    benefits: [
      {
        title: 'Dogovorjen obseg',
        description: 'Pred izvedbo se opredelijo potrebna dela, dostop do objekta in pričakovani rezultat.',
      },
      {
        title: 'Pregledna izvedba',
        description: 'Naročnik dobi jasen pregled nad potekom in morebitnimi dodatnimi ugotovitvami.',
      },
      {
        title: 'Praktične rešitve',
        description: 'Predlogi so prilagojeni prostoru, namenu uporabe in dejanskemu stanju napeljave.',
      },
    ],
    faq: [
      {
        question: 'Ali je pred izvedbo potreben ogled?',
        answer: 'Pri večini posegov je ogled smiseln, saj omogoči oceno stanja, dostopa, materiala in obsega dela.',
      },
      {
        question: 'Ali material zagotovite vi?',
        answer: 'Dobava materiala se dogovori pred začetkom. Pri nekaterih projektih ga zagotovi izvajalec, pri drugih naročnik.',
      },
      {
        question: 'Kako se pripravi ponudba?',
        answer: 'Ponudba temelji na opisu posega, ogledu, potrebnem materialu in ocenjenem obsegu dela.',
      },
      {
        question: 'Na katerem območju izvajate storitve?',
        answer: 'Območje izvajanja in morebitni potni stroški se preverijo ob povpraševanju.',
      },
    ],
  },
  hairdresser: {
    eyebrow: 'Frizerske storitve',
    headline: 'Termin za nego in oblikovanje pričeske po vaših željah',
    serviceIntro: 'frizerske storitve z osebnim dogovorom glede želja in izvedbe',
    services: [
      {
        title: 'Striženje',
        description: 'Striženje se prilagodi željam, tipu las in dogovoru pred začetkom storitve.',
      },
      {
        title: 'Barvanje',
        description: 'Izbira odtenka in postopka se določi po pogovoru ter oceni trenutnega stanja las.',
      },
      {
        title: 'Fen frizura',
        description: 'Oblikovanje pričeske za vsakodnevni videz ali dogodek v dogovorjenem terminu.',
      },
      {
        title: 'Nega las',
        description: 'Izbor nege glede na stanje las in želeni rezultat, po predhodnem posvetu.',
      },
    ],
    benefits: [
      {
        title: 'Osebni posvet',
        description: 'Pred storitvijo se uskladijo želje, možnosti izvedbe in pričakovani rezultat.',
      },
      {
        title: 'Dogovorjen termin',
        description: 'Rezervacija termina omogoča bolj organiziran obisk in dovolj časa za izbrano storitev.',
      },
      {
        title: 'Prilagojen pristop',
        description: 'Postopek se prilagodi tipu las, trenutnemu stanju in želenemu videzu.',
      },
    ],
    faq: [
      {
        question: 'Kako rezerviram termin?',
        answer: 'Termin lahko preverite prek objavljenega telefona ali e-pošte. Ob rezervaciji navedite želeno storitev.',
      },
      {
        question: 'Ali je pred barvanjem potreben posvet?',
        answer: 'Posvet je priporočljiv, zlasti pri večji spremembi barve ali kadar je treba oceniti trenutno stanje las.',
      },
      {
        question: 'Koliko časa traja obisk?',
        answer: 'Trajanje je odvisno od dolžine las, izbrane storitve in zahtevnosti želenega rezultata.',
      },
      {
        question: 'Kje dobim aktualni cenik?',
        answer: 'Za aktualne cene in morebitne kombinacije storitev se obrnite neposredno na salon.',
      },
    ],
  },
  generic: {
    eyebrow: 'Storitve za naročnike',
    headline: 'Jasna predstavitev storitev in preprost stik s podjetjem',
    serviceIntro: 'storitve, prilagojene dogovorjenim potrebam naročnika',
    services: [
      {
        title: 'Uvodni pogovor',
        description: 'Opredelitev potreb, pričakovanj in informacij, potrebnih za pripravo naslednjih korakov.',
      },
      {
        title: 'Priprava rešitve',
        description: 'Predlog obsega storitve na podlagi dogovora in razpoložljivih podatkov.',
      },
      {
        title: 'Izvedba storitve',
        description: 'Izvedba v dogovorjenem obsegu ter sprotna komunikacija o pomembnih ugotovitvah.',
      },
      {
        title: 'Nadaljnja podpora',
        description: 'Možnost nadaljnjega sodelovanja se določi glede na potrebe in dogovor.',
      },
    ],
    benefits: [
      {
        title: 'Preprost stik',
        description: 'Kontaktni podatki in poziv k povpraševanju so obiskovalcu hitro dostopni.',
      },
      {
        title: 'Pregledna ponudba',
        description: 'Storitve so razdeljene v razumljive sklope, brez nepotrebnega zapletanja.',
      },
      {
        title: 'Dogovor po meri',
        description: 'Končni obseg, roki in pogoji se določijo glede na konkretno povpraševanje.',
      },
    ],
    faq: [
      {
        question: 'Kako pošljem povpraševanje?',
        answer: 'Uporabite objavljeni telefon ali e-pošto ter na kratko opišite, kaj potrebujete.',
      },
      {
        question: 'Kako se določi obseg storitve?',
        answer: 'Obseg se določi po uvodnem pogovoru, ko so znani cilj, izhodiščno stanje in posebne zahteve.',
      },
      {
        question: 'Kako se pripravi cena?',
        answer: 'Cena je odvisna od zahtevnosti, potrebnega časa, materiala in dogovorjenega obsega.',
      },
      {
        question: 'Kdaj lahko pričakujem odgovor?',
        answer: 'Čas odgovora je odvisen od razpoložljivosti. Za nujne zadeve je priporočljiv telefonski stik.',
      },
    ],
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

export class MockWebsiteContentProvider implements WebsiteContentProvider {
  async generate(context: ContentGenerationContext): Promise<ContentGenerationResult> {
    const preset = presets[context.company.niche];
    const name = companyName(context);
    const location = locationSuffix(context);

    const content: WebsiteContent = {
      hero: {
        eyebrow: preset.eyebrow,
        headline: preset.headline,
        subheadline: `${name}${location} predstavlja ${preset.serviceIntro}. Za natančen obseg in pogoje pošljite povpraševanje.`,
        primaryCtaLabel: 'Pošljite povpraševanje',
      },
      services: preset.services,
      benefits: preset.benefits,
      about: {
        title: `O podjetju ${name}`,
        paragraphs: [
          `${name} je predstavljeno kot lokalni ponudnik storitev${location}. Ta demo vsebina je pripravljena iz osnovnih podatkov podjetja in pred objavo zahteva potrditev lastnika.`,
          'Spletna predstavitev obiskovalcu omogoča hiter pregled možnih storitev ter neposreden dostop do kontaktnih podatkov. Končni obseg, cene in pogoji se vedno dogovorijo neposredno s podjetjem.',
        ],
      },
      faq: preset.faq,
      cta: {
        headline: 'Opišite, kaj potrebujete',
        text: 'Pošljite kratko povpraševanje z osnovnimi informacijami. Podjetje vam lahko nato potrdi možnosti, obseg in naslednje korake.',
        label: 'Vzpostavite stik',
      },
      seo: {
        title: truncate(
          `${name} | ${preset.eyebrow}${context.company.city ? ` - ${truncate(context.company.city, 40)}` : ''}`,
          70,
        ),
        description: truncate(
          `${name}${location}: pregled storitev, kontaktni podatki in možnost pošiljanja povpraševanja.`,
          170,
        ),
      },
    };

    return {
      provider: 'mock',
      model: 'deterministic-template-v1',
      content,
      usage: { inputTokens: 0, outputTokens: 0 },
    };
  }
}
