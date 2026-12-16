/* What the dashboard can change on the site: the original content, the fields offered for editing,
   and how saved changes are laid over the original. Shared by the server and the browser. */
import { defaultContact, fillContact, type SiteContact } from "./contact";
import { pageConversionContent, type FaqItem } from "./pageConversion";
import { allServices, clientReferences, imageSet, type ServiceItem } from "./site";

export type PageContent = { title: string; highlight: string; intro: string; image: string; faqs: FaqItem[] };
export type SitePhoto = { image: string; tag: string; title: string };
export type CaseStudy = { title: string; badge: string; image: string; context: string; mission: string; organisation: string; footnote: string };
export type Testimonial = { quote: string; role: string; place: string };
export type ClientReference = { name: string; detail: string; logo: string };

const homeFaqs: FaqItem[] = [
  { q: "Zone d’intervention", a: "Basé à {ville}, LVMR Group intervient principalement à Paris et en Île-de-France. Les autres demandes sont étudiées selon leur nature." },
  { q: "Comment est préparé le devis ?", a: "Nous analysons le besoin et organisons une visite du site lorsqu’elle est nécessaire pour définir précisément le périmètre." },
  { q: "Premium ou Environnement", a: "Premium couvre la propreté professionnelle haut de gamme. Environnement prend en charge les opérations techniques, sensibles ou complexes." },
  { q: "Une demande urgente ?", a: "Contactez directement notre équipe. Nous évaluons la priorité et nos possibilités d’intervention dans les meilleurs délais." },
  { q: "Quels documents sont remis ?", a: "Selon la prestation, un compte rendu, un rapport photographique, une fiche ou un certificat d’intervention peut être prévu." },
];

const page = (title: string, highlight: string, intro: string, image: string, faqs: readonly FaqItem[]): PageContent => ({ title, highlight, intro, image, faqs: [...faqs] });

const defaultPages = {
  accueil: page("L’excellence,", "en toutes circonstances.", "Deux expertises complémentaires pour entretenir vos espaces et répondre aux interventions techniques les plus exigeantes.", imageSet.hero, homeFaqs),
  groupe: page("L'excellence en", "toutes circonstances.", "Deux pôles complémentaires pour répondre à vos besoins de propreté professionnelle et d'interventions techniques spécialisées en Île-de-France.", imageSet.groupHero, pageConversionContent.groupe.faqs),
  premium: page("La propreté au rang", "du luxe.", "Des prestations soignées, discrètes et adaptées aux bureaux, copropriétés, résidences et environnements professionnels exigeants.", imageSet.premiumHero, pageConversionContent.premium.faqs),
  environnement: page("Des situations complexes,", "une réponse maîtrisée.", "Interventions techniques, remises en état, environnements sensibles, nettoyage industriel, dégraissage professionnel et solutions 3D en Île-de-France.", imageSet.environnementHero, pageConversionContent.environnement.faqs),
  expertises: page("La précision,", "en pratique.", "Deux pôles, un même niveau d’attention. Parcourez les services LVMR et trouvez le point d’entrée qui correspond à votre situation.", imageSet.expertisesHero, pageConversionContent.expertises.faqs),
  realisations: {
    ...page("Le réel comme", "meilleure preuve.", "Découvrez des photographies terrain authentiques qui documentent le contexte, l’intervention et le résultat obtenu.", imageSet.realisationsBackground, pageConversionContent.realisations.faqs),
    photos: [
      { image: imageSet.environmentBefore, tag: "Avant intervention", title: "État initial du logement" },
      { image: imageSet.environmentDuringRequested, tag: "Pendant", title: "Remise en état en cours" },
      { image: imageSet.environmentDetail, tag: "Contrôle", title: "Nettoyage des zones sensibles" },
      { image: imageSet.environmentAfter, tag: "Après intervention", title: "Espace restitué" },
      { image: imageSet.groupChecklist, tag: "Traçabilité", title: "Intervention documentée" },
    ] as SitePhoto[],
    cases: [
      {
        title: "Remise en état approfondie d’un logement.",
        badge: "Étude de cas · Publication autorisée",
        image: imageSet.realisationsCaseStudy,
        context: "Logement encombré nécessitant une remise en état approfondie et une progression zone par zone.",
        mission: "Désencombrement, nettoyage des surfaces accessibles et remise en propreté des pièces définies au devis.",
        organisation: "Équipe dédiée, protocole adapté, contrôle final et restitution des lieux.",
        footnote: "Conformément à nos engagements, le nom, les photos et les circonstances exactes du client ne sont publiés qu’avec son accord écrit.",
      },
      {
        title: "Remise en état approfondie d’un laboratoire professionnel.",
        badge: "Étude de cas · Exemple éditorial",
        image: imageSet.groupReporting,
        context: "Intervention programmée après traitement préalable, dans un environnement nécessitant un nettoyage approfondi.",
        mission: "Nettoyage du laboratoire, des équipements accessibles, des zones de préparation et des surfaces définies au devis.",
        organisation: "Planification par zones stériles, contrôles intermédiaires et restitution conforme au protocole convenu.",
        footnote: "Le nom, les photos et les circonstances exactes d’un client ne sont publiés qu’avec son accord écrit.",
      },
    ] as CaseStudy[],
  },
  devis: page("Parlons de votre", "besoin.", "Quelques informations nous aideront à comprendre votre environnement et à préparer un échange utile.", imageSet.premiumOffice, pageConversionContent.devis.faqs),
  contact: page("Parlons de votre", "besoin.", "Vous souhaitez obtenir un devis, organiser une visite technique ou échanger sur une intervention ? Notre équipe vous orientera vers LVMR Premium ou LVMR Environnement.", imageSet.contactHero, pageConversionContent.contact.faqs),
};

