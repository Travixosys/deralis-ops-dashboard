// Interface language: French (the source) or English, chosen in the browser.
// No route change: URLs stay the same and the server always renders French.
//   1. `?lang=en|fr` in the address wins and is remembered,
//   2. else the remembered choice (localStorage "deralis-lang"),
//   3. else the browser language: French if it starts with "fr", English otherwise.
// Every interface string lives in the two dictionaries below; `en` must have every key of
// `fr` (enforced by its `Dict` type). Demo data carries its own two languages (lib/seed.ts),
// and the lines the store writes in the log are stored in both (see `bi`).
// Framework-free on purpose (the root layout imports the boot script); the React side
// (provider, useT, useLang) is components/lang-provider.tsx.

import type { Availability, Bi, JobStatus, JobType, Lang, Priority, Text } from "./types";

export type { Lang } from "./types";
export const LANGS: Lang[] = ["fr", "en"];
const STORAGE_KEY = "deralis-lang";

const isLang = (v: unknown): v is Lang => v === "fr" || v === "en";

/** A piece of demo text in the given language. */
export function txt(s: Text | null | undefined, lang: Lang): string {
  if (s == null) return "";
  return typeof s === "string" ? s : s[lang];
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const lower1 = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function dayDiff(date: Date, now: Date) {
  const a = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((a - b) / 86_400_000);
}

/** Words the time formatters need in each language. */
interface TimeWords {
  tomorrow: string;
  yesterday: string;
  today: string;
  to: string;
  justNow: string;
  ago: (n: number, unit: string) => string;
  now: string;
  in: (s: string) => string;
}

function formatters(lang: Lang, locale: string, w: TimeWords) {
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });
  const dayMonth = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });

  const fmtTime = (iso: string) => time.format(new Date(iso));

  /** "14:00", "demain 07:00" / "tomorrow 07:00", "hier 18:00", or "21 oct. 08:00" / "21 Oct 08:00". */
  const slot = (iso: string, now: Date = new Date()) => {
    const d = new Date(iso);
    const diff = dayDiff(d, now);
    const t = time.format(d);
    if (diff === 0) return t;
    if (diff === 1) return `${w.tomorrow} ${t}`;
    if (diff === -1) return `${w.yesterday} ${t}`;
    return `${dayMonth.format(d)} ${t}`;
  };

  /** Same as slot, with "today" spelled out for sentences. */
  const dateTime = (iso: string, now: Date = new Date()) => {
    const d = new Date(iso);
    return dayDiff(d, now) === 0 ? `${w.today} ${time.format(d)}` : slot(iso, now);
  };

  return {
    lang,
    locale,
    /** Demo data in this language: `t.tx(job.notes)`. */
    tx: (s: Text | null | undefined) => txt(s, lang),
    time: fmtTime,
    slot,
    dateTime,
    range: (startIso: string, endIso: string, now: Date = new Date()) => {
      const sameDay = dayDiff(new Date(startIso), new Date(endIso)) === 0;
      return `${slot(startIso, now)} ${w.to} ${sameDay ? time.format(new Date(endIso)) : slot(endIso, now)}`;
    },
    relative: (iso: string, now: Date = new Date()) => {
      const diffMin = Math.round((now.getTime() - new Date(iso).getTime()) / 60_000);
      if (diffMin < 1) return w.justNow;
      if (diffMin < 60) return w.ago(diffMin, "min");
      const h = Math.floor(diffMin / 60);
      if (h < 24) return w.ago(h, "h");
      return dateTime(iso, now);
    },
    shortDate: (iso: string) => dayMonth.format(new Date(iso)),
    /** Day label on the chart's axis: "3 nov" / "3 Nov". */
    chartDay: (dateKey: string) => dayMonth.format(new Date(`${dateKey}T12:00:00`)).replace(".", ""),
    /** Time left until a moment: "dans 1 h 15" / "in 1 h 15", "dans 40 min" / "in 40 min". */
    in: (iso: string, now: Date = new Date()) => {
      const min = Math.round((new Date(iso).getTime() - now.getTime()) / 60_000);
      if (min <= 0) return w.now;
      if (min < 60) return w.in(`${min} min`);
      const h = Math.floor(min / 60);
      const m = min % 60;
      return w.in(m ? `${h} h ${String(m).padStart(2, "0")}` : `${h} h`);
    },
    num: (n: number) => n.toLocaleString(locale),
  };
}

