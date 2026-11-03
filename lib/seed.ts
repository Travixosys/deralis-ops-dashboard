import type {
  ActivityEntry,
  Client,
  DailyActivity,
  Job,
  JobStatus,
  JobType,
  Priority,
  TeamMember,
  Text,
} from "./types";
import { bi, txt } from "./i18n";

// Every name, site and figure below is fictional sample data for the demo.

export const CLIENTS: Client[] = [
  { id: "client-001", name: "Foncière Méridienne", short: "MER", industry: { fr: "Immobilier commercial", en: "Commercial property" } },
  { id: "client-002", name: "Laboratoires Solaris", short: "SOL", industry: { fr: "Laboratoire pharmaceutique", en: "Pharmaceutical laboratory" } },
  { id: "client-003", name: "Crestline Logistique", short: "CRE", industry: { fr: "Entrepôts et distribution", en: "Warehousing and distribution" } },
  { id: "client-004", name: "Clinique du Port", short: "CLP", industry: { fr: "Santé", en: "Healthcare" } },
  { id: "client-005", name: "Atlas Gestion Privée", short: "ATL", industry: { fr: "Gestion de patrimoine", en: "Wealth management" } },
];

// Phone numbers sit in the range ARCEP reserves for fiction (06 39 98 xx xx).
export const TEAM: TeamMember[] = [
  { id: "tm-001", name: "Karim Benali", role: { fr: "Agent de rondes confirmé", en: "Senior patrol officer" }, initials: "KB", availability: "on_duty", phone: "06 39 98 01 01" },
  { id: "tm-002", name: "Aïcha Diallo", role: { fr: "Agente de contrôle d'accès", en: "Access control officer" }, initials: "AD", availability: "on_duty", phone: "06 39 98 01 02" },
  { id: "tm-003", name: "Jérôme Okafor", role: { fr: "Chef d'équipe intervention", en: "Response team leader" }, initials: "JO", availability: "on_duty", phone: "06 39 98 01 03" },
  { id: "tm-004", name: "Sofia Martins", role: { fr: "Agente d'escorte et d'accueil", en: "Escort and reception officer" }, initials: "SM", availability: "on_duty", phone: "06 39 98 01 04" },
  { id: "tm-005", name: "Didier Lambert", role: { fr: "Chef de poste", en: "Post supervisor" }, initials: "DL", availability: "on_break", phone: "06 39 98 01 05" },
  { id: "tm-006", name: "Inès Moreau", role: { fr: "Agente de rondes", en: "Patrol officer" }, initials: "IM", availability: "on_duty", phone: "06 39 98 01 06" },
  { id: "tm-007", name: "Thomas Brunet", role: { fr: "Opérateur PC sécurité", en: "Security control room operator" }, initials: "TB", availability: "off_duty", phone: "06 39 98 01 07" },
  { id: "tm-008", name: "Élise Vasseur", role: { fr: "Superviseure terrain", en: "Field supervisor" }, initials: "EV", availability: "on_duty", phone: "06 39 98 01 08" },
];

export const SUPERVISOR = "Élise Vasseur";

/** The incident the guided journey starts from. */
export const SEED_INCIDENT_ID = "job-024";

type JobSeed = {
  id: string;
  client: string;
  type: JobType;
  assignee: string;
  status: JobStatus;
  location: Text;
  /** Hours from now. Seeding relative to the visit keeps statuses coherent at any time of day. */
  start: number;
  end: number;
  priority: Priority;
  notes: Text;
  /** Hours from now when the mission was created. */
  created: number;
};