const defaultTestimonials: Testimonial[] = [
  { quote: "Les parties communes sont tenues et les résidents ne s’aperçoivent de rien. C’est exactement ce que nous attendons.", role: "Syndic de copropriété", place: "Yvelines" },
  { quote: "Intervention rapide, méthode claire et compte rendu précis à la fin. On sait ce qui a été fait, et comment.", role: "Responsable de site tertiaire", place: "Paris" },
  { quote: "Après le sinistre, l’équipe a remis le local en état sans ajouter de stress à une situation déjà compliquée.", role: "Gérant de commerce", place: "Essonne" },
];

export type PageKey = keyof typeof defaultPages;
export type SectionValue = Record<string, unknown>;
/** Saved changes only, by section key: a field that was never changed is absent. */
export type SiteOverrides = Record<string, SectionValue>;

export type SiteContent = {
  contact: SiteContact;
  pages: typeof defaultPages;
  services: ServiceItem[];
  testimonials: Testimonial[];
  clients: ClientReference[];
};

export function buildSiteContent(overrides: SiteOverrides): SiteContent {
  const contact: SiteContact = { ...defaultContact, ...overrides.coordonnees };
  const read = <T extends object>(key: string, original: T): T => fillContact({ ...original, ...overrides[key] }, contact);
  return {
    contact,
    pages: Object.fromEntries(Object.entries(defaultPages).map(([key, original]) => [key, read(`page-${key}`, original)])) as SiteContent["pages"],
    services: allServices.map((service) => read(`service-${service.slug}`, service)),
    testimonials: read("avis", { items: defaultTestimonials }).items,
    clients: read("clients", { items: [...clientReferences] as ClientReference[] }).items,
  };
}

type FieldBase = { name: string; label: string; hint?: string };
export type Field =
  | (FieldBase & { kind: "text" | "area"; max: number; format?: "phone" | "email" })
  | (FieldBase & { kind: "image" })
  | (FieldBase & { kind: "lines"; max: number })
  | (FieldBase & { kind: "list"; item: string; min: number; max: number; fields: Field[] });

export type Section = { key: string; title: string; path: string; fields: Field[] };

/* Numbers are displayed as 01, 02… on the site, hence at most 9 questions. */
const faqField: Field = {
  name: "faqs", label: "Questions fréquentes", kind: "list", item: "Question", min: 1, max: 9,
  fields: [
    { name: "q", label: "Question", kind: "text", max: 120 },
    { name: "a", label: "Réponse", kind: "area", max: 500 },
  ],
};

const bannerFields: Field[] = [
  { name: "title", label: "Titre", kind: "text", max: 80 },
  { name: "highlight", label: "Fin du titre", hint: "Affichée dans un style différent.", kind: "text", max: 80 },
  { name: "intro", label: "Texte sous le titre", kind: "area", max: 320 },
  { name: "image", label: "Photo du haut de page", kind: "image" },
];

const realisationsFields: Field[] = [
  {
    name: "photos", label: "Photos de terrain", kind: "list", item: "Photo", min: 5, max: 5,
    fields: [
      { name: "image", label: "Photo", kind: "image" },
      { name: "tag", label: "Étiquette", kind: "text", max: 40 },
      { name: "title", label: "Légende", kind: "text", max: 80 },
    ],
  },
  {
    name: "cases", label: "Études de cas", kind: "list", item: "Étude de cas", min: 1, max: 9,
    fields: [
      { name: "title", label: "Titre", kind: "text", max: 120 },
      { name: "badge", label: "Étiquette", kind: "text", max: 80 },
      { name: "image", label: "Photo", kind: "image" },
      { name: "context", label: "Contexte", kind: "area", max: 400 },
      { name: "mission", label: "Mission", kind: "area", max: 400 },
      { name: "organisation", label: "Organisation", kind: "area", max: 400 },
      { name: "footnote", label: "Note en bas", kind: "area", max: 300 },
    ],
  },
];