// ─────────────────────────────── French (source) ───────────────────────────────

const fr = {
  ...formatters("fr", "fr-FR", {
    tomorrow: "demain",
    yesterday: "hier",
    today: "aujourd'hui",
    to: "à",
    justNow: "à l'instant",
    ago: (n, unit) => `il y a ${n} ${unit}`,
    now: "maintenant",
    in: (s) => `dans ${s}`,
  }),

  meta: {
    title: "Deralis Ops · Tableau d'exploitation pour la sécurité privée",
    description:
      "Démonstration interactive : missions, agents et incidents d'une société de sécurité privée sur un seul écran. Entreprises et données fictives.",
    pages: {
      "/dashboard": "Tableau de bord",
      "/jobs": "Missions",
      "/team": "Équipe",
    } as Record<string, string>,
  },

  langSwitch: {
    group: "Langue / Language",
    toFr: "Passer en français",
    toEn: "Switch to English",
    fr: "Français",
    en: "English",
  },

  status: { pending: "Planifiée", in_progress: "En cours", completed: "Terminée", incident: "Incident" } as Record<JobStatus, string>,
  type: {
    patrol: "Ronde",
    access: "Contrôle d'accès",
    alarm: "Levée de doute",
    escort: "Escorte",
    post: "Poste fixe",
  } as Record<JobType, string>,
  priority: { low: "Basse", medium: "Normale", high: "Haute", critical: "Critique" } as Record<Priority, string>,
  availability: { on_duty: "En service", on_break: "En pause", off_duty: "Repos" } as Record<Availability, string>,
  unassigned: "À affecter",

  agent: {
    free: "Libre",
    onIncident: "Sur incident",
    onIncidentAt: (site: string) => `Sur incident, ${site}`,
    onJob: "En mission",
    onJobAt: (site: string) => `En mission, ${site}`,
    ends: (time: string) => `fin ${time}`,
    openAria: (name: string, incident: boolean) => `${name}, ${incident ? "incident en cours" : "en mission"} : ouvrir la mission`,
  },

  common: {
    close: "Fermer",
    noAgent: "Sans agent",
    board: "Tableau des agents",
    boardMeta: (free: number, onDuty: number) => `${free} libres · ${onDuty} en service`,
    onSite: (name: string, reported?: string) => `${name} sur place${reported ? `, signalé ${reported}` : ""}`,
    site: "Site ",
  },

  start: {
    noticeShort: "Démo interactive · données fictives",
    notice: "Démonstration interactive · Entreprises et données fictives",
    h1: "Aucun incident ne reste sans agent.",
    lead: "Le tableau d'exploitation des sociétés de sécurité privée : missions du jour, agents disponibles et incidents à traiter sur un seul écran. Vous repérez l'urgence, vous passez le relais à l'agent libre, vous clôturez.",
    explore: "Explorer la démonstration",
    exploreSub: "Parcours guidé, 4 étapes, 3 minutes",
    journey: "Le parcours guidé",
    footer: "Démonstration conçue par Deralis Digital",
    previewAria: "Aperçu de la démonstration",
    waiting: "En attente d'un agent",
    allClear: "Aucun incident ouvert, chaque demande a son agent.",
  },

  nav: {
    dashboard: "Tableau de bord",
    jobs: "Missions",
    team: "Équipe",
    main: "Navigation principale",
    toTreat: (n: number) => `${n} à traiter`,
    credit: "Démonstration · Deralis Digital",
    openMenu: "Ouvrir le menu",
    menu: "Navigation",
  },

  guide: {
    title: "Parcours guidé",
    steps: {
      open: {
        title: "Ouvrez l'incident en cours",
        action: "Une issue de secours a été forcée au centre commercial Méridienne. Ouvrez la mission signalée en rouge.",
        result: "La fiche réunit le site, l'agent sur place, les consignes et la main courante.",
        linkLabel: "Ouvrir l'incident",
      },
      relay: {
        title: "Passez le relais à un agent libre",
        action: "Karim est sur place depuis le début de sa vacation. Dans la fiche, confiez la mission à un agent marqué Libre.",
        result: "Son crochet porte maintenant l'étiquette du site, sur le tableau des agents et la page Équipe.",
        linkLabel: "Reprendre la fiche",
      },
      close: {
        title: "Clôturez l'incident",
        action: "Le site est sécurisé : clôturez l'incident depuis la fiche.",
        result: "Le compteur d'incidents ouverts repasse à zéro.",
        linkLabel: "Reprendre la fiche",
      },
      assign: {
        title: "Affectez une nouvelle demande",
        action: "Une alarme sonne dans un entrepôt client. Recevez la demande, puis affectez-la à un agent libre.",
        result: "La demande quitte « À traiter » et entre dans le planning de l'agent.",
        linkLabel: "Recevoir la demande",
      },
    },
    trigger: "Déclencher un incident",
    openRequest: "Ouvrir la demande",
    done: " (fait)",
    todo: " (à faire)",
    expected: "Résultat attendu : ",
    reset: "Réinitialiser la démo",
    resetConfirm: "Données et parcours remis à zéro ?",
    resetYes: "Réinitialiser",
    cancel: "Annuler",
    receive: "Recevoir une demande",
    simulate: "Simuler un incident",
    about: "À propos de cette démo",
    about1: "Rempart Sécurité, ses clients, ses agents et ses sites sont fictifs. Les horaires sont calculés à partir de l'heure de votre visite.",
    about2: "Les données restent dans ce navigateur. Aucun appel, SMS ou message n'est envoyé aux agents ni aux clients.",
    about3: "Les étapes se valident d'elles-mêmes quand l'action est faite. « Réinitialiser la démo » remet les données et le parcours à zéro.",
    finishedHead: "Parcours terminé.",
    finishedText: "L'incident est clôturé et la nouvelle demande a son agent. Continuez librement ou réinitialisez pour recommencer.",
    hide: "Masquer le parcours",
    show: "Afficher le parcours",
    finishedShort: "Terminé",
    hintRelay: "Dans « Agent affecté », choisissez un agent marqué Libre pour prendre le relais.",
    hintClose: "Le site est sécurisé : clôturez l'incident.",
    hintAssign: "Choisissez un agent Libre dans « Agent affecté ».",
    hintStep: (i: number, n: number) => `Parcours guidé, étape ${i}/${n} :`,
    stepDone: "Étape validée.",
    stepCount: (c: number, n: number) => `${c}/${n} faites.`,
    nextStep: (title: string) => ` Suivante : ${title.toLowerCase()}.`,
    allDone: " Parcours terminé.",
  },

  dash: {
    title: "Tableau de bord",
    loading: "Chargement de la situation…",
    situation: (time: string) => `Situation à ${time}`,
    freeText: (free: number) => (free === 0 ? "aucun agent libre" : free === 1 ? "1 agent libre pour intervenir" : `${free} agents libres pour intervenir`),
    incidentHead: (n: number, client: string, where: string) => (n === 1 ? `1 incident ouvert chez ${client} (${where})` : `${n} incidents ouverts`),
    reportedHoursAgo: (h: number) => `, signalé il y a ${h} h`,
    waitingHead: (n: number) => (n === 1 ? "1 demande client attend" : `${n} demandes clients attendent`) + " un agent.",
    allClear: "Aucun incident ouvert, toutes les demandes ont un agent.",
    nextShift: (time: string) => ` Prochaine prise de poste à ${time}.`,
    kpi: {
      incidents: "Incidents ouverts",
      incidentsHot: "À traiter en priorité",
      incidentsNone: "Aucun signalement",
      waiting: "Demandes à affecter",
      waitingSome: "En attente d'un agent",
      waitingNone: "Toutes affectées",
      running: "Missions en cours",
      runningHint: "Agents sur site",
      free: "Agents libres",
      freeUnit: (onDuty: number) => ` / ${onDuty} en service`,
      freeSome: "Disponibles pour intervenir",
      freeNone: "Personne de libre",
    },
    queue: {
      title: "À traiter",
      none: "rien en attente",
      count: (n: number) => `${n} en attente`,
      empty: "Rien à traiter : aucun incident ouvert et chaque demande a son agent. Les nouveaux signalements du terrain apparaissent ici en premier.",
      requestLine: (slot: string, inText: string, received: string) => `Début ${slot} (${inText}), reçue ${received}`,
      handle: "Traiter l'incident",
      assign: "Affecter un agent",
    },
    live: {
      title: "Missions en cours",
      meta: (n: number) => `${n} sur site`,
      empty: "Aucune mission en cours.",
      incident: "Incident · ",
    },
    upcoming: {
      title: "Prises de poste, 24 prochaines heures",
      all: "Toutes les missions",
      empty: "Aucune prise de poste dans les 24 prochaines heures.",
      more: (n: number) => `+ ${n} autres dans les 24 h`,
    },
    chart: {
      title: "Missions terminées, 14 derniers jours",
      total: (n: number) => `${n} au total · `,
      today: (n: number) => `${n} aujourd'hui`,
      aria: (today: number) => `Missions terminées par jour sur 14 jours, ${today} aujourd'hui`,
      value: (n: number) => `${n} missions`,
      series: "Terminées",
      /** Between the series name and the value in the tooltip (recharts' default). */
      separator: " : ",
      todayLabel: "Aujourd'hui",
      incident: " · 1 incident",
    },
  },

  sheet: {
    schedule: "Horaires",
    priority: "Priorité",
    client: "Client",
    notes: "Consignes",
    decision: "Décision",
    assignee: "Agent affecté",
    choose: "Choisir un agent",
    holds: (name: string) => `${name} porte la mission. Un agent marqué Libre peut prendre le relais.`,
    noAssignee: "Aucun agent : la demande reste dans « À traiter » jusqu'à son affectation.",
    closeIncident: "Clôturer l'incident",
    closeNote: "Incident clôturé : site sécurisé, rapport transmis au client.",
    start: "Démarrer la mission",
    finish: "Terminer la mission",
    report: "Signaler un incident",
    reportNote: "Incident signalé par l'exploitation.",
    completed: "Mission terminée, rapport déposé.",
    log: "Main courante",
  },

  jobs: {
    title: "Missions",
    sub: "Rondes, postes fixes, escortes et levées de doute sur les sites clients. Ouvrez une mission pour l'affecter, la démarrer ou la clôturer.",
    tabs: {
      all: "Toutes",
      incident: "Incidents",
      waiting: "À affecter",
      in_progress: "En cours",
      pending: "Planifiées",
      completed: "Terminées",
    },
    empty: {
      all: "Aucune mission.",
      incident: "Aucun incident ouvert. Un signalement du terrain apparaît ici et en tête du tableau de bord.",
      waiting: "Toutes les demandes ont un agent. Une demande client reçue sans agent apparaît ici.",
      in_progress: "Aucune mission en cours.",
      pending: "Aucune mission planifiée.",
      completed: "Aucune mission terminée.",
    },
    filter: "Filtrer par état",
    placeholder: "Site, client, agent ou référence",
    search: "Rechercher une mission",
    count: (n: number) => `${n} mission${n > 1 ? "s" : ""}`,
    noMatch: (q: string) => `Aucune mission ne correspond à « ${q} ».`,
    columns: { site: "Site et mission", type: "Type", assignee: "Agent", scheduledStart: "Horaires", status: "Statut", priority: "Priorité" },
  },

  team: {
    title: "Équipe",
    loading: "Chargement de l'équipe…",
    sub: (onDuty: number, total: number, free: number) =>
      `${onDuty} agents en service sur ${total}, dont ${free} libre${free > 1 ? "s" : ""} pour intervenir. Choisissez un agent pour voir son planning.`,
    agents: "Agents",
    agentsCount: (n: number) => `${n} agents`,
    planning: (name: string) => `Planning de ${name}`,
    noPlanning: "Aucune mission en cours ou planifiée.",
    recent: "Terminées récemment",
    until: (location: string, time: string) => `${location}, jusqu'à ${time}`,
    next: (slot: string) => `Prochaine mission ${slot}`,
  },

  // Lines the store and the seed write in the log, in this language.
  log: {
    created: (type: string, location: string) => `Mission créée : ${type.toLowerCase()}, ${location}`,
    assigned: (name: string) => `Affectée à ${name}`,
    relay: (from: string, to: string) => `Relais : ${from} → ${to}`,
    report: "Rapport de fin de mission déposé.",
    priorityRaised: "Priorité relevée de Haute à Critique",
    seedIncidentNote: "Zone sécurisée, police prévenue. Analyse des images vidéo en cours. Karim est sur place depuis le début de sa vacation.",
    requestReceived: "Demande reçue du client, à affecter",
    visitor: "Vous (exploitation)",
    system: "Système",
    client: "Client",
  },
};

