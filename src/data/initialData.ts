import {
  CharacterProfile,
  CompanionGuideStep,
  FlashcardItem,
  MainTab,
  NotificationItem,
  OsAppItem,
  OsFileItem,
  OsFunctionToggle,
  PflegiasBook,
  PlannerEntry,
  StudyDocument,
  StudyTask,
  SubjectFolder,
  WatchSticker,
  WatchStickerId,
  WhatsAppChatItem,
} from '../types/skoolz';
import { NeonAmber, NeonCyan, NeonEmerald, NeonMagenta, NeonViolet } from '../themes/skoolzThemes';

export function coverImageForKey(key: string): string {
  switch (key) {
    case 'anatomy':
      return '/assets/skoolz/images/img_pflegias_anatomy.jpg';
    case 'pharma':
      return '/assets/skoolz/images/img_pflegias_pharma.jpg';
    case 'hygiene':
      return '/assets/skoolz/images/img_pflegias_hygiene.jpg';
    default:
      return '/assets/skoolz/images/img_pflegias_anatomy.jpg';
  }
}

export const CompanionCatalog: CharacterProfile[] = [
  {
    id: 'shankzz',
    name: 'Shankzz',
    crewAlias: 'Freigaben & Interne KI',
    assignedArea: 'Freigaben (OS) + Smartwatch + Allgemeine KI',
    role: 'System-Chef, Smartwatch & Interne KI',
    tagline: 'Allgemeine App-KI, Haupt-OS Umbau, Auto-Rechte & Smartwatch-Co-Pilot',
    bio: 'Shankzz übernimmt den kompletten OS-Umbau und aktiviert alle benötigten Tablet-Rechte automatisch. Als allgemeine interne KI steuert er Lernantworten, Systemfunktionen und begleitet die Smartwatch mit 3D-Animationen.',
    accentColor: NeonCyan,
    traits: ['Interne KI', 'OS-Umbau', 'Auto-Rechte', 'Watch 3D'],
    imageSrc: '/assets/skoolz/images/char_shankzz.png',
    voiceProfile: {
      voiceName: 'Street Bass',
      geminiVoiceName: 'Fenrir',
      speakingStyleHint:
        'Tiefe, lässige, charismatische und souveräne Mentor-Stimme; entspannter Sprechfluss, warme Betonung.',
      pitch: 0.9,
      speechRate: 0.97,
      introLine:
        'Yo, ich bin Shankzz! Ich bin die interne KI von $koolZZ HS, aktiviere dein Betriebssystem und steuere deine Smartwatch mit!',
      exitLine:
        'Oben links öffnest du das Kontrollzentrum – ich habe alle Systemrechte und dein OS automatisch scharf geschaltet.',
      roamLines: [
        'Betriebssystem-Umbau aktiv – ich hole automatisch alle Tablet-Rechte für Kamera, Sync und Mitteilungen.',
        'Als interne KI helfe ich dir sowohl im KI-Tutor als auch direkt auf der Smartwatch!',
        'Tippe irgendwo hin, dann schwebe ich direkt dorthin!',
      ],
    },
  },
  {
    id: 'cone',
    name: 'Bone Cone',
    crewAlias: 'Joint · Launcher',
    assignedArea: 'Launcher (Startseite)',
    role: 'Tablet-Hauptsystem & Bento-Guide',
    tagline: 'Tablet-Crew mit denselben 3D-Animationen der Haupt-App',
    bio: 'Joint (Bone Cone) ist dein fester Begleiter für die Tablet-Ansicht, läuft in 3D über den Launcher und bereitet dich auf kommende Watch-Verknüpfungen vor.',
    accentColor: NeonAmber,
    traits: ['Tablet-Crew', '3D-Walk', 'Bento-Guide'],
    imageSrc: '/assets/skoolz/images/char_cone.png',
    voiceProfile: {
      voiceName: 'Graffiti Grit',
      geminiVoiceName: 'Puck',
      speakingStyleHint:
        'Lockere, freundliche, entspannte Kumpel-Stimme mit natürlichem Lächeln und klarer deutscher Aussprache.',
      pitch: 0.98,
      speechRate: 1.0,
      introLine:
        'Joint (Bone Cone) fürs Tablet am Start! Ich nutze dieselben 3D-Animationen auf deiner Hauptoberfläche.',
      exitLine:
        'Im Tablet-Launcher und im Kontrollzentrum hast du alle Kacheln, Ordner und Rechte sofort parat.',
      roamLines: [
        'Tablet-Layout sitzt – ich patrouilliere über dein $koolZZ HS Bento-Grid!',
        'Weitere Anweisungen für die Watch-Verbindung folgen direkt in Kürze.',
      ],
    },
  },
  {
    id: 'blub',
    name: 'Blub',
    crewAlias: 'Bong · Gmail',
    assignedArea: 'Gmail & Kurs-Postfach',
    role: 'Gmail- & WhatsApp-Bridge',
    tagline: 'Synchronisiert Gmail-Mails & WhatsApp-Kurse mit Schulmodus-Filter',
    bio: 'Bong (Blub) übernimmt die komplette Gmail- und WhatsApp-Verknüpfung zwischen Tablet, Skoolz Handy und Mitteilungszentrale.',
    accentColor: NeonEmerald,
    traits: ['Gmail-Sync', 'WhatsApp-Bridge', '3D-Walk'],
    imageSrc: '/assets/skoolz/images/char_blub.png',
    voiceProfile: {
      voiceName: 'Liquid Wave',
      geminiVoiceName: 'Zephyr',
      speakingStyleHint:
        'Sanfte, ruhige, warme und angenehm fließende Stimme mit freundlicher, verständlicher Betonung.',
      pitch: 1.08,
      speechRate: 0.96,
      introLine:
        'Hey! Ich bin Bong (Blub) und übernehme deine komplette Gmail- und WhatsApp-Verknüpfung im Schul-OS.',
      exitLine:
        'Hier laufen Kurs-Mails über Gmail und deine freigegebenen WhatsApp-Lerngruppen sauber zusammen.',
      roamLines: [
        'Gmail-Eingang und WhatsApp-Lerngruppen werden live für deinen Schulmodus gefiltert.',
        'Keine Ablenkung durch Privat-Chats während der Unterrichtszeit!',
      ],
    },
  },
  {
    id: 'spark',
    name: 'Spark',
    crewAlias: 'Spark · Design',
    assignedArea: 'Design-Studio (Bunter Rauch & Themes)',
    role: 'Energy Trigger & Design-Studio',
    tagline: 'High-Voltage Akzente, Smoke-Aura & schnelle Gerätekopplung',
    bio: 'Flitzt blitzschnell über den ganzen Bildschirm, steuert Neon-Smoke Effekte und weist auf Geräte-Kopplungen hin.',
    accentColor: NeonMagenta,
    traits: ['High-Voltage', '3D-Walk', 'Design-Aura'],
    imageSrc: '/assets/skoolz/images/char_spark.png',
    voiceProfile: {
      voiceName: 'High-Voltage',
      geminiVoiceName: 'Puck',
      speakingStyleHint:
        'Lebendige, spritzige, begeisterte und energiegeladene Stimme mit schwungvollem Tempo.',
      pitch: 1.14,
      speechRate: 1.06,
      introLine: 'Zack! Spark ist da – volle Energie für deine $koolZZ HS Themes und Geräte!',
      exitLine: 'Hier oben links wartet dein Kontrollzentrum mit allem Wichtigen!',
      roamLines: [
        'Tempo hoch! Wohin soll ich als Nächstes schweben?',
        'Volle Spannung auf der zweiten Ebene!',
      ],
    },
  },
  {
    id: 'mouse',
    name: 'Klick Mouse',
    crewAlias: 'Ratte · Uhr',
    assignedArea: 'Uhr / Smartwatch (Links wischen)',
    role: 'Smartwatch-Taktiker & Spicker-Coach',
    tagline: 'Ratte steuert die Smartwatch mit denselben 3D-Animationen der Haupt-App',
    bio: 'Ratte (Klick Mouse) sitzt direkt als interaktiver 3D-Companion auf deiner Galaxy Watch und wartet auf weitere Anweisungen für das Handy.',
    accentColor: NeonViolet,
    traits: ['Smartwatch 3D', 'Spicker-Aim', 'Crisp Voice'],
    imageSrc: '/assets/skoolz/images/char_mouse.png',
    voiceProfile: {
      voiceName: 'Crisp Soprano',
      geminiVoiceName: 'Kore',
      speakingStyleHint:
        'Helle, wache, präzise und sympathische Coach-Stimme mit sauberer Artikulation.',
      pitch: 1.16,
      speechRate: 1.04,
      introLine:
        'Ratte (Klick Mouse) auf der Smartwatch bereit! Ich schwebe auch auf der Uhr mit denselben 3D-Animationen.',
      exitLine:
        'Timer, Spickzettel und Lernkarten auf deiner Watch habe ich pixelgenau im Griff.',
      roamLines: [
        'Smartwatch-Buttons und Stealth-Spicker geprüft und markiert!',
        'Bereit für weitere Anweisungen im Handy-Companion!',
      ],
    },
  },
  {
    id: 'edge',
    name: 'Edge',
    crewAlias: 'Klinge · Lernworkspace',
    assignedArea: 'Lernworkspace',
    role: 'Lernworkspace-Kommandant',
    tagline: 'Klinge übernimmt CE-Ordner, Pflegias, Planer & KI-Lernstudio',
    bio: 'Klinge (Edge) leitet den kompletten Lernworkspace – von CE-Ringordnern und Pflegias über den Wochenplan bis hin zum PowerPoint-Export und Pflege-Rechner.',
    accentColor: NeonCyan,
    traits: ['Lernworkspace', '3D-Walk', 'Deep Baritone'],
    imageSrc: '/assets/skoolz/images/char_edge.png',
    voiceProfile: {
      voiceName: 'Vault Baritone',
      geminiVoiceName: 'Charon',
      speakingStyleHint:
        'Ruhige, tiefe, verlässliche und strukturierte Bariton-Stimme mit klarem Rhythmus.',
      pitch: 0.88,
      speechRate: 0.95,
      introLine:
        'Klinge (Edge) hier. Ich übernehme deinen gesamten Lernworkspace mit Ordnern, Pflegias und Lernstudio.',
      exitLine:
        'Im Lernworkspace verwaltest du CE-Mitschriften, Scanner-Scans, Karteikarten und PowerPoint-Folien.',
      roamLines: [
        'Alles im Lernworkspace unter Kontrolle auf beiden Ebenen.',
        'Bereit für deinen nächsten CE-Ordner oder Pflegias-Splitscreen.',
      ],
    },
  },
];

