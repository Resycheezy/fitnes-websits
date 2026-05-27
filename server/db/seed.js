// server/db/seed.js — Seed nutrition_tips with German fitness content
const db = require('./database');

const tips = [
  // Proteinreich
  {
    title: 'Hühnerbrust – Der Klassiker',
    content: 'Hühnerbrust liefert etwa 31g Protein pro 100g und ist dabei extrem fettarm. Ideal als Hauptproteinquelle nach dem Training, gebraten, gegrillt oder als Salat-Topping.',
    category: 'Proteinreich',
    image_url: null,
    calories_info: 'ca. 165 kcal pro 100g'
  },
  {
    title: 'Magerquark als Protein-Booster',
    content: 'Magerquark enthält rund 12g Protein pro 100g und ist vielseitig einsetzbar. Mischen Sie ihn mit Früchten und Haferflocken für einen proteinreichen Snack. Besonders vor dem Schlafen ideal wegen des langsam verdaulichen Caseins.',
    category: 'Proteinreich',
    image_url: null,
    calories_info: 'ca. 67 kcal pro 100g'
  },
  {
    title: 'Eier – Das perfekte Aminosäurenprofil',
    content: 'Eier besitzen die höchste biologische Wertigkeit aller natürlichen Lebensmittel. Ein großes Ei liefert etwa 7g hochwertiges Protein. Sowohl das Eiweiß als auch das Eigelb enthalten wichtige Nährstoffe.',
    category: 'Proteinreich',
    image_url: null,
    calories_info: 'ca. 155 kcal pro 100g (etwa 78 kcal pro Ei)'
  },
  // Low-Carb
  {
    title: 'Zucchini-Nudeln als Pasta-Ersatz',
    content: 'Zucchini-Nudeln (Zoodles) sind eine hervorragende Low-Carb-Alternative zu herkömmlicher Pasta. Sie enthalten nur etwa 3g Kohlenhydrate pro 100g. Kombinieren Sie sie mit einer proteinreichen Sauce für eine vollwertige Mahlzeit.',
    category: 'Low-Carb',
    image_url: null,
    calories_info: 'ca. 17 kcal pro 100g'
  },
  {
    title: 'Avocado – Gesunde Fette',
    content: 'Avocados sind reich an einfach ungesättigten Fettsäuren und enthalten kaum Kohlenhydrate. Sie liefern wichtige B-Vitamine und Kalium. Perfekt als Brotaufstrich oder im Salat für eine sättigende Low-Carb-Mahlzeit.',
    category: 'Low-Carb',
    image_url: null,
    calories_info: 'ca. 160 kcal pro 100g'
  },
  {
    title: 'Blumenkohlreis statt Reis',
    content: 'Geriebener Blumenkohl ist eine beliebte Low-Carb-Alternative zu Reis mit nur 5g Kohlenhydraten pro 100g. Er lässt sich einfach in der Pfanne zubereiten und nimmt den Geschmack von Gewürzen hervorragend auf.',
    category: 'Low-Carb',
    image_url: null,
    calories_info: 'ca. 25 kcal pro 100g'
  },
  // Muskelaufbau
  {
    title: 'Kalorienüberschuss für Muskelwachstum',
    content: 'Für effektiven Muskelaufbau benötigen Sie einen moderaten Kalorienüberschuss von etwa 300-500 kcal täglich. Achten Sie dabei auf eine ausreichende Proteinzufuhr von 1,6-2,2g pro Kilogramm Körpergewicht. Verteilen Sie Ihre Mahlzeiten gleichmäßig über den Tag.',
    category: 'Muskelaufbau',
    image_url: null,
    calories_info: 'Überschuss: 300-500 kcal/Tag'
  },
  {
    title: 'Post-Workout Mahlzeit',
    content: 'Nach dem Training ist die Nährstoffaufnahme besonders wichtig. Kombinieren Sie schnell verdauliche Kohlenhydrate mit hochwertigem Protein innerhalb von 1-2 Stunden nach dem Training. Ein Beispiel: Reis mit Hähnchenbrust und Gemüse.',
    category: 'Muskelaufbau',
    image_url: null,
    calories_info: 'ca. 500-700 kcal pro Mahlzeit'
  },
  {
    title: 'Kreatin aus natürlichen Quellen',
    content: 'Kreatin kommt natürlich in rotem Fleisch und Fisch vor und unterstützt die Muskelkraft. Etwa 500g Rindfleisch enthalten ca. 2,5g Kreatin. Für optimale Ergebnisse können Sie auch ein Kreatin-Supplement in Betracht ziehen.',
    category: 'Muskelaufbau',
    image_url: null,
    calories_info: 'Rindfleisch: ca. 250 kcal pro 100g'
  },
  // Ausdauer
  {
    title: 'Kohlenhydrate vor dem Ausdauertraining',
    content: 'Komplexe Kohlenhydrate wie Haferflocken oder Vollkornbrot 2-3 Stunden vor dem Ausdauertraining liefern nachhaltige Energie. Sie sorgen für stabile Blutzuckerwerte und eine konstante Leistung während des Trainings.',
    category: 'Ausdauer',
    image_url: null,
    calories_info: 'Haferflocken: ca. 370 kcal pro 100g'
  },
  {
    title: 'Bananen als schneller Energielieferant',
    content: 'Bananen sind der ideale Snack für Ausdauersportler. Sie liefern schnell verfügbare Kohlenhydrate, Kalium und Magnesium. Eine Banane vor dem Laufen oder Radfahren kann Krämpfe vorbeugen und die Leistung steigern.',
    category: 'Ausdauer',
    image_url: null,
    calories_info: 'ca. 89 kcal pro 100g (ca. 105 kcal pro Banane)'
  },
  {
    title: 'Elektrolyte bei langen Einheiten',
    content: 'Bei Ausdauereinheiten über 60 Minuten verlieren Sie durch Schweiß wichtige Elektrolyte wie Natrium und Kalium. Ergänzen Sie Ihre Flüssigkeitszufuhr mit einem Elektrolytgetränk oder einer Prise Salz im Wasser.',
    category: 'Ausdauer',
    image_url: null,
    calories_info: 'Elektrolytgetränk: ca. 20-40 kcal pro 250ml'
  },
  // Regeneration
  {
    title: 'Tart-Cherry-Saft für die Erholung',
    content: 'Sauerkirschsaft enthält natürliche Antioxidantien und entzündungshemmende Stoffe, die die Regeneration nach intensivem Training beschleunigen. Studien zeigen eine Verringerung von Muskelkater um bis zu 20%. Trinken Sie 250ml nach dem Training.',
    category: 'Regeneration',
    image_url: null,
    calories_info: 'ca. 60 kcal pro 250ml'
  },
  {
    title: 'Omega-3-Fettsäuren gegen Entzündungen',
    content: 'Omega-3-Fettsäuren aus fettem Fisch wie Lachs oder Makrele helfen bei der Reduktion von trainingsbedingten Entzündungen. Essen Sie mindestens 2-3 Portionen fetten Fisch pro Woche für eine optimale Regeneration.',
    category: 'Regeneration',
    image_url: null,
    calories_info: 'Lachs: ca. 208 kcal pro 100g'
  },
  {
    title: 'Schlaf und Magnesium',
    content: 'Magnesium spielt eine Schlüsselrolle für die Muskelregeneration und Schlafqualität. Lebensmittel wie Nüsse, Spinat und dunkle Schokolade sind gute Magnesiumquellen. Nehmen Sie abends eine Handvoll Cashewkerne für besseren Schlaf und schnellere Erholung.',
    category: 'Regeneration',
    image_url: null,
    calories_info: 'Cashewkerne: ca. 553 kcal pro 100g'
  },
  {
    title: 'Kurkuma als natürliches Entzündungsmittel',
    content: 'Kurkuma enthält Curcumin, das starke entzündungshemmende Eigenschaften besitzt. Fügen Sie Kurkuma mit einer Prise schwarzem Pfeffer zu Ihren Mahlzeiten hinzu, um die Bioverfügbarkeit zu erhöhen. Ideal als Goldene Milch nach dem Training.',
    category: 'Regeneration',
    image_url: null,
    calories_info: 'Goldene Milch: ca. 80 kcal pro Tasse'
  }
];

// Self-executing seed
const count = db.prepare('SELECT COUNT(*) AS count FROM nutrition_tips').get();

if (count.count === 0) {
  const insert = db.prepare(`
    INSERT INTO nutrition_tips (title, content, category, image_url, calories_info)
    VALUES (?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN TRANSACTION');
  try {
    for (const tip of tips) {
      insert.run(tip.title, tip.content, tip.category, tip.image_url, tip.calories_info);
    }
    db.exec('COMMIT');
    console.log(`Datenbank erfolgreich befüllt: ${tips.length} Ernährungstipps eingefügt.`);
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('Fehler beim Seed:', err);
  }
} else {
  console.log('Ernährungstipps bereits vorhanden – Seed übersprungen.');
}

module.exports = db;
