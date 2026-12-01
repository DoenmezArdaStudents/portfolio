/**
 * ─────────────────────────────────────────────────────────────
 *  ZENTRALE INHALTSDATEI
 *  Alle persönlichen Angaben stehen hier. Werte in [eckigen
 *  Klammern] sind Platzhalter: Sie werden auf der Website
 *  violett und gestrichelt unterstrichen angezeigt, bis du sie
 *  durch echte Inhalte ersetzt.
 * ─────────────────────────────────────────────────────────────
 */

import excuseListImg from '../assets/projects/simple-excuse-list.webp'
import laTequilaImg from '../assets/projects/la-tequila.webp'

export const isPlaceholder = (value?: string) => !value || /^\[.*\]$/.test(value.trim())

export const profile = {
  name: 'Arda Dönmez',
  /** Kürzel für das Profilbild-Platzhalter-Avatar */
  initials: 'AD',
  /** Profilfoto (optional). Leer ('') = Monogramm mit Initialen. */
  photo: '',
  school: 'HTL Leonding',
  schoolFull: 'Höhere Technische Bundeslehranstalt Leonding',
  department: 'Informatik',
  /** Wohnort (wird im Hero unter dem Namen angezeigt) */
  location: 'Linz, Oberösterreich',
  status: 'Offen für neue Projekte',
}

export const contact = {
  email: 'a.dnmz247@gmail.com',
  linkedin: 'https://www.linkedin.com/in/arda-d%C3%B6nmez-781292313/',
  github: 'https://github.com/DoenmezArdaStudents',
  phone: '', // optional – leer = wird nicht angezeigt
}

export const hero = {
  headlineA: 'Ich entwickle digitale Lösungen.',
  headlineB: 'Von der Idee bis zur fertigen Anwendung.',
  sub: 'Ich bin Informatikschüler an der HTL Leonding mit Begeisterung für Softwareentwicklung, innovative Technologien und die Umsetzung praxisnaher Projekte. Hier finden Sie, woran ich arbeite, was ich kann und wie Sie mich erreichen.',
}

export const about = {
  title: 'Mehr als nur Code.',
  paragraphs: [
    'Ich besuche die HTL Leonding in der Fachrichtung Informatik. Was mich daran am meisten reizt, ist der Moment, in dem aus einer Idee etwas wird, das tatsächlich funktioniert und von anderen genutzt werden kann.',
    'In der Schule lerne ich die Grundlagen: saubere Programmierung, Datenbanken, Softwarearchitektur und das Arbeiten im Team. Neben dem Unterricht probiere ich gerne neue Technologien aus und setze eigene kleine Ideen um, einfach weil ich verstehen will, wie Dinge funktionieren.',
    'Am meisten lerne ich an echten Aufgabenstellungen: mit echten Anforderungen, echtem Feedback und dem Anspruch, am Ende etwas abzuliefern, das einen Nutzen hat.',
  ],
  facts: [
    { label: 'Schule', value: 'HTL Leonding' },
    { label: 'Fachrichtung', value: 'Informatik' },
    { label: 'Jahrgang', value: '4. Jahrgang' },
    { label: 'Schwerpunkt', value: 'Softwareentwicklung' },
    { label: 'Wohnort', value: 'Linz' },
    { label: 'Status', value: 'Offen für Projekte' },
  ],
}

/**
 * Skills: als Logo-Kacheln dargestellt.
 * `logo` verweist auf eine Datei in src/assets/logos (siehe src/components/logos.ts).
 * Ohne passendes Logo wird ein neutrales Icon angezeigt.
 * Bewusst ohne Level/Prozentbalken.
 */
export type Skill = { name: string; logo?: string }