export function characterById(id: string): CharacterProfile {
  return CompanionCatalog.find((c) => c.id === id) ?? CompanionCatalog[0];
}

export function defaultCharacterForTab(tabName: string): string {
  switch (tabName) {
    case MainTab.LAUNCHER:
      return 'cone'; // Joint ausschließlich für Launcher
    case MainTab.WORKSPACE:
      return 'edge'; // Klinge ausschließlich für Lernworkspace
    case MainTab.GMAIL:
      return 'blub'; // Bong ausschließlich für Gmail & WhatsApp Verknüpfung
    case MainTab.PHONE:
      return 'mouse'; // Handy-Companion (wartet auf weitere Anweisungen)
    case MainTab.WATCH:
      return 'mouse'; // Ratte (& Shankzz) ausschließlich für Uhr / Smartwatch
    case MainTab.PERMISSIONS:
      return 'shankzz'; // Shankzz ausschließlich für Freigaben & OS-Umbau
    case MainTab.DESIGN:
      return 'spark'; // Spark ausschließlich für Design
    default:
      return 'cone';
  }
}

export function tabForCharacterId(characterId: string): MainTab {
  switch (characterId) {
    case 'cone':
      return MainTab.LAUNCHER;
    case 'edge':
      return MainTab.WORKSPACE;
    case 'blub':
      return MainTab.GMAIL;
    case 'mouse':
      return MainTab.WATCH;
    case 'spark':
      return MainTab.DESIGN;
    case 'shankzz':
      return MainTab.PERMISSIONS;
    default:
      return MainTab.LAUNCHER;
  }
}

