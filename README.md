# Kochbuch

Rezept-App für zwei: 70 Rezepte, anpassbare Portionen, Kochplan mit Timern, Einkaufsliste und Kalorienrechner.
Läuft als statische Seite über GitHub Pages. Login und Daten liegen in Firebase.

## Einrichten

**1. Firebase-Projekt** auf https://console.firebase.google.com anlegen, Tarif „Spark“ (kostenlos). Google Analytics wird nicht gebraucht.

**2. Login:** Unter *Authentication* die Methode *E-Mail/Passwort* aktivieren. Unter *Users* zwei Nutzer anlegen.
Unter *Settings > User actions* das eigenständige Registrieren ausschalten.

**3. Datenbank:** *Firestore Database* anlegen, Produktionsmodus, Standort in der EU (z. B. `europe-west3`, Frankfurt).
Unter *Regeln* den Inhalt von `firestore.rules` einfügen und veröffentlichen.

**4. Freischalten:** In Firestore die Sammlung `mitglieder` anlegen, je Nutzer ein Dokument. Dokument-ID ist die Nutzer-UID aus *Authentication*.

| Feld | Typ | Wert |
|---|---|---|
| `name` | string | Vorname |
| `platz` | string | `L` für die erste, `Y` für die zweite Person |

**5. Verbinden:** *Projekteinstellungen > Meine Apps > Web-App* anlegen und die Werte in `config.js` eintragen. Danach `npm run build`.

**6. GitHub Pages:** *Settings > Pages > Deploy from a branch*, Branch `main`, Ordner `/ (root)`.
Die Adresse `<name>.github.io` in Firebase unter *Authentication > Settings > Authorized domains* eintragen.

## Entwickeln

- `npm install`, dann `npm run build` nach jeder Änderung (bündelt Firebase, erneuert die Offline-Version)
- `npm test` prüft alle Rezepte sowie Login, Synchronisierung und Zugriffsregeln im Firebase-Emulator (braucht Java und Playwright)
- Rezepte stehen in `recipes.js`, Lebensmittel in `foods.js`

## Wer sieht was

Code und Rezepte sind öffentlich. Einkaufsliste und kcal-Ziele sehen nur die zwei Mitglieder. Gewicht und Favoriten sieht nur die jeweilige Person.