const pageTitles: Record<PageKey, string> = {
  accueil: "Accueil",
  groupe: "Le Groupe",
  premium: "LVMR Premium",
  environnement: "LVMR Environnement",
  expertises: "Expertises",
  realisations: "Nos réalisations",
  devis: "Demander un devis",
  contact: "Contact",
};

const serviceFields: Field[] = [
  { name: "title", label: "Nom du service", kind: "text", max: 90 },
  { name: "shortTitle", label: "Nom court", hint: "Utilisé dans les listes et le formulaire de devis.", kind: "text", max: 40 },
  { name: "description", label: "Description courte", hint: "Reprise dans les listes et par Google.", kind: "area", max: 300 },
  { name: "intro", label: "Texte sous le titre de la page", kind: "area", max: 500 },
  { name: "image", label: "Photo", kind: "image" },
  { name: "points", label: "Ce que nous préparons", hint: "Une ligne par élément.", kind: "lines", max: 9 },
  { name: "idealFor", label: "Pour quels lieux ?", hint: "Une ligne par lieu.", kind: "lines", max: 9 },
];

export const sectionGroups: { title: string; sections: Section[] }[] = [
  {
    title: "Général",
    sections: [
      {
        key: "coordonnees", title: "Coordonnées et mentions légales", path: "/contact",
        fields: [
          { name: "phone", label: "Téléphone", hint: "Change partout sur le site.", kind: "text", max: 20, format: "phone" },
          { name: "emailPremium", label: "E-mail LVMR Premium", kind: "text", max: 100, format: "email" },
          { name: "emailEnvironnement", label: "E-mail LVMR Environnement", kind: "text", max: 100, format: "email" },
          { name: "street", label: "Rue", kind: "text", max: 120 },
          { name: "postalCode", label: "Code postal", kind: "text", max: 10 },
          { name: "city", label: "Ville", kind: "text", max: 60 },
          { name: "hoursWeek", label: "Horaires en semaine", kind: "text", max: 60 },
          { name: "hoursSaturday", label: "Horaires du samedi", kind: "text", max: 60 },
          { name: "legalIdentity", label: "Mentions légales : forme juridique, capital, SIREN", kind: "area", max: 400 },
          { name: "legalPublisher", label: "Mentions légales : responsable de publication", kind: "area", max: 300 },
          { name: "legalHost", label: "Mentions légales : hébergeur", hint: "Nom, adresse et site web de l’hébergeur.", kind: "area", max: 400 },
        ],
      },
      {
        key: "avis", title: "Avis clients", path: "/",
        fields: [{
          name: "items", label: "Avis", hint: "Sans aucun avis, le bloc disparaît du site.", kind: "list", item: "Avis", min: 0, max: 6,
          fields: [
            { name: "quote", label: "Avis", kind: "area", max: 300 },
            { name: "role", label: "Qui parle", hint: "Ex. Syndic de copropriété", kind: "text", max: 60 },
            { name: "place", label: "Lieu", kind: "text", max: 40 },
          ],
        }],
      },
      {
        key: "clients", title: "Logos des clients", path: "/",
        fields: [{
          name: "items", label: "Clients", hint: "Sans aucun client, le bloc disparaît du site.", kind: "list", item: "Client", min: 0, max: 24,
          fields: [
            { name: "name", label: "Nom", kind: "text", max: 60 },
            { name: "detail", label: "Activité et lieu", kind: "text", max: 80 },
            { name: "logo", label: "Logo", kind: "image" },
          ],
        }],
      },
    ],
  },
  {
    title: "Pages",
    sections: (Object.keys(defaultPages) as PageKey[]).map((key) => ({
      key: `page-${key}`,
      title: pageTitles[key],
      path: key === "accueil" ? "/" : `/${key}`,
      fields: [...bannerFields, ...(key === "realisations" ? realisationsFields : []), faqField],
    })),
  },
  {
    title: "Services",
    sections: allServices.map((service) => ({
      key: `service-${service.slug}`,
      title: service.shortTitle,
      path: `/${service.group}/${service.slug}`,
      fields: serviceFields,
    })),
  },
];

export const findSection = (key: string): Section | undefined =>
  sectionGroups.flatMap((group) => group.sections).find((section) => section.key === key);

/** The fields of one section as the dashboard form shows them. */
export function sectionValue(section: Section, content: SiteContent): SectionValue {
  const [kind, ...rest] = section.key.split("-");
  const id = rest.join("-");
  const source: object | undefined =
    kind === "page" ? content.pages[id as PageKey]
      : kind === "service" ? content.services.find((service) => service.slug === id)
        : section.key === "coordonnees" ? content.contact
          : { items: section.key === "avis" ? content.testimonials : content.clients };
  const values = (source ?? {}) as SectionValue;
  return Object.fromEntries(section.fields.map((field) => [field.name, values[field.name]]));
}
