# Neumann Gerüstbau Website

Vorschau der neuen Website für die Neumann Gerüstbau GmbH, Berlin.
Statische Seite ohne Build: HTML, CSS, JavaScript. Die Scroll-Animation besteht aus 121 Einzelbildern in `assets/frames`.

## Version 23: Partner, Sponsoring und Kunden unter Referenzen (11.12.2026)
- Im Bereich Referenzen steht unter den Baustellenfotos jetzt „Wer mit uns baut.“: 12 Partner, 4 Sponsoring, 43 Kunden. Quelle sind die drei handgeschriebenen Zettel des Kunden (`../03_Rohdaten/Kunde_2026-12-11/`). Durchgestrichenes fehlt, Nova Projekt steht einmal.
- Bauen mit `../19_Projektkarte/partner_bauen.py` (Listen stehen im Skript, HTML zwischen `PARTNER:START` und `PARTNER:END`, Stil in `css/karte.css`). 20 neue einfarbige Logos in `../19_Projektkarte/logos/`, das laufende Logo Band hat sie auch (62 Logos, `logoband_bauen.py`).
- Nur als Schrift, weil kein gesichertes Logo da ist: Mobile Bauten Martin, Gelog, Bügler, Jaeck, Heyse, Mark-A. Krüger, Conex, MTN Generalbau, Meyer Hochbau, Nova Projekt, Aleksandar Ilic, Sascha Liebs. Bei MTN Generalbau zeigt die gefundene Seite das Logo von MTN Hochbau, deshalb nicht verwendet.
- Angenommen: RUX zeigt das Logo von Scafom-rux (rux.de leitet dorthin weiter).
- Nicht auf den Zetteln, aber weiter auf der Seite: unter anderem Charité, HTW, Tesla, BSR, degewo, Senatsverwaltung für Stadtentwicklung (auf dem Zettel angefangen und durchgestrichen).
- **Veröffentlichung hängt:** Am 11.12.2026 brach GitHub Pages den Dateiabgleich (`syncing_files`) mehrfach nach zehn Minuten ab. Wiederholen mit demselben Stand hilft nicht, weil GitHub dieselbe Deployment ID weiterverwendet. Ein neuer Commit bekommt eine frische.

## Version 22: Showroom mit 160 Fotos und Projektliste, größeres Logo (10.12.2026)
- **Showroom** (Wunsch Nader: alle Projekte, in jeder Kategorie viele): 160 statt 18 Fotos der 18 aktuellen Baustellen, Wohnungsbau 40, Gewerbe 60, Öffentliche Bauten 40, Sport 20. Reihum sortiert, damit oben jede Baustelle einmal vorkommt. Dazu Reiter **Projektliste** mit allen 173 Baustellen (gleiche Daten und gleicher Datenschutz wie die Karte), gelber Punkt öffnet die Fotos, Link zur Karte.
- **Daten** nur über `../12_Interaktiv/showroom_v22/` ändern: `auswahl.json` (welche Fotos, Kategorie, Ortsteil, später `m` für m² und `j` für Jahr), dann `index_bauen.py`, `gross_bauen.py`, `showroom_bauen.py`. Ergebnis `js/showroom_daten.js` und `assets/img/showroom/` (groß 1800 px, `_k` für Kacheln). Quelle `/Volumes/AI AGENT/TRANSFER/Neumann Baugerüst/Baustellen/` wird nur gelesen. Nach Änderungen Zähler `showroom_daten.js?v=` in `js/showroom.js` erhöhen.
- **Die alten 56 Referenzfotos bleiben draußen.** Der Kunde schrieb am 26.11.2026: „Nur die neuen Fotos nehmen, die alten raus“.
- **Fotos geprüft:** lokal mit Apple Vision auf Gesichter und Kennzeichen, dazu von Hand. Ein Gesicht und ein Kennzeichen sind unkenntlich gemacht, Finger am Rand weggeschnitten.
- **Kategorien korrigiert** (auch `js/data.js`): Friedenauer Höhe („The Friedenauer“), Schreiberhauer Straße und Schwarze-Pumpe-Weg sind Bürobauten, jetzt Gewerbe. Grafenauer Weg ist eine Grundschule, jetzt Öffentliche Bauten. Unter den Linden 10 jetzt Gewerbe (privater Entwickler, vom Kunden bestätigen lassen). 92 Baustellen der Liste stehen unter „Weitere“, weil die Kategorie nicht bekannt ist.
- **Logo oben links größer** (f47b4a2): über dem Startbild 13 Prozent der Breite (186 bis 270 px), in der dunklen Leiste 186 px, Handy bis 170 px. `--nav` jetzt 84 px, Handy 72 px. Menü klappt schon ab 1220 px ein. Nebenbei behoben: gelber Strich am Handy quer durch den Starttext.