export const defaultAppTourSteps: CompanionGuideStep[] = [
  {
    stepId: 'tour_control_center',
    characterId: 'shankzz',
    targetAnchorId: 'control_center',
    startNormalized: { x: 0.16, y: 0.78 },
    customSpeechText:
      'Hier oben links öffnet Shankzz dein Kontrollzentrum – inklusive OS-Umbau, automatischen Tablet-Rechten und System-KI.',
  },
  {
    stepId: 'tour_school_mode',
    characterId: 'cone',
    targetAnchorId: 'school_mode',
    startNormalized: { x: 0.76, y: 0.74 },
    customSpeechText:
      'Joint für das Tablet: Über diesen Chip schaltest du den PIN-geschützten Schulmodus direkt ein oder aus.',
  },
  {
    stepId: 'tour_devices',
    characterId: 'blub',
    targetAnchorId: 'devices',
    startNormalized: { x: 0.2, y: 0.76 },
    customSpeechText:
      'Bong steuert deine Handy-Verbindung mit Gmail-Postfach, WhatsApp-Lerngruppen und dem Companion-Sync.',
  },
  {
    stepId: 'tour_direct_access',
    characterId: 'mouse',
    targetAnchorId: 'direct_access',
    startNormalized: { x: 0.78, y: 0.72 },
    customSpeechText:
      'Ratte bringt dich von hier blitzschnell in den Smartwatch-Bereich, den Scanner oder zu den Spickzetteln.',
  },
  {
    stepId: 'tour_dock_workspace',
    characterId: 'edge',
    targetAnchorId: 'dock_workspace',
    startNormalized: { x: 0.18, y: 0.32 },
    customSpeechText:
      'Klinge übernimmt den gesamten Lernworkspace unten im Dock – mit CE-Ordnern, Pflegias und PowerPoint-Export.',
  },
  {
    stepId: 'tour_dock_design',
    characterId: 'spark',
    targetAnchorId: 'dock_design',
    startNormalized: { x: 0.78, y: 0.3 },
    customSpeechText:
      'Im Design-Tab passt du das Neon-Smoke Hintergrundbild, die Aura-Farben und alle 11 Themes an.',
  },
];