export type Dict = typeof fr;

// ─────────────────────────────── English ───────────────────────────────

const enPl = (n: number, one: string, many: string) => (n === 1 ? one : many);

const en: Dict = {
  ...formatters("en", "en-GB", {
    tomorrow: "tomorrow",
    yesterday: "yesterday",
    today: "today",
    to: "to",
    justNow: "just now",
    ago: (n, unit) => `${n} ${unit} ago`,
    now: "now",
    in: (s) => `in ${s}`,
  }),

  meta: {
    title: "Deralis Ops · Operations board for private security",
    description: "Interactive demo: a private security company's jobs, officers and incidents on one screen. Fictional businesses and data.",
    pages: {
      "/dashboard": "Dashboard",
      "/jobs": "Jobs",
      "/team": "Team",
    },
  },

  langSwitch: {
    group: "Langue / Language",
    toFr: "Passer en français",
    toEn: "Switch to English",
    fr: "Français",
    en: "English",
  },

  status: { pending: "Scheduled", in_progress: "In progress", completed: "Completed", incident: "Incident" },
  type: {
    patrol: "Patrol",
    access: "Access control",
    alarm: "Alarm response",
    escort: "Escort",
    post: "Static post",
  },
  priority: { low: "Low", medium: "Normal", high: "High", critical: "Critical" },
  availability: { on_duty: "On duty", on_break: "On break", off_duty: "Off duty" },
  unassigned: "Unassigned",

  agent: {
    free: "Available",
    onIncident: "On incident",
    onIncidentAt: (site) => `On incident, ${site}`,
    onJob: "On a job",
    onJobAt: (site) => `On a job, ${site}`,
    ends: (time) => `ends ${time}`,
    openAria: (name, incident) => `${name}, ${incident ? "incident in progress" : "on a job"}: open the job`,
  },

  common: {
    close: "Close",
    noAgent: "No officer",
    board: "Officer board",
    boardMeta: (free, onDuty) => `${free} available · ${onDuty} on duty`,
    onSite: (name, reported) => `${name} on site${reported ? `, reported ${reported}` : ""}`,
    site: "Site ",
  },

  start: {
    noticeShort: "Interactive demo · Fictional data",
    notice: "Interactive demo · Fictional businesses and data",
    h1: "No incident is left without an officer.",
    lead: "The operations board for private security companies: today's jobs, available officers and incidents to handle, all on one screen. You spot the emergency, hand it over to an available officer and close it.",
    explore: "Explore the demo",
    exploreSub: "Guided tour, 4 steps, 3 minutes",
    journey: "The guided tour",
    footer: "Demo built by Deralis Digital",
    previewAria: "Demo preview",
    waiting: "Waiting for an officer",
    allClear: "No open incident, every request has an officer.",
  },

  nav: {
    dashboard: "Dashboard",
    jobs: "Jobs",
    team: "Team",
    main: "Main navigation",
    toTreat: (n) => `${n} to handle`,
    credit: "Demo · Deralis Digital",
    openMenu: "Open the menu",
    menu: "Navigation",
  },

  guide: {
    title: "Guided tour",
    steps: {
      open: {
        title: "Open the current incident",
        action: "An emergency exit has been forced at the Méridienne shopping centre. Open the job marked in red.",
        result: "The sheet brings together the site, the officer on site, the instructions and the activity log.",
        linkLabel: "Open incident",
      },
      relay: {
        title: "Hand over to an available officer",
        action: "Karim has been on site since the start of his shift. In the sheet, give the job to an officer marked Available.",
        result: "That officer's hook now carries the site's tag, on the officer board and on the Team page.",
        linkLabel: "Open the sheet",
      },
      close: {
        title: "Close the incident",
        action: "The site is secure: close the incident from the sheet.",
        result: "The open incidents counter goes back to zero.",
        linkLabel: "Open the sheet",
      },
      assign: {
        title: "Assign a new request",
        action: "An alarm is going off in a client's warehouse. Receive the request, then assign it to an available officer.",
        result: "The request leaves “To handle” and joins the officer's schedule.",
        linkLabel: "Receive request",
      },
    },
    trigger: "Trigger incident",
    openRequest: "Open request",
    done: " (done)",
    todo: " (to do)",
    expected: "Expected result: ",
    reset: "Reset the demo",
    resetConfirm: "Reset the data and the tour?",
    resetYes: "Reset",
    cancel: "Cancel",
    receive: "Receive a request",
    simulate: "Simulate an incident",
    about: "About this demo",
    about1: "Rempart Sécurité, its clients, officers and sites are fictional. Times are worked out from the time of your visit.",
    about2: "Data stays in this browser. No call, text or message is sent to officers or clients.",
    about3: "Steps tick themselves off once the action is done. “Reset the demo” puts the data and the tour back to the start.",
    finishedHead: "Tour complete.",
    finishedText: "The incident is closed and the new request has an officer. Carry on exploring or reset to start again.",
    hide: "Hide the tour",
    show: "Show the tour",
    finishedShort: "Complete",
    hintRelay: "In “Assigned officer”, choose an officer marked Available to take over.",
    hintClose: "The site is secure: close the incident.",
    hintAssign: "Choose an Available officer in “Assigned officer”.",
    hintStep: (i, n) => `Guided tour, step ${i}/${n}:`,
    stepDone: "Step done.",
    stepCount: (c, n) => `${c}/${n} done.`,
    nextStep: (title) => ` Next: ${lower1(title)}.`,
    allDone: " Tour complete.",
  },

  dash: {
    title: "Dashboard",
    loading: "Loading the situation…",
    situation: (time) => `Situation at ${time}`,
    freeText: (free) => (free === 0 ? "no officer available" : free === 1 ? "1 officer available to respond" : `${free} officers available to respond`),
    incidentHead: (n, client, where) => (n === 1 ? `1 open incident at ${client} (${where})` : `${n} open incidents`),
    reportedHoursAgo: (h) => `, reported ${h} h ago`,
    waitingHead: (n) => (n === 1 ? "1 client request is waiting for an officer." : `${n} client requests are waiting for an officer.`),
    allClear: "No open incident, every request has an officer.",
    nextShift: (time) => ` Next shift starts at ${time}.`,
    kpi: {
      incidents: "Open incidents",
      incidentsHot: "Handle these first",
      incidentsNone: "Nothing reported",
      waiting: "Requests to assign",
      waitingSome: "Waiting for an officer",
      waitingNone: "All assigned",
      running: "Jobs in progress",
      runningHint: "Officers on site",
      free: "Available officers",
      freeUnit: (onDuty) => ` / ${onDuty} on duty`,
      freeSome: "Ready to respond",
      freeNone: "Nobody available",
    },
    queue: {
      title: "To handle",
      none: "nothing waiting",
      count: (n) => `${n} waiting`,
      empty: "Nothing to handle: no open incident and every request has an officer. New reports from the field show up here first.",
      requestLine: (slot, inText, received) => `Starts ${slot} (${inText}), received ${received}`,
      handle: "Handle the incident",
      assign: "Assign an officer",
    },
    live: {
      title: "Jobs in progress",
      meta: (n) => `${n} on site`,
      empty: "No job in progress.",
      incident: "Incident · ",
    },
    upcoming: {
      title: "Shift starts, next 24 hours",
      all: "All jobs",
      empty: "No shift starts in the next 24 hours.",
      more: (n) => `+ ${n} more in the next 24 h`,
    },
    chart: {
      title: "Jobs completed, last 14 days",
      total: (n) => `${n} in total · `,
      today: (n) => `${n} today`,
      aria: (today) => `Jobs completed per day over 14 days, ${today} today`,
      value: (n) => `${n} ${enPl(n, "job", "jobs")}`,
      series: "Completed",
      separator: ": ",
      todayLabel: "Today",
      incident: " · 1 incident",
    },
  },

  sheet: {
    schedule: "Schedule",
    priority: "Priority",
    client: "Client",
    notes: "Instructions",
    decision: "Decision",
    assignee: "Assigned officer",
    choose: "Choose an officer",
    holds: (name) => `${name} holds the job. An officer marked Available can take over.`,
    noAssignee: "No officer: the request stays in “To handle” until it is assigned.",
    closeIncident: "Close the incident",
    closeNote: "Incident closed: site secure, report sent to the client.",
    start: "Start the job",
    finish: "Complete the job",
    report: "Report an incident",
    reportNote: "Incident reported by the control room.",
    completed: "Job completed, report filed.",
    log: "Activity log",
  },

  jobs: {
    title: "Jobs",
    sub: "Patrols, static posts, escorts and alarm responses on client sites. Open a job to assign, start or close it.",
    tabs: {
      all: "All",
      incident: "Incidents",
      waiting: "Unassigned",
      in_progress: "In progress",
      pending: "Scheduled",
      completed: "Completed",
    },
    empty: {
      all: "No jobs.",
      incident: "No open incident. A report from the field shows up here and at the top of the dashboard.",
      waiting: "Every request has an officer. A client request received without an officer shows up here.",
      in_progress: "No job in progress.",
      pending: "No scheduled job.",
      completed: "No completed job.",
    },
    filter: "Filter by status",
    placeholder: "Site, client, officer or reference",
    search: "Search jobs",
    count: (n) => `${n} ${enPl(n, "job", "jobs")}`,
    noMatch: (q) => `No job matches “${q}”.`,
    columns: { site: "Site and job", type: "Type", assignee: "Officer", scheduledStart: "Schedule", status: "Status", priority: "Priority" },
  },

  team: {
    title: "Team",
    loading: "Loading the team…",
    sub: (onDuty, total, free) =>
      `${onDuty} of ${total} officers on duty, ${free} of them available to respond. Choose an officer to see their schedule.`,
    agents: "Officers",
    agentsCount: (n) => `${n} ${enPl(n, "officer", "officers")}`,
    planning: (name) => `${name}'s schedule`,
    noPlanning: "No job in progress or scheduled.",
    recent: "Recently completed",
    until: (location, time) => `${location}, until ${time}`,
    next: (slot) => `Next job ${slot}`,
  },

  log: {
    created: (type, location) => `Job created: ${type.toLowerCase()}, ${location}`,
    assigned: (name) => `Assigned to ${name}`,
    relay: (from, to) => `Handover: ${from} → ${to}`,
    report: "End-of-job report filed.",
    priorityRaised: "Priority raised from High to Critical",
    seedIncidentNote: "Area secured, police informed. CCTV footage being reviewed. Karim has been on site since the start of his shift.",
    requestReceived: "Request received from the client, to assign",
    visitor: "You (control room)",
    system: "System",
    client: "Client",
  },
};