const JOB_SEEDS: JobSeed[] = [
  // Planifiées
  { id: "job-001", client: "client-001", type: "patrol", assignee: "tm-001", status: "pending", location: { fr: "Tour Méridienne, hall et parking niveau -2", en: "Méridienne Tower, lobby and car park level -2" }, start: 3, end: 7, priority: "medium", notes: { fr: "Ronde du soir : hall, parkings -1 et -2, accès toiture.", en: "Evening patrol: lobby, car parks -1 and -2, roof access." }, created: -30 },
  { id: "job-002", client: "client-002", type: "access", assignee: "tm-002", status: "pending", location: { fr: "Campus Solaris, bâtiment C, aile laboratoires", en: "Campus Solaris, building C, laboratory wing" }, start: 17, end: 25, priority: "high", notes: { fr: "Vérification des lecteurs biométriques de la nouvelle aile. Tests de badges avec le service informatique.", en: "Check of the biometric readers in the new wing. Badge tests with the IT department." }, created: -28 },
  { id: "job-003", client: "client-003", type: "post", assignee: "tm-005", status: "pending", location: { fr: "Entrepôt Crestline 7, portail principal", en: "Crestline Warehouse 7, main gate" }, start: 16, end: 28, priority: "medium", notes: { fr: "Poste de 12 h au portail. Contrôle des bons de livraison avec le planning de quai.", en: "12-hour post at the gate. Delivery notes checked against the loading bay schedule." }, created: -26 },
  { id: "job-004", client: "client-004", type: "escort", assignee: "tm-004", status: "pending", location: { fr: "Clinique du Port, aile est, couloir pharmacie", en: "Clinique du Port, east wing, pharmacy corridor" }, start: 5, end: 6.5, priority: "high", notes: { fr: "Escorte d'une livraison de médicaments du quai à la réserve sécurisée. Double signature exigée.", en: "Escort of a medicine delivery from the loading bay to the secure store. Two signatures required." }, created: -9 },
  { id: "job-005", client: "client-005", type: "patrol", assignee: "tm-006", status: "pending", location: { fr: "Siège Atlas, étage direction (12e)", en: "Atlas head office, executive floor (12th)" }, start: 28, end: 32, priority: "low", notes: { fr: "Ronde après fermeture. Contrôle des scellés de la salle serveurs et des fenêtres.", en: "After-hours patrol. Check of the server room seals and the windows." }, created: -7 },
  { id: "job-006", client: "client-001", type: "alarm", assignee: "tm-003", status: "pending", location: { fr: "Centre commercial Méridienne, cellule 14", en: "Méridienne shopping centre, unit 14" }, start: 7, end: 11, priority: "medium", notes: { fr: "Astreinte levée de doute sur le centre commercial pour la nuit.", en: "On call for alarm response at the shopping centre overnight." }, created: -5 },
  { id: "job-008", client: "client-003", type: "patrol", assignee: "tm-006", status: "pending", location: { fr: "Entrepôt Crestline 7, quais et clôture", en: "Crestline Warehouse 7, loading bays and fence" }, start: 4, end: 12, priority: "high", notes: { fr: "Ronde périmétrique de nuit, angles morts vidéo compris. Signaler toute clôture endommagée.", en: "Night perimeter patrol, CCTV blind spots included. Report any damaged fencing." }, created: -20 },
  { id: "job-014", client: "client-002", type: "access", assignee: "tm-007", status: "pending", location: { fr: "Campus Solaris, bâtiment A, salle serveurs", en: "Campus Solaris, building A, server room" }, start: 20, end: 28, priority: "critical", notes: { fr: "Contrôle d'accès renforcé pendant la migration des serveurs. Chaque entrée et sortie consignée.", en: "Tighter access control during the server migration. Every entry and exit logged." }, created: -22 },

  // En cours
  { id: "job-007", client: "client-002", type: "post", assignee: "tm-005", status: "in_progress", location: { fr: "Campus Solaris, accueil principal", en: "Campus Solaris, main reception" }, start: -6, end: 4, priority: "medium", notes: { fr: "Poste d'accueil : badges visiteurs et registre des véhicules.", en: "Reception post: visitor badges and vehicle register." }, created: -50 },
  { id: "job-009", client: "client-004", type: "access", assignee: "tm-002", status: "in_progress", location: { fr: "Clinique du Port, aile nord, entrée du personnel", en: "Clinique du Port, north wing, staff entrance" }, start: -5, end: 5, priority: "medium", notes: { fr: "Vérification des badges du personnel. Vigilance sur les entrées en talonnage.", en: "Staff badge checks. Watch out for tailgating." }, created: -30 },
  { id: "job-011", client: "client-003", type: "post", assignee: "tm-008", status: "in_progress", location: { fr: "Crestline, centre de distribution, PC vidéo", en: "Crestline, distribution centre, CCTV control room" }, start: -4, end: 4, priority: "high", notes: { fr: "Surveillance des caméras et coordination des rondes. Toute anomalie consignée immédiatement.", en: "Camera monitoring and patrol coordination. Any anomaly logged at once." }, created: -48 },
  { id: "job-013", client: "client-004", type: "alarm", assignee: "tm-003", status: "in_progress", location: { fr: "Clinique du Port, aile sud, urgences", en: "Clinique du Port, south wing, emergency department" }, start: -3, end: 5, priority: "high", notes: { fr: "Couverture levée de doute du service des urgences. Intervention prioritaire.", en: "Alarm response cover for the emergency department. Priority call-out." }, created: -27 },

  // Incident ouvert
  { id: SEED_INCIDENT_ID, client: "client-001", type: "patrol", assignee: "tm-001", status: "incident", location: { fr: "Centre commercial Méridienne, issue de secours arrière", en: "Méridienne shopping centre, rear emergency exit" }, start: -7, end: 1, priority: "critical", notes: { fr: "Issue de secours arrière trouvée forcée en début de ronde. Zone sécurisée, images vidéo en cours d'analyse, police prévenue.", en: "Rear emergency exit found forced at the start of the patrol. Area secured, CCTV footage being reviewed, police informed." }, created: -32 },

  // Terminées
  { id: "job-010", client: "client-001", type: "escort", assignee: "tm-004", status: "completed", location: { fr: "Tour Méridienne, étages 8 à 12", en: "Méridienne Tower, floors 8 to 12" }, start: -8, end: -5, priority: "medium", notes: { fr: "Accompagnement d'une visite client VIP. Terminé sans incident.", en: "Escort for a VIP client visit. Completed without incident." }, created: -33 },
  { id: "job-012", client: "client-005", type: "patrol", assignee: "tm-006", status: "completed", location: { fr: "Siège Atlas, tous étages", en: "Atlas head office, all floors" }, start: -9, end: -2, priority: "medium", notes: { fr: "Ronde de jour terminée. Salles de réunion et accueil visiteurs contrôlés.", en: "Day patrol completed. Meeting rooms and visitor reception checked." }, created: -32 },
  { id: "job-015", client: "client-001", type: "patrol", assignee: "tm-001", status: "completed", location: { fr: "Centre commercial Méridienne, périmètre complet", en: "Méridienne shopping centre, full perimeter" }, start: -32, end: -24, priority: "medium", notes: { fr: "Ronde du matin terminée. Aucun incident, tous les accès fermés.", en: "Morning patrol completed. No incident, all access points locked." }, created: -80 },
  { id: "job-016", client: "client-002", type: "escort", assignee: "tm-004", status: "completed", location: { fr: "Campus Solaris, bâtiment B, direction", en: "Campus Solaris, building B, management offices" }, start: -28, end: -26, priority: "high", notes: { fr: "Escorte d'un administrateur du parking à la direction. Sans incident.", en: "Escort of a board member from the car park to the management offices. No incident." }, created: -76 },
  { id: "job-017", client: "client-003", type: "alarm", assignee: "tm-003", status: "completed", location: { fr: "Entrepôt Crestline 3, zone B", en: "Crestline Warehouse 3, zone B" }, start: -37, end: -35.5, priority: "high", notes: { fr: "Fausse alarme due à un capteur défectueux en zone B. Capteur réarmé, maintenance prévenue.", en: "False alarm caused by a faulty sensor in zone B. Sensor reset, maintenance informed." }, created: -37 },
  { id: "job-018", client: "client-004", type: "post", assignee: "tm-005", status: "completed", location: { fr: "Clinique du Port, entrée principale", en: "Clinique du Port, main entrance" }, start: -33, end: -21, priority: "medium", notes: { fr: "Poste de 12 h terminé. 247 visiteurs enregistrés, 3 refus d'accès (pièce d'identité absente).", en: "12-hour post completed. 247 visitors signed in, 3 refused entry (no ID)." }, created: -84 },
  { id: "job-019", client: "client-005", type: "access", assignee: "tm-002", status: "completed", location: { fr: "Siège Atlas, salle informatique", en: "Atlas head office, IT room" }, start: -55, end: -46, priority: "high", notes: { fr: "Audit des accès de la salle informatique. 2 badges expirés désactivés.", en: "Access audit of the IT room. 2 expired badges deactivated." }, created: -100 },
  { id: "job-020", client: "client-001", type: "post", assignee: "tm-008", status: "completed", location: { fr: "Tour Méridienne, parking niveau -1", en: "Méridienne Tower, car park level -1" }, start: -45, end: -33, priority: "low", notes: { fr: "Surveillance de nuit du parking. Aucun incident, comptage des véhicules rapproché en fin de poste.", en: "Night watch of the car park. No incident, vehicle count reconciled at the end of the shift." }, created: -96 },
  { id: "job-021", client: "client-003", type: "patrol", assignee: "tm-006", status: "completed", location: { fr: "Crestline, centre de distribution, site complet", en: "Crestline, distribution centre, whole site" }, start: -43, end: -35, priority: "medium", notes: { fr: "Ronde de nuit terminée. Éclairage défaillant en zone D, ticket de maintenance ouvert.", en: "Night patrol completed. Faulty lighting in zone D, maintenance ticket raised." }, created: -98 },
  { id: "job-022", client: "client-002", type: "alarm", assignee: "tm-003", status: "completed", location: { fr: "Campus Solaris, bâtiment A, laboratoire", en: "Campus Solaris, building A, laboratory" }, start: -40, end: -38.5, priority: "critical", notes: { fr: "Alarme intrusion au laboratoire. Agent sur place en 4 min. Cause : chercheur sorti sans badger. Levée de doute négative.", en: "Intruder alarm in the laboratory. Officer on site in 4 min. Cause: a researcher left without badging out. Alarm checked, nothing found." }, created: -40 },
  { id: "job-023", client: "client-004", type: "escort", assignee: "tm-004", status: "completed", location: { fr: "Clinique du Port, aile ouest, maternité", en: "Clinique du Port, west wing, maternity" }, start: -27, end: -25.5, priority: "low", notes: { fr: "Accompagnement d'un transfert de patiente vers la sortie. Sans incident.", en: "Escort of a patient transfer to the exit. No incident." }, created: -50 },
];