export function initialSubjects(uid: string): SubjectFolder[] {
  return [
    {
      id: 'sub-ce01',
      userId: uid,
      name: 'CE 01 · Ausbildungsstart & ISBAR',
      ceReihe: '1er-Reihe',
      teacher: 'Hr. Becker',
      room: 'R-108',
      progress: 88,
    },
    {
      id: 'sub-ce02',
      userId: uid,
      name: 'CE 02 · Anatomie & Physiologie',
      ceReihe: '2er-Reihe',
      teacher: 'Fr. Dr. Weber',
      room: 'R-204',
      progress: 76,
    },
    {
      id: 'sub-ce03',
      userId: uid,
      name: 'CE 03 · Hygiene & Krankenpflege',
      ceReihe: '3er-Reihe',
      teacher: 'Fr. Klein',
      room: 'Praxis-1',
      progress: 82,
    },
    {
      id: 'sub-ce04',
      userId: uid,
      name: 'CE 04 · Pharmakologie & Arznei',
      ceReihe: '4er-Reihe',
      teacher: 'Hr. Richter',
      room: 'R-112',
      progress: 64,
    },
  ];
}

export function initialDocuments(uid: string): StudyDocument[] {
  return [
    {
      id: 'doc-1',
      userId: uid,
      subjectId: 'sub-ce02',
      title: 'Herz-Kreislauf-System & Klappen',
      kind: 'Hefteintrag',
      updatedLabel: 'Heute, 08:15',
      content:
        'Das Herz besteht aus vier Kammern: rechter Vorhof, rechte Kammer, linker Vorhof und linke Kammer.\n\nSegelklappen (Trikuspidal- und Mitralklappe) verhindern den Rückfluss in die Vorhöfe während der Systole.\n\nTaschenklappen (Pulmonal- und Aortenklappe) schließen zu Beginn der Diastole.\n\nMerksatz Blutdruck: Systole = Anspannung/Auswurf (~120 mmHg), Diastole = Entspannung/Füllung (~80 mmHg).',
      aiSummary:
        '4 Herzkammern, Segelklappen (Systole-Schluss) & Taschenklappen (Diastole-Schluss), RR-Norm 120/80 mmHg.',
    },
    {
      id: 'doc-2',
      userId: uid,
      subjectId: 'sub-ce02',
      title: 'Arbeitsblatt: Großer & kleiner Kreislauf',
      kind: 'Arbeitsblatt',
      updatedLabel: 'Gestern',
      content:
        'Aufgabe 1: Beschreibe den Weg des sauerstoffarmen Blutes ab dem rechten Vorhof.\nLösung: Rechter Vorhof -> Trikuspidalklappe -> Rechte Kammer -> Pulmonalklappe -> Lungenarterie -> Lunge (Gasaustausch) -> Lungenvene -> Linker Vorhof.\n\nAufgabe 2: Warum ist das Myokard der linken Kammer dicker?\nWeil der Körperkreislauf einen deutlich höheren Widerstand als der Lungenkreislauf hat.',
      aiSummary:
        'Weg O2-armes Blut über Lunge zum linken Vorhof; linkes Myokard stärker wegen Systemdruck.',
    },
    {
      id: 'doc-3',
      userId: uid,
      subjectId: 'sub-ce04',
      title: 'Die 6R-Regel der Medikamentengabe',
      kind: 'Hefteintrag',
      updatedLabel: 'Vor 2 Tagen',
      content:
        'Vor jeder Verabreichung prüfen:\n1. Richtiger Patient\n2. Richtiges Arzneimittel\n3. Richtige Dosierung\n4. Richtige Applikationsform\n5. Richtiger Zeitpunkt\n6. Richtige Dokumentation\n\nMerke: Tropffaktor Standard-Infusionsbesteck = 20 Tropfen/ml.',
      aiSummary: '6R-Checkliste vor Medikamentengabe + Standard-Tropffaktor 20 Tr./ml.',
    },
    {
      id: 'doc-4',
      userId: uid,
      subjectId: 'sub-ce03',
      title: '30 Sekunden Händedesinfektion (6 Schritte)',
      kind: 'Buchseite',
      updatedLabel: 'Vor 3 Tagen',
      content:
        'EN 1500 Standard:\n- 3–5 ml Händedesinfektionsmittel in trockene Hände.\n- Mindestens 30 Sekunden feucht halten.\n- Besondere Benetzungslücken: Daumen, Fingerkuppen, Nagelfalze und Fingerzwischenräume.',
      aiSummary: '30 Sek. Einwirkzeit, 3–5 ml auf trockene Hände, Daumen & Kuppen nicht vergessen.',
    },
    {
      id: 'doc-5',
      userId: uid,
      subjectId: 'sub-ce01',
      title: 'ISBAR-Übergabe & Fachwortschatz',
      kind: 'Hefteintrag',
      updatedLabel: 'Vor 4 Tagen',
      content:
        'ISBAR-Schema für strukturierte Übergaben:\nI – Identify (Wer bin ich, welcher Patient)\nS – Situation (Aktuelles Problem)\nB – Background (Vorgeschichte / Diagnosen)\nA – Assessment (Vitalzeichen & Einschätzung)\nR – Recommendation (Nächste Schritte / Anforderung)',
      aiSummary: 'ISBAR sorgt für fehlerfreie Übergaben im Team.',
    },
    {
      id: 'doc-cheat-1',
      userId: uid,
      subjectId: 'sub-ce02',
      title: 'Spickzettel: Vitalzeichen Normwerte',
      kind: 'Spickzettel',
      updatedLabel: 'Uhr-Spicker',
      content:
        'RR: 120/80 mmHg · Puls: 60–80/min · AF: 12–20/min · SpO2: 95–100% · Temp: 36,5–37,4 °C · BZ nüchtern: 70–100 mg/dl.',
      aiSummary: 'Kompakte Normwerte fürs Handgelenk.',
    },
    {
      id: 'doc-cheat-2',
      userId: uid,
      subjectId: 'sub-ce04',
      title: 'Spickzettel: Tropfenformel & 6R',
      kind: 'Spickzettel',
      updatedLabel: 'Uhr-Spicker',
      content: 'Tr./min = (ml × 20) / (h × 60). 6R: Patient, Medikament, Dosis, Form, Zeit, Doku.',
      aiSummary: 'Infusionsformel + 6R-Regel.',
    },
  ];
}

