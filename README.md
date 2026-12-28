# Kochbuch

Rezept-App für eine Person oder zwei verbundene: 70 Rezepte, anpassbare Portionen, Kochplan mit Timern, Einkaufsliste, Kalorienrechner, Tagebuch, Statistik, Barcode-Scanner und eigene Rezepte.
Läuft als statische Seite über GitHub Pages. Login und Daten liegen in Firebase.

## Einrichten

**1. Firebase-Projekt** auf https://console.firebase.google.com anlegen, Tarif „Spark“ (kostenlos). Google Analytics wird nicht gebraucht.

**2. Login:** Unter *Authentication* die Methode *E-Mail/Passwort* aktivieren. Unter *Users* zwei Nutzer anlegen.
Unter *Settings > User actions* das eigenständige Registrieren ausschalten.

**3. Datenbank:** *Firestore Database* anlegen, Produktionsmodus, Standort in der EU (z. B. `europe-west3`, Frankfurt).
Unter *Regeln* den Inhalt von `firestore.rules` einfügen und veröffentlichen.

**4. Freischalten:** In Firestore die Sammlung `mitglieder` anlegen, je Person ein Dokument. Dokument-ID ist die Nutzer-UID aus *Authentication*, einziges Feld ist `name` (string) mit dem Vornamen.

Jede weitere Person: Nutzer unter *Authentication* anlegen, dann das Dokument in `mitglieder`. Sie ist unabhängig von allen anderen und kann sich in der App unter ihrem Namen mit genau einer Person verbinden. (Das Feld `platz` haben nur die ersten zwei Konten aus der Zeit davor. Bei neuen Konten weglassen.)

**5. Verbinden:** *Projekteinstellungen > Meine Apps > Web-App* anlegen und die Werte in `config.js` eintragen. Danach `npm run build`.

**6. GitHub Pages:** *Settings > Pages > Deploy from a branch*, Branch `main`, Ordner `/ (root)`.
Die Adresse `<name>.github.io` in Firebase unter *Authentication > Settings > Authorized domains* eintragen.

## Entwickeln

- `npm install`, dann `npm run build` nach jeder Änderung (bündelt Firebase, erneuert die Offline-Version)
- `npm test` prüft alle Rezepte sowie Login, Synchronisierung und Zugriffsregeln im Firebase-Emulator (braucht Java und Playwright)
- Rezepte stehen in `recipes.js`, Zutaten in `foods.js`, Lebensmittel fürs Tagebuch in `alltag.js`

## Wer sieht was

Code und Rezepte sind öffentlich. kcal-Ziele und eigene Rezepte sieht außer einem selbst nur die Person, mit der man sich verbunden hat, beide müssen zustimmen. Die Vornamen aller Mitglieder sind für Mitglieder sichtbar. Einkaufsliste, Tagebuch, Statistik, eigene Lebensmittel, Gewicht und Favoriten sieht in der App nur die jeweilige Person. Wer das Firebase-Projekt verwaltet, kann technisch alle Daten einsehen.

Produktdaten kommen von [Open Food Facts](https://de.openfoodfacts.org) (ODbL). Barcodes und Suchwörter gehen dafür an Open Food Facts, das Kamerabild bleibt auf dem Gerät.
