# Portfolio – HTL Leonding · Informatik

Persönliche Portfolio- und Info-Website von Arda Dönmez.
Stack: **React 19 · TypeScript · Tailwind CSS v4 · Motion (Framer Motion) · Lucide Icons · Vite**

## Starten

```bash
npm install
npm run dev            # Entwicklungsserver auf http://localhost:5173
npm run build          # Production-Build nach dist/ (zum Hosten)
npm run build:single   # alles in EINER Datei: dist-single/index.html
```

## Inhalte anpassen (wichtigster Schritt)

**Alle Texte und persönlichen Daten stehen in `src/content/profile.ts`.**
Werte in `[eckigen Klammern]` sind Platzhalter und werden auf der Seite violett
gestrichelt markiert, bis du sie ersetzt. Sobald ein Wert keine Klammern mehr hat,
wird er normal dargestellt und Links (GitHub, LinkedIn, E-Mail) werden aktiv.

| Was | Wo |
|---|---|
| Name, Kürzel, Foto | `profile` (Foto als Datei in `public/`, z. B. `photo: '/portrait.jpg'`) |
| E-Mail, LinkedIn, GitHub, Telefon | `contact` (Telefon `''` = ausgeblendet) |
| Skills | `skills` – bewusst ohne Level/Prozentbalken |
| Projekte | `projects` – Screenshots nach `public/projects/` und `image` setzen |
| Ausbildung | `education` (Zeitraum, Schwerpunkte) |
| Jahrgang | `about.facts` |

Zusätzlich in **`index.html`**: `<title>`, Meta-Description, Open-Graph-Tags,
Domain (`canonical`, `og:url`) und die strukturierten Daten (JSON-LD) anpassen.
Ein Vorschaubild für Social Media (1200×630) als `public/og-image.png` ablegen.

## Struktur

```
src/
  content/profile.ts     ← alle Inhalte
  components/
    Header.tsx           Sticky-Navigation, aktiver Abschnitt, Mobile-Menü
    Hero.tsx             Headline, Status, Profilkarte mit animiertem Code
    NetworkCanvas.tsx    dezentes animiertes Netzwerk (pausiert außerhalb des Viewports)
    About.tsx · Skills.tsx · Projects.tsx · Thesis.tsx (Abschnitt „Zusammenarbeit“)
    WhyMe.tsx · Education.tsx · Contact.tsx · Footer.tsx
    ui.tsx               Reveal-Animation, Section, Button, Platzhalter-Text, Marken-Icons
  index.css              Design-Tokens (Farben, Fonts) + Utility-Klassen
  fonts.css              Inter & JetBrains Mono (selbst gehostet, nur lateinischer Zeichensatz)
```

## Kontaktformular

Das Formular hat kein Backend: Es öffnet das E-Mail-Programm mit einer vorausgefüllten
Nachricht. Für echten Versand einen Dienst wie Formspree oder Web3Forms anbinden –
dazu in `Contact.tsx` die Funktion `onSubmit` durch einen `fetch`-Aufruf ersetzen.

## Barrierefreiheit & Performance

- „Zum Inhalt springen“-Link, sichtbare Fokus-Ringe, semantische Überschriften/Landmarks
- Respektiert „Bewegung reduzieren“ (Animationen werden abgeschaltet)
- Schriften selbst gehostet (DSGVO-freundlich, keine Google-Fonts-Anfrage)
- Canvas-Animation läuft nur, wenn sichtbar

## Vor dem Veröffentlichen

- [ ] Alle `[Platzhalter]` in `profile.ts` und `index.html` ersetzen
- [ ] Profilfoto und Projekt-Screenshots ergänzen
- [ ] **Impressum** anlegen (in Österreich für Websites Pflicht, Offenlegung nach § 25 MedienG) und im Footer verlinken
- [ ] Hosting: z. B. Vercel, Netlify oder GitHub Pages (`npm run build`, Ordner `dist/` hochladen)