export const initialPflegiasBooks: PflegiasBook[] = [
  {
    id: 'book-pflegias-1',
    title: 'Pflegias Band 1 · Anatomie & Vitalzeichen',
    subtitle: 'Lernfelder Herz, Kreislauf, Atmung & Notfallbeobachtung',
    edition: '5. Auflage · Interaktiv',
    subjectId: 'sub-ce02',
    coverKey: 'anatomy',
    chapters: [
      {
        id: 'ch-1-1',
        title: 'Kapitel 1: Herzmechanik & Erregungsleitung',
        pages: 'S. 14–21',
        linkedCeId: 'sub-ce02',
        summary: 'Sinusknoten, AV-Knoten, Systole/Diastole und Windkesselfunktion der Aorta.',
        studyContent:
          '1. Reizleitungssystem:\n• Sinusknoten (rechter Vorhof): Taktgeber mit ca. 60–80 Impulsen/min.\n• AV-Knoten: Verzögert Weiterleitung leicht, damit Vorhöfe vollständig entleert werden.\n• His-Bündel → Tawara-Schenkel → Purkinje-Fasern: Synchroner Kontraktionsreiz der Kammern.\n\n2. Herzphasen:\n• Systole (Auswurf): Anspannungsphase + Austreibungsphase (Taschenklappen offen).\n• Diastole (Füllung): Entspannungsphase + Füllungsphase (Segelklappen offen).',
      },
      {
        id: 'ch-1-2',
        title: 'Kapitel 2: Vitalzeichen richtig erheben',
        pages: 'S. 22–29',
        linkedCeId: 'sub-ce02',
        summary: 'Blutdruckmessung nach Riva-Rocci, Pulsqualitäten und Atemfrequenz-Beobachtung.',
        studyContent:
          'Praxis-Checkliste Blutdruck (RR):\n• Patient sitzt 5 Min. ruhig, Manschette auf Herzhöhe.\n• Manschettenbreite passend zum Oberarmumfang wählen.\n• Hypertonie-Grenzwert in Ruhe: ≥ 140/90 mmHg.\n\nPulsqualitäten:\n• Frequenz (60–80/min), Rhythmus (regelmäßig/arrhythmisch), Füllung (kräftig/fadenförmig).',
      },
    ],
  },
  {
    id: 'book-pflegias-2',
    title: 'Pflegias Band 2 · Arzneimittellehre & Rechnen',
    subtitle: '6R-Regel, Infusionstherapie, Lagerung & Betäubungsmittel',
    edition: '4. Auflage · Klinik-Edition',
    subjectId: 'sub-ce04',
    coverKey: 'pharma',
    chapters: [
      {
        id: 'ch-2-1',
        title: 'Kapitel 1: Infusion & Tropfenberechnung',
        pages: 'S. 42–48',
        linkedCeId: 'sub-ce04',
        summary: 'Formeln für Tropfen/min, ml/h und unterschiedliche Tropffaktoren (20 vs. 60).',
        studyContent:
          'Grundformel:\n• Standard-Infusionsbesteck: 20 Tropfen = 1 ml\n• Bluttransfusionsbesteck: 15 Tropfen = 1 ml\n• Mikrotropfen (Pädiatrie): 60 Tropfen = 1 ml\n\nBeispielrechnung:\n500 ml NaCl 0,9 % sollen in 4 Stunden laufen.\n→ 500 ml : 4 h = 125 ml/h\n→ (125 × 20) : 60 = 41,7 ≈ 42 Tropfen/min.',
      },
      {
        id: 'ch-2-2',
        title: 'Kapitel 2: Insulin & s.c.-Injektion',
        pages: 'S. 49–55',
        linkedCeId: 'sub-ce04',
        summary: 'Injektionsorte, Spritz-Ess-Abstand und Lipodystrophie-Prophylaxe.',
        studyContent:
          'Subkutane Injektionsorte:\n• Bauchdecke (schnelle Resorption, mind. 2 cm Abstand um den Bauchnabel).\n• Oberschenkel außen (langsamere Resorption, ideal für Verzögerungsinsulin).\n\nWichtig:\n• Injektionsstelle systematisch rotieren (Rotationsschema).\n• Pen nach Abgabe mindestens 10 Sekunden in der Haut lassen.',
      },
    ],
  },
  {
    id: 'book-pflegias-3',
    title: 'Pflegias Band 3 · Hygiene & Infektionsschutz',
    subtitle: 'KRINKO, RKI-Leitlinien, Isolationsmaßnahmen & Wundversorgung',
    edition: '6. Auflage · Praxisnah',
    subjectId: 'sub-ce03',
    coverKey: 'hygiene',
    chapters: [
      {
        id: 'ch-3-1',
        title: 'Kapitel 1: 5 Indikationen der Händedesinfektion',
        pages: 'S. 10–17',
        linkedCeId: 'sub-ce03',
        summary: 'WHO-Modell der 5 Momente im Stationsalltag sicher anwenden.',
        studyContent:
          'Die 5 Momente nach WHO:\n1. VOR Patientenkontakt\n2. VOR aseptischen Tätigkeiten\n3. NACH Kontakt mit potenziell infektiösen Materialien\n4. NACH Patientenkontakt\n5. NACH Kontakt mit der direkten Patientenumgebung',
      },
    ],
  },
];