## Version 21: Scroll Animation Fassung 3, Startseite ohne Ladebildschirm (10.12.2026, live seit 13:58 Uhr, Commit 53cbce7)
- **Bau viel detaillierter** (Wunsch von Nader): Rohbau mit Betonflächen in Feldern, offenen und geschlossenen Öffnungen, Material auf den Decken und rotem Seitenschutz an der Dachkante. Fertiger Bau mit Fensterbändern, Sonnenschutz in verschiedenen Stellungen und Lamellenband am Technikgeschoss. Der Start über Berlin hat einen blauen Himmel mit weißen Wolken.
- **Quelle:** `../18_Scroll_Berlin/` (Fassung 3, Einzelheiten in `BERICHT.md`), Endrender 2560 x 1440 in `render/`, alte Fassung 2 in `render_v2/`. Bildfolgen für die Website: `AN=…/18_Scroll_Berlin/render/anflug PL=…/render/plate BG=…/render/bg BGN=…/render/bg_neu FG=…/render/fg bash ../12_Interaktiv/ladezeit/seq_bauen.sh alle` (rund 8 Minuten). Danach `v` in `js/frames.js` hochzählen (jetzt 14) und `frames.js?v=` in `index.html` (jetzt 15).
- **Renderfehler abgefangen:** Zwei Bilder der Gerüst Ebene (115 und 116) kamen mit schwarzen Ständern aus dem Render, ohne Fehlermeldung. Beide einzeln neu gerendert und ersetzt. `../18_Scroll_Berlin/blender/pruefe_render.py` meldet solche Ausreißer jetzt.
- **Sicherheit und Ihr Projekt:** Der Vergleich Vorher, Eingerüstet, Fertig und das Beispielfoto zeigen wieder das Haus der Sanierung, jetzt aus eigenen Dateien `assets/sicherheit/haus_alt.webp` und `haus_neu.webp`. Seit Version 19 lagen dort die Standbilder der Charité, weil beide Seiten `assets/seq/alt_d.webp` und `neu_d.webp` mitbenutzten. `assets/seq/` gehört ab jetzt nur noch der Scroll Animation.
- **Ladebildschirm der Startseite** ist seit dem Mittag entfernt (Commit fc7fda9, siehe Version 20).
- **Geprüft** lokal und auf der echten Seite am Rechner (1440 x 900): alle Phasen von Anflug bis Abbau zeichnen, 347 Bilder mit `?v=14`, keine fehlenden Dateien, keine Meldungen in der Konsole. Handy Ansicht nur lokal geprüft. Prüfbilder in `../12_Interaktiv/v21/`.
- **Nicht geprüft:** Flimmern feiner Linien (Seitenschutz, Lamellen) im laufenden Film mit dem Auge. Die Zahlenprüfung der Nachbarbilder zeigt keine Ausreißer. Die fertige Fassade bleibt eine Annahme (Visualisierung), Pläne der Charité werden nicht gezeigt.

