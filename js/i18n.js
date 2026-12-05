const translations = {
  en: {
    skip_to_content: "Skip to main content",
    nav_about: "About",
    nav_journey: "Journey",
    nav_contact: "Contact",
    btn_cv_short: "CV",
    hero_badge: "Full Stack Developer • MSc CS Engineering",
    hero_subtitle:
      "Software Engineer specializing in enterprise .NET solutions, IoT integrations, and data structures & algorithms. Always up to date with state-of-the-art AI and emerging technologies.",
    btn_download_cv: "Download CV",
    btn_email: "Email",
    scroll_cue: "Scroll to explore",
    about_eyebrow: "01 / PROFILE",
    about_title: "Driven by passion, curiosity, and rhythm.",
    about_p1:
      "I am a Full Stack Developer at Piesse Quadro and a Master's student in Computer Science Engineering at the University of Verona. I build scalable enterprise solutions, .NET applications, and IoT integrations via Bluetooth Low Energy.",
    about_p2:
      "Outside of software and AI, I bring the same discipline and teamwork from 15 years of football — including several seasons as team captain — and my background composing music on piano and drums.",
    tag_music: "Music & Drums",
    journey_eyebrow: "02 / EXPERIENCE & EDUCATION",
    journey_title: "Path & Milestones",
    badge_work: "Experience",
    date_piesse: "Aug 2023 — Present",
    piesse_1: "Cloud-based Microsoft Business Central development and custom extensions",
    piesse_2: ".NET Framework application engineering and proprietary software customization",
    piesse_3: "Windows APIs for BLE (Bluetooth Low Energy) communication in IoT environments",
    piesse_4: "International client analysis and collaboration with Microsoft 365 & Azure DevOps",
    badge_intern: "Internship",
    date_fin: "Jun 2022 — Aug 2022",
    fin_title: "IT & Systems Intern",
    fin_desc:
      "Contributed to management system administration, IT infrastructure, networking, and video surveillance systems.",
    badge_edu: "Education",
    date_msc: "Sept 2026 — Present",
    msc_title: "MSc in Computer Science Engineering",
    univr: "University of Verona",
    msc_desc:
      "Advancing software architecture, distributed systems, and artificial intelligence.",
    bsc_title: "BSc in Computer Science",
    hs_desc:
      "Preceded by Technical Institute Diploma in Computer Science & Telecommunications at I.I.S Silva Ricci, Legnago (2018–2023).",
    badge_certs: "Certifications",
    certs_title: "Credentials & Languages",
    langs_item: "Languages: Italian (Native), English (B2)",
    contact_eyebrow: "03 / GET IN TOUCH",
    contact_title: "Let's build something remarkable.",
    contact_subtitle:
      "Open to new engineering challenges, collaborations, and conversations around software & AI.",
    footer_loc: "Villa Bartolomea (VR), Italy",
  },
  it: {
    skip_to_content: "Vai al contenuto principale",
    nav_about: "Profilo",
    nav_journey: "Percorso",
    nav_contact: "Contatti",
    btn_cv_short: "CV",
    hero_badge: "Full Stack Developer • Laurea Magistrale Ing. Informatica",
    hero_subtitle:
      "Software Engineer specializzato in soluzioni .NET aziendali, integrazioni IoT, studio e manipolazione di strutture dati e algoritmi. Sempre al passo con lo stato dell'arte dell'intelligenza artificiale e delle nuove tecnologie.",
    btn_download_cv: "Scarica CV",
    btn_email: "Email",
    scroll_cue: "Scorri per esplorare",
    about_eyebrow: "01 / PROFILO",
    about_title: "Guidato da passione, curiosità e ritmo",
    about_p1:
      "Sono Full Stack Developer presso Piesse Quadro e studente magistrale in Ingegneria Informatica all'Università di Verona. Sviluppo soluzioni enterprise scalabili, applicazioni .NET e integrazioni IoT tramite Bluetooth Low Energy.",
    about_p2:
      "Oltre al software e all'AI, porto con me la disciplina e il lavoro di squadra maturati in 15 anni di calcio — di cui diverse stagioni da capitano — e la mia esperienza nella composizione musicale tra pianoforte e batteria.",
    tag_music: "Musica & Batteria",
    journey_eyebrow: "02 / ESPERIENZA & FORMAZIONE",
    journey_title: "Percorso & Tappe",
    badge_work: "Esperienza",
    date_piesse: "Ago 2023 — Presente",
    piesse_1: "Sviluppo su Microsoft Business Central in cloud e personalizzazioni su misura",
    piesse_2: "Ingegnerizzazione di applicazioni .NET Framework e software proprietari",
    piesse_3: "API Windows per comunicazione BLE (Bluetooth Low Energy) in ambito IoT",
    piesse_4: "Analisi con clienti internazionali e collaborazione tramite Microsoft 365 & Azure DevOps",
    badge_intern: "Stage",
    date_fin: "Giu 2022 — Ago 2022",
    fin_title: "Stagista Sistemi IT",
    fin_desc:
      "Supporto all'amministrazione del sistema gestionale, infrastruttura IT, networking e impianti di videosorveglianza.",
    badge_edu: "Formazione",
    date_msc: "Set 2026 — Presente",
    msc_title: "Laurea Magistrale in Ingegneria Informatica",
    univr: "Università di Verona",
    msc_desc:
      "Approfondimento su architetture software, sistemi distribuiti e intelligenza artificiale.",
    bsc_title: "Laurea Triennale in Informatica",
    hs_desc:
      "Preceduta dal Diploma Tecnico in Informatica e Telecomunicazioni presso I.I.S. Silva Ricci, Legnago (2018–2023).",
    badge_certs: "Certificazioni",
    certs_title: "Certificazioni & Lingue",
    langs_item: "Lingue: Italiano (Madrelingua), Inglese (B2)",
    contact_eyebrow: "03 / CONTATTI",
    contact_title: "Costruiamo qualcosa di straordinario.",
    contact_subtitle:
      "Aperto a nuove sfide ingegneristiche, collaborazioni e confronti su software e intelligenza artificiale.",
    footer_loc: "Villa Bartolomea (VR), Italia",
  },
};

export function initI18n() {
  const buttons = document.querySelectorAll(".lang-btn");
  const saved = localStorage.getItem("df_lang");
  const browserLang = navigator.language?.toLowerCase().startsWith("it") ? "it" : "en";
  let currentLang = saved || browserLang;

  function applyLanguage(lang) {
    const dict = translations[lang] || translations.en;
    currentLang = lang;
    document.documentElement.lang = lang;
    localStorage.setItem("df_lang", lang);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    buttons.forEach((btn) => {
      const isActive = btn.dataset.lang === lang;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyLanguage(btn.dataset.lang);
    });
  });

  applyLanguage(currentLang);
}