export const skillGroups: { title: string; items: Skill[] }[] = [
  {
    title: 'Programmiersprachen',
    items: [
      { name: 'C#', logo: 'csharp' },
      { name: 'Java', logo: 'java' },
      { name: 'Python', logo: 'python' },
      { name: 'TypeScript', logo: 'typescript' },
      { name: 'JavaScript', logo: 'javascript' },
      { name: 'HTML', logo: 'html5' },
      { name: 'CSS', logo: 'css3' },
      { name: 'SQL' },
      { name: 'Bash / Shell', logo: 'bash' },
    ],
  },
  {
    title: 'Frameworks & Systeme',
    items: [
      { name: 'Vue.js', logo: 'vuejs' },
      { name: 'PostgreSQL', logo: 'postgresql' },
      { name: 'Oracle SQL', logo: 'oracle' },
      { name: 'SQLite', logo: 'sqlite' },
      { name: 'Git', logo: 'git' },
      { name: 'Docker', logo: 'docker' },
      { name: 'Linux', logo: 'linux' },
    ],
  },
  {
    title: 'Entwicklungsumgebungen',
    items: [
      { name: 'Visual Studio Code', logo: 'vscode' },
      { name: 'JetBrains Rider', logo: 'rider' },
      { name: 'IntelliJ IDEA', logo: 'intellij' },
      { name: 'WebStorm', logo: 'webstorm' },
    ],
  },
]

/** Konzepte & Arbeitsweisen ohne Logo – als Text-Chips */
export const practices: string[] = ['Objektorientierte Programmierung', 'Scrum', 'Versionsverwaltung mit Git']

export type Project = {
  name: string
  description: string
  tech: string[]
  role: string
  challenge: string
  /** Screenshot (2:1) in src/assets/projects ablegen und oben importieren. Leer = Platzhalter-Grafik */
  image?: string
  demo?: string
  github?: string
}

/** Projekte: weitere Einträge einfach unten anhängen. */
export const projects: Project[] = [
  {
    name: 'Simple Excuse List',
    description:
      'Digitale Entschuldigungsliste für die Schule. Sie vereinfacht den Ablauf für Lehrkräfte und Eltern und bietet eine Übersicht über die Statistik jedes Schülers.',
    tech: ['Vue.js', 'TypeScript', 'HTML', 'CSS', 'SQLite'],
    role: 'Scrum Master in einem Dreierteam',
    challenge:
      'Die größte Hürde war der Zugang zu einer Schnittstelle (API) von WebUntis. Unsere Lösung: Die Daten der Schüler werden in unserer Anwendung gespeichert und von dort an WebUntis übermittelt.',
    image: excuseListImg,
    github: 'https://github.com/2526-wmc-3bhif-classroom-org/sommerprojekt-wmc-simpleexcuselist',
    demo: '',
  },
  {
    name: 'La Tequila Restaurant',
    description: 'Statische Website für ein Restaurant, als Freizeitprojekt umgesetzt.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    role: 'Alleinentwicklung',
    challenge: '',
    image: laTequilaImg,
    github: '',
    demo: 'https://doenmezardastudents.github.io/latequila/',
  },
]

export const thesis = {
  title: 'Aus einer Idee wird eine Lösung. Gemeinsam.',
  text: [
    'Ich bin offen für spannende Projekte, Kooperationen und neue Herausforderungen, bei denen ich mein Wissen praxisnah einsetzen und weiterentwickeln kann.',
    'Mein Ziel ist es, durchdachte Lösungen zu entwickeln, die einen echten Mehrwert bieten und sich an den Anforderungen der Praxis orientieren.',
  ],
  points: [
    { title: 'Individuelle Projektideen', text: 'Ihre Aufgabenstellung oder eine gemeinsam entwickelte Idee, abgestimmt auf Ihren Bedarf.' },
    { title: 'Praxisorientierte Softwareentwicklung', text: 'Entwickelt für den echten Einsatz, nicht für die Schublade.' },
    { title: 'Innovative Lösungsansätze', text: 'Offen für neue Technologien und unkonventionelle Wege, wenn sie sinnvoll sind.' },
    { title: 'Direkte Zusammenarbeit', text: 'Kurze Wege, regelmäßige Abstimmung und ein fester Ansprechpartner.' },
    { title: 'Strukturierte Planung & Umsetzung', text: 'Klare Meilensteine, nachvollziehbarer Fortschritt und saubere Dokumentation.' },
    { title: 'Verantwortung & Lernbereitschaft', text: 'Ich übernehme Verantwortung für das Ergebnis und arbeite mich gezielt in Neues ein.' },
  ],
  /** Möglicher Ablauf – neutral formuliert, bei Bedarf an die Vorgaben der Schule anpassen */
  steps: [
    { title: 'Kennenlernen', text: 'Ein unverbindliches Gespräch über Ihre Ideen und Anforderungen.' },
    { title: 'Idee schärfen', text: 'Gemeinsam Ziel, Umfang und Rahmen des Projekts festlegen.' },
    { title: 'Planen', text: 'Meilensteine, Technologien und Abstimmungsrhythmus definieren.' },
    { title: 'Umsetzen', text: 'Iterative Entwicklung mit regelmäßigem Feedback.' },
    { title: 'Übergeben', text: 'Fertige Lösung, Dokumentation und Präsentation.' },
  ],
}