## Version 20: Projektkarte, Logo Band, kürzeres Startvideo (10.12.2026, live seit 10:41 Uhr, Commit 6bc205a)
- **Startvideo:** zwei Szenen entfernt (Weitblick über Berlin, nahe Fahrt am Gerüst mit den Sandhaufen). Es bleiben Siemens Turm, Draufsicht und Fassade Allee der Kosmonauten, 18 Sekunden Schleife. Quelle `../15_Hero_Video/ambient.py`, die beiden Szenen stehen dort auskommentiert. Bildunterschriften in `js/main.js` (`HV_CAPS`). Commit f22c0e0.
- **Projektkarte** (`#karte`, zwischen Erleben und System): animierte Karte Berlin und Brandenburg mit den 173 Baustellen aus der Liste des Kunden (vier Fotos vom 10.12.2026 in `../03_Rohdaten/Kunde_2026-12-10/`). Ein Astwerk wächst vom Lager in Marzahn zu jeder Baustelle (schematisch, kein Straßennetz), dazu Flüsse und Seen, Bezirke, kleine Deutschlandkarte, Kundenliste mit Suche. Ein Klick auf einen Kunden zoomt auf seine Baustellen. Dateien: `js/projektkarte.js`, `js/projektkarte_daten.js` (wird erst kurz vor dem Sichtbarwerden geladen), `css/karte.css`.
- **Daten der Karte** nur über `../19_Projektkarte/` ändern: `ocr.swift` (Texterkennung lokal mit Apple Vision), `liste_bauen.py` (saubere Liste `quelle/kundenliste.tsv`, Lesefehler gegen die Fotos korrigiert), `karte_bauen.py` (Adressen zerlegen, Lage und Umrisse von OpenStreetMap über Nominatim mit Zwischenspeicher, Ausgabe `js/projektkarte_daten.js`). An Nominatim gehen nur Adressen und Ortsnamen, keine Kundennamen. Die Nennung „© OpenStreetMap Mitwirkende“ steht unter der Karte.
- **Datenschutz in der Karte:** zehn Privatpersonen aus der Liste erscheinen als „Privater Auftraggeber“ ohne Hausnummer. Ihre Lage wird nur auf Straßenebene gesucht und auf ein Raster von 500 m gelegt. Zwei Zeilen haben keinen Ort (Heinrich-Heine-Ring ohne Stadt, Rahmenvertrag KBU), sie stehen nur in der Liste. 13 Punkte sind als ungefähr markiert.
- **Logo Band** im Bereich Kunden und Partner: 42 Logos in zwei Reihen, einfarbig auf dunklem Grund, laufen langsam gegeneinander (Vorbild baugeruest.de). Quellen und Aufbereitung in `../19_Projektkarte/logos/` (`quellen.tsv`, `logos_bauen.py`), Einbau mit `../19_Projektkarte/logoband_bauen.py` zwischen den Marken `LOGOBAND:START` und `LOGOBAND:END` in `index.html`. Nicht gezeigt: BImA (Behörde), Bundesverband Gerüstbau (das Logo wäre umgebaut), Hoyer (zwei Firmen mit dem Namen, Zuordnung offen).
- **Offen beim Kunden:** Freigabe der Firmen für Namen und Logos als Referenz. Bedeutung der gelb markierten Zeilen in der Liste (derzeit stehen alle Zeilen auf der Karte). Welche Hoyer Firma gemeint ist.
- **Ladebildschirm Startseite entfernt** (10.12.2026 mittags, Commit fc7fda9, Wunsch von Nader): `index.html` zeigt sofort das Startvideo. Im Kopf steht nur noch ein Einzeiler, der `is-ready` setzt, Logo Feld und Skript sind raus. Die Stile unter „Ladebildschirm“ in `style.css` bleiben, weil `geruestarten.html` den Ladebildschirm für das 3D Modell noch nutzt. **Entscheidung Nader 10.12.2026: Auf `geruestarten.html` bleibt der Ladebildschirm**, er verdeckt den stückweisen Aufbau des 3D Modells. Dort nicht entfernen. Zurückholen: Kopf Skript und Block `LADEBILDSCHIRM` aus `geruestarten.html` oder aus Commit 55faa64 übernehmen.
- **Hinweis Historie:** Im Commit 4c28604 standen die elf privaten Baustellen noch hausgenau (ohne Namen) in der Datendatei, seit 500a76b nicht mehr. Die alte Fassung liegt weiter in der Git Historie des öffentlichen Repos. Bereinigen der Historie geht nur mit Naders Ja (Force Push).