export function initialPlanner(uid: string): PlannerEntry[] {
  return [
    {
      id: 'plan-1',
      userId: uid,
      day: 'Montag',
      timeRange: '08:00–09:30',
      subject: 'CE 02 · Anatomie & Physiologie',
      room: 'R-204',
      teacher: 'Fr. Dr. Weber',
      ceReihe: '2er-Reihe',
      completed: true,
    },
    {
      id: 'plan-2',
      userId: uid,
      day: 'Montag',
      timeRange: '09:45–11:15',
      subject: 'CE 04 · Pharmakologie & Arznei',
      room: 'R-112',
      teacher: 'Hr. Richter',
      ceReihe: '4er-Reihe',
      completed: false,
    },
    {
      id: 'plan-3',
      userId: uid,
      day: 'Dienstag',
      timeRange: '08:00–09:30',
      subject: 'CE 03 · Hygiene & Krankenpflege',
      room: 'Praxis-1',
      teacher: 'Fr. Klein',
      ceReihe: '3er-Reihe',
      completed: false,
    },
    {
      id: 'plan-4',
      userId: uid,
      day: 'Mittwoch',
      timeRange: '10:00–11:30',
      subject: 'CE 01 · Ausbildungsstart & ISBAR',
      room: 'R-108',
      teacher: 'Hr. Becker',
      ceReihe: '1er-Reihe',
      completed: false,
    },
    {
      id: 'plan-5',
      userId: uid,
      day: 'Donnerstag',
      timeRange: '08:00–09:30',
      subject: 'CE 02 · Anatomie & Physiologie',
      room: 'R-204',
      teacher: 'Fr. Dr. Weber',
      ceReihe: '2er-Reihe',
      completed: false,
    },
  ];
}