export const DICTS: Record<Lang, Dict> = { fr, en };

/** The same words in both languages, for data the seed and the store write (log lines, notes). */
export function bi(f: (t: Dict) => string): Bi {
  return { fr: f(fr), en: f(en) };
}

// ─────────────────────────────── Active language ───────────────────────────────

let current: Lang | null = null;
const listeners = new Set<() => void>();

function detect(): Lang {
  if (typeof window === "undefined") return "fr";
  try {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (isLang(q)) {
      remember(q);
      return q;
    }
  } catch {}
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isLang(stored)) return stored;
  } catch {}
  return (navigator.language ?? "").toLowerCase().startsWith("fr") ? "fr" : "en";
}

function remember(l: Lang) {
  try {
    window.localStorage.setItem(STORAGE_KEY, l);
  } catch {}
}

/** The visitor's language, detected once per page load (browser only; French on the server). */
export const clientLang = (): Lang => (typeof window === "undefined" ? "fr" : (current ??= detect()));

export function subscribeLang(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function setLang(l: Lang) {
  current = l;
  remember(l);
  listeners.forEach((cb) => cb());
}

/**
 * Runs in <head> before the page paints: for an English visitor, marks the page as pending so the
 * French server render is not flashed (see globals.css), with a 1.5 s safety net. Mirrors detect().
 */
export const LANG_BOOT_SCRIPT = `(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search).get("lang"),s=null;try{s=localStorage.getItem("${STORAGE_KEY}")}catch(e){}var l=q==="en"||q==="fr"?q:s==="en"||s==="fr"?s:(navigator.language||"").toLowerCase().indexOf("fr")===0?"fr":"en";if(l==="en"){d.lang="en";d.setAttribute("data-lang-pending","");setTimeout(function(){d.removeAttribute("data-lang-pending")},1500)}}catch(e){}})();`;