## Version 19: Scroll Animation über Berlin mit Großgerüst an der Charité (10.12.2026, live seit 04:25 Uhr, Commit f3bda9f)
- Die Scroll Animation zeigt kein Wohnhaus mehr. Start hoch über Berlin mit dem Fernsehturm in der Bildmitte, Sinkflug über die Stadt zum Campus Virchow Klinikum, dort wächst das Gerüst als Großprojekt um den Neubau Herzzentrum der Charité (35 Lagen an jeder Fassade, Sockelbau, zwei Bauaufzüge, gelbes Banner), danach Standzeit, Abbau und Übergabe.
- Alles in Blender Cycles gerendert, Quelle `../18_Scroll_Berlin/` (`BERICHT.md`, `LIZENZEN.md`): Stadt aus dem amtlichen LoD2 Modell und den amtlichen Luftbildern 2025 (Geoportal Berlin, dl-de/zero-2.0), Neubau nach unserem Gerüststellplan. Die fertige Fassade ist eine Annahme, deshalb steht an jedem Schritt „Visualisierung“. Pläne der Architekten werden nicht gezeigt.
- Bildfolgen wie bisher (a 150, b 128, d 65, Standbilder), gebaut mit `../12_Interaktiv/ladezeit/seq_bauen.sh` und den Quellen `AN`, `PL`, `BG`, `BGN`, `FG` aus `../18_Scroll_Berlin/render/`.
- `js/frames.js` steuert jetzt mehr: `levels:35`, `full:107` (Bild, an dem die oberste Lage steht, der Zähler läuft bis dahin auf 35), `z` (Grenzen der Abschnitte auf der Scrollstrecke: Start, Anflug, Aufbau, Standzeit, Abbau), `verkehr:0` (kein Verkehr in der Startansicht), `sndBanner:107`. Ohne diese Felder gelten die alten Werte.
- Scrollstrecke 840vh (Handy 730vh), damit der Blick über Berlin am Anfang stehen bleibt.
- Die alte Altbau Sequenz liegt weiter in `../08_Blender/` und in der Git Historie.
- Live geprüft am 10.12.2026: alle 343 Bilder laden ohne Fehler, Rechner und Handyformat, beide Filme spielen ab. Vorschaufilm der Animation: `../18_Scroll_Berlin/animatic/Neumann_Scroll_Berlin_Vorschau_1080p.mp4`.
- Hinweis: Das Repo ist durch die Bildfolgen auf rund 1,3 GB gewachsen (GitHub empfiehlt unter 1 GB). Vor dem Umzug auf die echte Domain die Historie verschlanken oder ein frisches Repo nehmen.
- Offen beim Kunden: Freigabe, dass die Charité als Visualisierung gezeigt wird, und die Namen Siemens, Charité, BG BAU.

## Version 18: eigener Optima Erklärfilm (10.12.2026, live seit 02:59 Uhr, Commit 10143bb)
- Im Abschnitt System läuft jetzt der eigene Erklärfilm zu MJ OPTIMA (1:26, mit Ton) statt des Films des Herstellers: Bauteile und Aufbaufolge als 3D Film in Blender Cycles, Bordbretter blau mit gelbem NEUMANN, Schilder, Stimme und Ton im Schnitt. Dateien `assets/video/neumann_optima_erklaerfilm.mp4` und `neumann_optima_poster.webp`. Quellen: Bild `../14_Optima_Film/` (2150 Bilder, `BERICHT.md`), Schnitt `../17_Optima_Schnitt/` (`bild_tauschen.sh`, `BERICHT.md`), Stimme Higgsfield Eleven v4.
- Der alte Abschnitt „Wie ein Gerüst funktioniert“ (Erklärfilm am Altbau, Version 11) ist von der Startseite entfernt, der Optima Film ersetzt ihn. Der alte Film liegt weiter in `../13_Erklaerfilm/`, der Film des Herstellers in `../03_Rohdaten/`. Die Seite Gerüstarten bleibt über die Kachel im Abschnitt 3D erreichbar.
- Bauteile sind nach den Bildern des Herstellerfilms modelliert, kleine Teile vereinfacht. Kein Ersatz für die Aufbau- und Verwendungsanleitung.

## Version 17: neuer Imagefilm (10.12.2026, live, Commit d384b1a)
- Imagefilm V5 (46 s) ersetzt den alten Film im Abschnitt Film: echtes Drohnenmaterial des Kunden, Start mit dem Siemens Hochhaus und Logo, Zahlen 65 m, 17 Geschosse, 70 t, 35 Lagen, Safety First, am Ende die BG BAU als Schrift (Schulungsfilm auf einer Neumann Baustelle gedreht, ohne Logo). Quelle und Bauanleitung in `../16_Imagefilm_V5/` (`BERICHT.md`), Stimme Higgsfield Eleven v4.
- Offen beim Kunden: Freigabe der Namen Siemens, Charité und BG BAU.