/** Rounds to the quarter hour so seeded times read like a real planning. */
function at(now: number, hours: number): string {
  const quarter = 15 * 60 * 1000;
  return new Date(Math.round((now + hours * 3_600_000) / quarter) * quarter).toISOString();
}

export function memberName(id: string): string {
  return TEAM.find((m) => m.id === id)?.name ?? "";
}

export function clientById(id: string): Client {
  return CLIENTS.find((c) => c.id === id) ?? CLIENTS[0];
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export interface SeedState {
  seededAt: string;
  jobs: Job[];
  team: TeamMember[];
  activity: ActivityEntry[];
  daily: DailyActivity[];
}

export function createSeed(nowMs: number = Date.now()): SeedState {
  const jobs: Job[] = JOB_SEEDS.map((s) => ({
    id: s.id,
    reference: `SEC-2026-${1000 + Number(s.id.slice(4))}`,
    clientId: s.client,
    type: s.type,
    assigneeId: s.assignee,
    status: s.status,
    location: s.location,
    scheduledStart: at(nowMs, s.start),
    scheduledEnd: at(nowMs, s.end),
    priority: s.priority,
    notes: s.notes,
    createdAt: at(nowMs, s.created),
  }));

  const activity: ActivityEntry[] = [];
  let n = 1;
  const push = (e: Omit<ActivityEntry, "id">) => activity.push({ ...e, id: `seed-${n++}` });

  for (const s of JOB_SEEDS) {
    const job = jobs.find((j) => j.id === s.id)!;
    const who = memberName(s.assignee);
    push({ jobId: s.id, timestamp: at(nowMs, s.created), type: "created", description: bi((t) => t.log.created(t.type[s.type], txt(s.location, t.lang))), actor: bi((t) => t.log.system) });
    push({ jobId: s.id, timestamp: at(nowMs, s.created + 0.5), type: "assignee_changed", description: bi((t) => t.log.assigned(who)), actor: SUPERVISOR });
    if (s.status === "in_progress" || s.status === "completed" || s.status === "incident") {
      push({ jobId: s.id, timestamp: job.scheduledStart, type: "status_change", description: bi((t) => `${t.status.pending} → ${t.status.in_progress}`), actor: who, from: "pending", to: "in_progress" });
    }
    if (s.status === "completed") {
      push({ jobId: s.id, timestamp: job.scheduledEnd, type: "status_change", description: bi((t) => `${t.status.in_progress} → ${t.status.completed}`), actor: who, from: "in_progress", to: "completed" });
      push({ jobId: s.id, timestamp: at(nowMs, s.end + 0.25), type: "note_added", description: bi((t) => t.log.report), actor: who });
    }
    if (s.status === "incident") {
      push({ jobId: s.id, timestamp: at(nowMs, -6.25), type: "status_change", description: bi((t) => `${t.status.in_progress} → ${t.status.incident}`), actor: who, from: "in_progress", to: "incident" });
      push({ jobId: s.id, timestamp: at(nowMs, -6), type: "priority_changed", description: bi((t) => t.log.priorityRaised), actor: SUPERVISOR });
      push({ jobId: s.id, timestamp: at(nowMs, -5.5), type: "note_added", description: bi((t) => t.log.seedIncidentNote), actor: who });
    }
  }

  const daily: DailyActivity[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(nowMs);
    d.setDate(d.getDate() - i);
    daily.push({
      date: d.toISOString().slice(0, 10),
      completed: 5 + Math.floor(seededRandom(i) * 8),
      incidents: seededRandom(i + 200) > 0.75 ? 1 : 0,
    });
  }

  return {
    seededAt: new Date(nowMs).toISOString(),
    jobs,
    team: TEAM.map((m) => ({ ...m })),
    activity,
    daily,
  };
}

/** Client requests that arrive when the visitor presses "Recevoir une demande client". */
export const REQUEST_TEMPLATES: {
  client: string;
  type: JobType;
  location: Text;
  inHours: number;
  duration: number;
  priority: Priority;
  notes: Text;
}[] = [
  { client: "client-003", type: "alarm", location: { fr: "Entrepôt Crestline 5, porte est", en: "Crestline Warehouse 5, east door" }, inHours: 0.75, duration: 2, priority: "high", notes: { fr: "Demande du client : alarme intrusion déclenchée à la porte est, levée de doute demandée dès que possible.", en: "Client request: intruder alarm triggered at the east door, alarm response needed as soon as possible." } },
  { client: "client-005", type: "escort", location: { fr: "Siège Atlas, parking visiteurs", en: "Atlas head office, visitor car park" }, inHours: 2, duration: 1.5, priority: "medium", notes: { fr: "Demande du client : accompagnement d'un transport de documents confidentiels jusqu'au coffre.", en: "Client request: escort for confidential documents being taken to the safe." } },
  { client: "client-002", type: "post", location: { fr: "Campus Solaris, bâtiment D, accueil", en: "Campus Solaris, building D, reception" }, inHours: 18, duration: 8, priority: "medium", notes: { fr: "Demande du client : renfort à l'accueil pour un audit réglementaire d'une journée.", en: "Client request: extra cover at reception for a one-day regulatory audit." } },
];

/** What an agent reports when the visitor simulates an incident, by mission type. */
export const INCIDENT_NOTES: Record<JobType, Text> = {
  patrol: { fr: "Clôture endommagée découverte pendant la ronde. Zone balisée, photos transmises au client.", en: "Damaged fence found during the patrol. Area cordoned off, photos sent to the client." },
  access: { fr: "Tentative d'entrée sans badge valide, personne retenue à l'accueil en attendant le responsable du site.", en: "Attempted entry without a valid badge, person held at reception until the site manager arrives." },
  alarm: { fr: "Nouvelle alarme sur la même zone pendant l'intervention. Doute non levé, renfort demandé.", en: "New alarm in the same zone during the call-out. Cause not confirmed, back-up requested." },
  escort: { fr: "Itinéraire bloqué par un véhicule non autorisé. Escorte immobilisée, client informé.", en: "Route blocked by an unauthorised vehicle. Escort halted, client informed." },
  post: { fr: "Colis abandonné signalé près du poste. Périmètre de sécurité installé, en attente de consignes.", en: "Unattended package reported near the post. Safety cordon in place, awaiting instructions." },
};