export function initialFlashcards(uid: string): FlashcardItem[] {
  return [
    {
      id: 'fc-1',
      userId: uid,
      subject: 'CE 02 · Anatomie & Physiologie',
      front: 'Welche Klappen trennen Vorhöfe und Kammern?',
      back: 'Die Segelklappen: Trikuspidalklappe (rechts) und Mitralklappe (links).',
      mastered: true,
    },
    {
      id: 'fc-2',
      userId: uid,
      subject: 'CE 02 · Anatomie & Physiologie',
      front: 'Normaler Ruhe-Blutdruck beim Erwachsenen?',
      back: 'Ca. 120 / 80 mmHg (Hypertonie ab ≥ 140/90 mmHg).',
      mastered: false,
    },
    {
      id: 'fc-3',
      userId: uid,
      subject: 'CE 04 · Pharmakologie & Arznei',
      front: 'Wie viele Tropfen entsprechen 1 ml beim Standard-Infusionsbesteck?',
      back: '20 Tropfen pro ml (Bluttransfusionsbesteck: 15 Tr./ml, Mikrotropf: 60 Tr./ml).',
      mastered: false,
    },
    {
      id: 'fc-4',
      userId: uid,
      subject: 'CE 03 · Hygiene & Krankenpflege',
      front: 'Wie lange dauert die hygienische Händedesinfektion nach EN 1500?',
      back: 'Mindestens 30 Sekunden mit 3–5 ml Desinfektionsmittel auf trockenen Händen.',
      mastered: true,
    },
    {
      id: 'fc-5',
      userId: uid,
      subject: 'CE 01 · Ausbildungsstart & ISBAR',
      front: 'Wofür steht das S in der ISBAR-Übergabe?',
      back: 'Situation – die akute, aktuelle Situation des Patienten kurz schildern.',
      mastered: false,
    },
    {
      id: 'fc-6',
      userId: uid,
      subject: 'CE 04 · Pharmakologie & Arznei',
      front: 'Nenne die 6R-Regel der Arzneimittelgabe.',
      back: 'Richtiger Patient, Arzneimittel, Dosierung, Applikationsform, Zeitpunkt, Dokumentation.',
      mastered: false,
    },
  ];
}

export function initialTasks(uid: string): StudyTask[] {
  return [
    {
      id: 'task-1',
      userId: uid,
      subject: 'CE 02 · Anatomie & Physiologie',
      title: 'Arbeitsblatt Blutkreislauf mit KI überprüfen',
      dueDate: 'Heute, 17:00',
      done: false,
    },
    {
      id: 'task-2',
      userId: uid,
      subject: 'CE 04 · Pharmakologie & Arznei',
      title: '10 Tropfenberechnungen im Rechner üben',
      dueDate: 'Morgen',
      done: false,
    },
    {
      id: 'task-3',
      userId: uid,
      subject: 'CE 03 · Hygiene & Krankenpflege',
      title: '5 WHO-Momente im Pflegias lesen',
      dueDate: 'Erledigt',
      done: true,
    },
  ];
}

export const initialApps: OsAppItem[] = [
  { id: 'app-pflegias', name: 'Pflegias eBook', category: 'Fachliteratur', url: 'internal://pflegias', allowedInSchoolMode: true },
  { id: 'app-amboss', name: 'Amboss Wissen', category: 'Fachliteratur', url: 'https://www.amboss.com/de', allowedInSchoolMode: true },
  { id: 'app-wikipedia', name: 'Wikipedia Medizin', category: 'Fachliteratur', url: 'https://de.m.wikipedia.org', allowedInSchoolMode: true },
  { id: 'app-rki', name: 'RKI Hygiene', category: 'Lernwerkzeug', url: 'https://www.rki.de', allowedInSchoolMode: true },
  { id: 'app-gmail', name: 'Gmail Postfach', category: 'Produktivität', url: 'https://mail.google.com', allowedInSchoolMode: true },
  { id: 'app-youtube', name: 'YouTube', category: 'Medien & Freizeit', url: 'https://www.youtube.com', allowedInSchoolMode: false },
  { id: 'app-tiktok', name: 'Social Feed', category: 'Medien & Freizeit', url: 'https://www.tiktok.com', allowedInSchoolMode: false },
  { id: 'app-games', name: 'Mini-Games', category: 'Medien & Freizeit', url: 'https://poki.com', allowedInSchoolMode: false },
];

export const initialFunctions: OsFunctionToggle[] = [
  { key: 'onlineSearch', label: 'Online KI & Websuche', description: 'Shankzz KI-Tutor, Scanner & Präsentationen im Unterricht', allowedInSchoolMode: true },
  { key: 'bluetooth', label: 'Bluetooth Companion', description: 'Sync mit Skoolz Handy & Galaxy Watch', allowedInSchoolMode: true },
  { key: 'camera', label: 'Kamera & Scanner', description: 'Arbeitsblätter und Buchseiten abfotografieren', allowedInSchoolMode: true },
  { key: 'notifications', label: 'Mitteilungen & Gmail/WA', description: 'Unterrichts-, Kurs-Mails & WhatsApp-Lerngruppen über Bong', allowedInSchoolMode: true },
  { key: 'freeBrowsing', label: 'Freier Browser', description: 'Web-Apps außerhalb der Lernliste öffnen', allowedInSchoolMode: false },
];