## Version 16: Seite für Profis und Großprojekte (09.12.2026, live seit 09.12.2026 abends, Commit 2f804a2)
- Auftrag aus der Besprechung beim Kunden am 08.12.2026 (Aufnahme und Abschrift in `../03_Rohdaten/Kunde_2026-12-09/`, dort auch alles Material und `ZUARBEIT_KUNDE.md` mit den noch fehlenden Angaben). Ziel: Größe zeigen, Profis überzeugen, besser als die Seite von MENKE Gerüstbau (Wettbewerber, kein Kunde).
- Ganz oben ein Ambient Video ohne Ton aus den Drohnenflügen (Siemens Turm 2026, Blick über Berlin, Allee der Kosmonauten 2023), 28 s Schleife mit weichen Blenden, startet sofort. Beim Scrollen blendet es in die Scroll Animation über. Dateien `assets/hero/ambient_*` (AV1 1080p 8 MB, 1440p für große Bildschirme, H.264 Rückfall, Handy hochkant 4,7 MB), gebaut mit `../15_Hero_Video/ambient.py`. Die Bildunterschrift wechselt mit den Einstellungen (`HV_CAPS` in `js/main.js`). Der Ladebildschirm wartet auf das Video und jedes 8. Scroll Bild.
- Neue Abschnitte auf der Startseite (Stil `css/gross.css`, Funktionen `js/gross.js`): Großprojekte mit Kennzahlen (Siemens Fluchttreppenturm 65 m, Charité Herzzentrum 35 Lagen, Senatsverwaltung MJ OPTIMA 62 m, weitere Baustellen), Kunden und Partner, System MJ OPTIMA mit dem Film des Herstellers (der Kunde darf die Filme von MJ Gerüst nutzen), Safety First mit dem Schulungsfilm der BG BAU, digitale Planung mit 3D Modell.
- 3D Modell Charité (`js/charite3d.js`, three.js): vereinfachter Baukörper mit Fassadengerüst nach unserem Gerüststellplan (35 Lagen à 2,00 m, Felder à 2,50 m, Verankerungen, zwei Bauaufzüge, Netz), Regler für die Gerüstlage. Die Pläne der Architekten werden bewusst nicht gezeigt (Krankenhaus, fremdes Urheberrecht), nur das eigene Modell.
- Filme von YouTube (MJ Gerüst Ortstermin zu Siemens und Senatsverwaltung) laden erst nach Klick in einem Fenster über `youtube-nocookie.com`.
- Zahlen: nur Belegtes. Quellen: Statik zum Treppenturm, Beschreibungen der Filme von MJ Gerüst, Gerüststellplan Charité, Aussagen des Inhabers in der Besprechung (300.000 m² Gerüstmaterial, 30.000 m² Lagerplatz, 36 Jahre).
- Menü neu: Großprojekte, System, Sicherheit, 3D Planung, Leistungen, Unternehmen, Karriere. Die Unterseiten sind über die Abschnitte und die Kacheln erreichbar.
- Planer: Bordbretter blau mit gelbem Schriftzug NEUMANN wie auf der Baustelle (Zeichnung des Herstellers vom 02.03.2026).
- Showroom: Unterschrift zeigt Gerüstfläche und Jahr, sobald in `js/data.js` die Felder `m` und `j` gefüllt sind.
- Filme in Arbeit: Optima Erklärfilm in Blender (`../14_Optima_Film/`), neuer Imagefilm mit Drohnenmaterial (`../16_Imagefilm_V5/`).

## Version 15: Scroll Animation scharf (26.11.2026)
- Ursache der unscharfen, verrauschten Bilder: Die Blender Originale (2560 px PNG) wurden erst als WebP q60 auf 2240 px und daraus noch einmal als AVIF crf 41 mit Entrauschen auf 1920 px gespeichert. Doppelt verlustbehaftet, Stuck und Fenster verschwammen.
- Neu gebaut direkt aus den Originalen mit `../12_Interaktiv/ladezeit/seq_bauen.sh` (10 Bit AVIF, tune VQ): `da` Rechner 1920 px crf 36, `ma` Handy 1280 px crf 40, WebP Rückfall `d` und `m`. Standbilder (Stadt, alt, neu, Gerüst) in voller Auflösung. Alte AVIF als Sicherung in `../12_Interaktiv/ladezeit/seq_alt_v11/`.
- Scharfe Stufe `dh` (2560 px crf 30): auf großen und Retina Bildschirmen (Zeichenfläche breiter als 2050 px) lädt die Seite das scharfe Bild, sobald man 140 ms stehen bleibt, plus 6 Nachbarn in jede Richtung. Höchstens 24 scharfe Bilder im Speicher (`HQ` in `js/main.js`, Schalter `hq` in `js/frames.js`).
- Banner am Gerüst in der Animation jetzt gelb mit schwarzem Logo (`08_Blender/banner_gelb.png`, Gerüst Ebene neu gerendert nach `08_Blender/render3d/fg4`, Konfiguration `config3d_fg4.json`).