export const whyMe = [
  { title: 'Technisches Interesse', text: 'Informatik ist für mich mehr als ein Schulfach. Ich will verstehen, wie moderne Technologien funktionieren und wie man sie sinnvoll einsetzt.' },
  { title: 'Lernbereitschaft', text: 'Neue Frameworks, unbekannte Problemstellungen, fremder Code: Ich arbeite mich gezielt ein, statt auf fertige Antworten zu warten.' },
  { title: 'Lösungsorientiertes Denken', text: 'Ich zerlege Herausforderungen in überschaubare Schritte, analysiere sie strukturiert und setze sie dann konsequent um.' },
  { title: 'Engagement', text: 'Ich bringe eigene Ideen ein, frage nach, wenn etwas unklar ist, und treibe ein Projekt aktiv voran.' },
]

export type EducationEntry = {
  school: string
  program: string
  location: string
  period: string
  /** Kurzer Beschreibungstext (optional) */
  description?: string
  /** Fortschritt, z. B. aktueller Jahrgang von insgesamt 5 (optional) */
  progress?: { current: number; total: number; label: string }
  focus: string[]
  note?: string
}

export const education: EducationEntry[] = [
  {
    school: 'HTL Leonding',
    program: 'Ausbildung: Informatik',
    location: 'Leonding, Oberösterreich',
    period: 'Seit 2021',
    description: 'Schwerpunkt auf Software Engineering, Web-Technologien und Datenbanken.',
    // Gleicher Wert wie „Jahrgang“ in about.facts – bei Jahrgangswechsel beides anpassen
    progress: { current: 4, total: 5, label: '4. Jahrgang' },
    focus: ['Softwareentwicklung', 'Webentwicklung', 'Moderne Technologien'],
  },
  {
    school: 'Mittelschule Pasching',
    program: 'Mittelschule',
    location: 'Pasching, Oberösterreich',
    period: '2017 – 2021',
    focus: [],
  },
]

/** Berufserfahrung: neueste Stelle zuerst. */
export const experience = [
  {
    company: 'Interspar',
    role: 'Kassierer',
    location: 'PlusCity, Pasching',
    period: 'April 2025 – heute',
    learned: ['Freundlicher Kundenkontakt', 'Genauer Umgang mit Geld', 'Ruhe bei Stoßzeiten', 'Kassaverantwortung'],
  },
  {
    company: 'BILLA PLUS',
    role: 'Regalbetreuer',
    location: 'Lentia City, Linz',
    period: 'November 2024 – April 2025',
    learned: ['Ordnung & Warenpräsentation', 'Haltbarkeitskontrolle', 'Arbeiten unter Zeitdruck', 'Zuverlässigkeit & Teamarbeit'],
  },
]

export const nav = [
  { id: 'about', label: 'Über mich' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projekte' },
  { id: 'collaboration', label: 'Zusammenarbeit' },
  { id: 'werdegang', label: 'Werdegang' },
  { id: 'contact', label: 'Kontakt' },
]