export const initialFiles: OsFileItem[] = [
  {
    id: 'file-1',
    name: 'Scan_Herz_Arbeitsblatt.pdf',
    folder: 'CE 02 · Anatomie & Physiologie',
    sizeLabel: '420 KB',
    updatedAt: 'Heute, 08:22',
    kind: 'pdf',
    content:
      'Digitalisierter Scan vom Skoolz Handy.\nInhalt: Beschriftung Vorhöfe, Kammern, Aortenbogen und Pulmonalarterie.',
  },
  {
    id: 'file-2',
    name: 'Infusion_Formelsammlung.txt',
    folder: 'CE 04 · Pharmakologie & Arznei',
    sizeLabel: '12 KB',
    updatedAt: 'Gestern',
    kind: 'txt',
    content: 'ml/h = Volumen / Stunden\nTropfen/min = (Volumen * Tropffaktor) / (Stunden * 60)',
  },
  {
    id: 'file-3',
    name: 'Hygiene_Check_EN1500.md',
    folder: 'CE 03 · Hygiene & Krankenpflege',
    sizeLabel: '18 KB',
    updatedAt: 'Vor 2 Tagen',
    kind: 'md',
    content: '30 Sekunden Einwirkzeit, 6 Schritte der Händedesinfektion nach EN 1500.',
  },
];

export const initialNotifications: NotificationItem[] = [
  {
    id: 'n-1',
    appName: 'Skoolz Planer',
    title: 'Raumwechsel CE 04',
    body: 'Pharmakologie heute in Raum R-112 statt R-110.',
    time: '07:50',
    category: 'Schule',
  },
  {
    id: 'n-2',
    appName: 'Bong · Gmail Sync',
    title: 'Kurs-Mail Fr. Dr. Weber',
    body: 'Anatomie-Skript & Prüfungsfragen CE 02 im Postfach synchronisiert.',
    time: '08:14',
    category: 'Schule',
  },
  {
    id: 'n-3',
    appName: 'Bong · WhatsApp Bridge',
    title: 'Scan_Herz_Arbeitsblatt.pdf empfangen',
    body: 'Vom Skoolz Handy direkt an den Lernworkspace übertragen.',
    time: '08:22',
    category: 'Handy',
  },
  {
    id: 'n-4',
    appName: 'Shankzz OS',
    title: 'Systemrechte & Schulmodus aktiv',
    body: 'Shankzz hat alle Tablet-Rechte aktiviert; Freizeit-Apps sind bis 15:30 pausiert.',
    time: '08:00',
    category: 'System',
  },
];

export const initialWhatsAppChats: WhatsAppChatItem[] = [
  {
    id: 'wa-1',
    sender: 'Kursleitung Fr. Klein (WA)',
    preview: 'Bitte Pflegias Band 3 Kap. 1 bis morgen lesen.',
    time: '08:12',
    unread: 1,
    allowedInSchoolMode: true,
  },
  {
    id: 'wa-2',
    sender: 'Lerngruppe PFA 26 (WA)',
    preview: 'Hat jemand die Tropfen-Lösung für Aufgabe 4?',
    time: '09:05',
    unread: 3,
    allowedInSchoolMode: true,
  },
  {
    id: 'wa-3',
    sender: 'Gmail · Pflegeschule Sekretariat',
    preview: 'Stundenplan-Update CE 04 Raum R-112 bestätigt.',
    time: '09:18',
    unread: 1,
    allowedInSchoolMode: true,
  },
  {
    id: 'wa-4',
    sender: 'Privat-Gruppe (WA)',
    preview: 'Heute Abend Kino?',
    time: '10:15',
    unread: 2,
    allowedInSchoolMode: false,
  },
];

export const watchStickers: WatchSticker[] = [
  { id: WatchStickerId.MOUSE, label: 'Ratte (Watch)', subtitle: 'Smartwatch Lead', imageSrc: '/assets/skoolz/images/char_mouse.png' },
  { id: WatchStickerId.SHANKZZ, label: 'Shankzz', subtitle: 'Watch & Interne KI', imageSrc: '/assets/skoolz/images/char_shankzz.png' },
  { id: WatchStickerId.CONE, label: 'Joint (Tablet)', subtitle: 'CE-Ordner', imageSrc: '/assets/skoolz/images/char_cone.png' },
  { id: WatchStickerId.BLUB, label: 'Bong (Blub)', subtitle: 'Gmail & WhatsApp', imageSrc: '/assets/skoolz/images/char_blub.png' },
  { id: WatchStickerId.EDGE, label: 'Klinge (Edge)', subtitle: 'Lernworkspace', imageSrc: '/assets/skoolz/images/char_edge.png' },
  { id: WatchStickerId.SPARK, label: 'Spark', subtitle: 'High-Voltage', imageSrc: '/assets/skoolz/images/char_spark.png' },
  { id: WatchStickerId.BONE31, label: 'BONE 31', subtitle: 'Original Emblem', imageSrc: '/assets/skoolz/images/img_bone31_icon.jpg' },
  { id: WatchStickerId.NONE, label: 'Ohne Sticker', subtitle: 'Minimalistisch' },
];