## Version 14: Korrekturen des Kunden (26.11.2026)
- Quelle: `/Volumes/AI AGENT/TRANSFER/Neumann Baugerüst/Neumann.pages` plus Ordner `Baustellen/` (18 aktuelle Baustellen, je eine Ansicht gewählt).
- CI Gelb statt Blau auf allen Seiten: `--blue` heißt weiter so, ist aber `#FACE00`, auf gelben Flächen dunkle Schrift (`--on-blue`, Override Blöcke am Ende von `style.css` und `unterseiten.css`). Auch Drahtmodell und Logo Skulptur (`scene3d.js`), Konfigurator (Stiel, Hervorhebung, Filmschilder), Favicon.
- Nur noch die neuen Fotos: `js/data.js` hat 18 Baustellen (`assets/img/ref/baustelle_*.webp`, Kategorien Wohnungsbau, Gewerbe, Öffentliche Bauten, Sport, Ortsteil im Feld `o`). Referenzen, Showroom, Leistungen Hover, Koordinaten Bild und Karte (15 Baustellen, Berliner Straße, Charité und Klosterstraße ohne genaue Lage) nutzen nur diese. Alte Referenzbilder liegen noch im Ordner, werden aber nicht mehr verwendet.
- Claim „Einer der größten Anbieter für Gerüstbau in Berlin“ im Hero, in der Beschreibung und im Unternehmen. Hinweis „Wir stellen ein“ im Hero und Punkt an Karriere im Menü. Karriere neu für jüngere Leute (du Form, Schlagworte, Instagram Link). Instagram auch im Fuß.
- Raus: Satz zu Subunternehmern, Leistung Containertransporte (Liste, Formular, Beschreibung, Imagefilm).
- Statt Preisrechner jetzt „Gerüstbau interaktiv“ auf `projekt.html#planer` (alter Link `#rechner` springt mit): Haus in 3D zusammenstellen (Altbau, Neubau, Gewerbe, Breite, Geschosse, Deckenhöhe, Fassade Putz, Klinker, Naturstein, Glas, Fenster, Balkone und Haustüren mit Platzierung, Untergrund, Gelände, Gerüstebenen, Netz), das Gerüst baut sich davor auf. Nur zur Veranschaulichung, keine Berechnung. Code `js/planer.js` (three.js), Link teilen per `#planer=...`, Anfrage als fertige Mail.
- Filme: Imagefilm in Gelb, ohne Containertransporte, Karten mit den neuen Baustellenfotos (`../11_Imagefilm`, Stimme `stimme_v5.mp3`, alte Fassung in `archiv_v3_blau/`). Erklärfilm mit gelben Titelkarten und gelbem Konfigurator neu aufgenommen.

## Version 13: Showroom mit allen Referenzen (22.11.2026)
- Knopf „Showroom“ oben rechts auf Startseite, Gerüstarten, Ihr Projekt und Sicherheit (vor „Anfrage“, am Handy neben „Menü“). Öffnet ein Glas Overlay: die Seite dahinter wird weich gezeichnet und abgedunkelt, darüber alle 56 Referenzfotos aus 51 Projekten als Kachelwand mit Filter nach Kategorie, Großansicht mit Blättern (Pfeile, Pfeiltasten, Wischen), Escape schließt, Direktlink `#showroom`, Zurück Taste schließt.
- Vorbild: Showroom von Social Bites. Code in `js/showroom.js` (eigenständig, lädt `js/data.js` nach, wenn die Seite es nicht hat), Stil in `style.css` unter „Showroom“. Seitenverhältnis der Fotos steht in `js/data.js` (Feld `r`).

## Version 12: Ladebildschirm, AVIF Scroll Bilder, leichtere 3D Modelle (22.11.2026)
- Ladebildschirm auf Startseite und 3D Seite (Inline in `index.html` und `geruestarten.html`, Stil in `style.css` unter „Ladebildschirm“): das Neumann Logo zeichnet sich Linie für Linie mit dem Ladefortschritt, der Schriftzug wischt ein, dann gleitet der Bildschirm nach oben weg. Mindestens 1,2 s, beim zweiten Besuch in der Sitzung 0,45 s, Notausgang nach 10 s. Im Filmmodus (`?film`) aus.
- Startseite: Scroll Sequenz als AVIF (`assets/seq/da` Rechner 1920 px, `assets/seq/ma` Handy 1280 px, gebaut mit `../12_Interaktiv/ladezeit/avif_bauen.sh`), 66 MB auf 20 MB bzw. 32 MB auf 9 MB. Alte WebP bleiben als Rückfall für Browser ohne AVIF. Der Ladebildschirm wartet auf Startbild, Tafeln, Verkehr, Schrift und jedes 4. Bild über die ganze Strecke; danach laden der Rest in Scroll Reihenfolge, 3D Szenen, Filmvorschauen und Referenzbilder im Hintergrund.
- 3D Seite: Modelle mit WebP Texturen und Meshopt (`haus` 5,6 auf 1,8 MB, `strasse_park` 7,1 auf 4,1 MB, `gebaeude` 8,7 auf 3,1 MB, Originale in `../08_Blender/web_assets/glb_original/`). Ladebildschirm wartet auf Himmel, Haus, Straße und Gebäude, Autos und Skyline laden danach und blenden weich ein. Das Gerüst baut sich erst nach dem Ladebildschirm auf.
- Gemessen (lokal, gedrosselt): Startseite frei nach 1,75 s (50 Mbit/s Rechner) bzw. 2,1 s (20 Mbit/s Handy), 3D Seite nach 2,8 s bzw. 5,4 s (vorher 4,2 s bzw. 8,9 s mit Ladebildschirm, ohne ihn baute sich die Szene stückweise auf).

## Version 11: Erklärfilm „Gerüstbau erklärt“ auf der Startseite (22.11.2026)
- Neuer Abschnitt `#erklaert` nach dem Drahtmodell: Erklärfilm 1:43 mit Kapiteln (Aufbau, Gerüstarten, Prüfung), die per Klick an die Stelle springen. Film `assets/film/neumann_erklaerfilm.mp4`, Bild `assets/film/erklaerfilm_poster.jpg`. Spielt einer der beiden Filme, pausiert der andere.
- Der Film ist komplett aus dem 3D Konfigurator gerendert: Filmmodus `geruestarten.html?film` (nur zum Aufnehmen, Steuerung `window.NeumannFilm`), Drehplan und Aufnahme in `../13_Erklaerfilm/werkzeuge/` (`plan.mjs`, `aufnahme.mjs`), Schnitt mit Stimme, Musik und Geräuschen in `../13_Erklaerfilm/video/` (HyperFrames, `python3 bauen.py`).
- Konfigurator: Fußspindel jetzt grün (#10b981), damit sie sich von den anderen Bauteilen abhebt.
- Erklärfilm: Anfang neu gesprochen (deutsche Aussprache statt englischem Akzent), Rest der Stimme unverändert.
- Schneller Start der Startseite: Startbild per `preload` mit hoher Priorität, sofort als Hintergrund der Bühne (unscharfer Platzhalter inline in `style.css`, darüber das volle Bild, deckungsgleich mit dem Canvas). Scroll Bilder und Verkehr laden erst nach dem Startbild, three.js (`scene3d.js`) erst kurz vor dem Drahtmodell, Filmvorschauen (`data-poster`, WebP) erst kurz vor dem Film, Videos mit `preload="none"`. Gemessen (lokal, gedrosselt): Startbild bei 9 Mbit/s nach 0,6 s statt 1,9 s, bei 3 Mbit/s nach 1,0 s statt 3,3 s, Platzhalter schon vorher. Messwerkzeug `../13_Erklaerfilm/werkzeuge/ladezeit.mjs`, Bilder in `../12_Interaktiv/ladezeit/`.

## Version 10: Konfigurator in echter Berliner Straße (22.11.2026)
- Umgebung komplett aus Blender (zwei Blender Agenten, je mit gebackener AO auf der zweiten UV):
  - assets/konfig/strasse_park.glb (7,4 MB): Berliner Gehweg, Bordstein, Fahrbahn mit Markierung, Laternen, Park mit Wegen, Brunnen, Bänken, Hecken, eigene Bäume aus Blattkarten. Skripte 08_Blender/umgebung_strasse/.
  - assets/konfig/gebaeude.glb (9,2 MB): Nachbarhäuser rechts, Zeile gegenüber mit Läden, Stadtblöcke. Skript 08_Blender/umgebung_gebaeude/gebaeude.py.
- Himmel: Poly Haven kloppenheim_06_puresky (CC0), gedreht für Streiflicht von links, als Hintergrund und Umgebungslicht (assets/konfig/himmel.webp).
- Autos: volle Earth 3D Modelle (Glas, Innenraum), Fahrspuren mit Abstand zum Parkstreifen, Fahrtrichtung aus den Rädern bestimmt, am Handy weniger Autos.
- Skyline: Fernsehturm und Alexanderplatz aus Earth 3D am Horizont (assets/konfig/skyline/).
- Kameras über der Fahrbahn, beim Herauszoomen steigt die Kamera über die Dächer.

## Version 9: Konfigurator mit detailliertem Haus und Umgebung (22.11.2026)
- assets/konfig/haus.glb: Gründerzeithaus aus Blender (Blender Agent, Skript 08_Blender/haus_web/haus_web.py), echte 3D Fenster, Tür, Stuck, Mansarde, 5,8 MB, 52.000 Dreiecke, Texturen Poly Haven CC0.
- Umgebung im Browser: Sky (three.js), Streiflicht von links mit Schatten, Gehweg, Straße, Rasen, Hecken, Nachbarhäuser, 20 Bäume aus Blattbüscheln (Instanzen), geparkte und fahrende Autos (Earth 3D Modelle, meshopt).
- Neue Vendor Dateien: assets/vendor/jsm (GLTFLoader, BufferGeometryUtils, Sky, meshopt_decoder) für three r160.

## Version 8: drei interaktive Seiten (22.11.2026)
- geruestarten.html: 3D Konfigurator (three.js, js/konfigurator.js) mit sechs Gerüstarten (Fassade, Roll, Hänge, Raum, Treppenturm, Wetterschutzdach), animiertem Aufbau, Röntgenblick mit Bauteil Legende, Explosionsansicht. Gerüste aus echten Maßen (Feld 2,57 m, Lage 2 m, Rohr 48,3 mm).
- projekt.html: Gerüst Rechner (Richtwerte, Anfrage per Mail vorausgefüllt), Foto Vorschau ohne Server (vier Eckpunkte, perspektivische Abbildung, Foto bleibt im Browser), Baustellen Karte Berlin (Bezirksgrenzen CC BY, js/karte_daten.js, Lage der Projekte ungefähr).
- sicherheit.html: Vorher Nachher Regler (eigene Renderings), Sicherheits Check mit neun Punkten, Zähler, Ablauf, Mitgliedschaften.
- Startseite: neue Menüpunkte Gerüstarten, Ihr Projekt, Sicherheit und drei Kacheln nach der Scroll Sequenz.
- Offen vom Kunden: Preise, echte Firmenzahlen, Adressen der Referenzen, Bestätigung der Lastklassen und Sicherheitstexte.

## Version 7: goldenes Licht, Berliner Dächer, volle Höfe (22.11.2026)
- Licht nach Naders Referenzbildern: tiefe goldene Sonne (18 Grad), warme Fassaden, kühle tiefe Schatten.
- Dächer: Berliner Mansarden mit Gauben und dunklem Flachteil, gealterte Ziegel und Schiefer in vielen Varianten, Schornsteinreihen aus Backstein, Dachrinnen, Dachfenster.
- Fassaden in Pastelltönen je Haus (Terrakotta, Lachs, Creme, Mint), Hofbalkone, Erker.
- Höfe und Park: geschnittene Hecken, dichte Büsche, Beete, Sitzgruppen, viele große Hofbäume mit eigenem Grün.
- Fehler behoben: eine alte Dachfunktion hatte die neue überschrieben (keine Gauben, keine Rinnen); Strauchmodelle waren von oben unsichtbar.
- Skripte: 08_Blender/stadt.py, stadt_look.py; Render: render_stadt/alles3.sh, Ordner anflug3, plate3, bg_stadt3, bg_neu_stadt3, fg3, sprites3.

## Version 6: realistischer Look, Sonnenwetter (22.11.2026)
- Stadt neu in Blender Cycles mit Poly Haven Scans: echte Dachziegel und Schiefer mit Rinnen, Gauben und Solarmodulen, Asphalt mit Abrieb, Fassaden in 2048 mit Fensterlaibungen.
- Park mit 3D Gras, Blumen, Hecken, Büschen, Wegen mit Granitkanten, Brunnen und Bänken. Berliner Laternen, Kanaldeckel, Baumscheiben.
- Licht: blauer Himmel (Sky Texture), Sonne 32° von der Seite, AgX Punchy, leichter Dunst und Bloom.
- Alle Bildfolgen (Sturzflug, Gerüstfahrt, Abbau) und die Fahrzeuge der Live-Ansicht neu gerendert. Skripte: `08_Blender/stadt_look.py`, `render_stadt/alles2.sh`.
