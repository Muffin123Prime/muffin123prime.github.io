# Flox (Web)

Statische Version von [devfake/flox](https://github.com/devfake/flox) (MIT) für GitHub Pages.
Die Vue-Oberfläche stammt aus dem Original. Das Laravel-Backend ist durch `app/backend/` ersetzt:

- `http.js` beantwortet die alten API-Routen direkt im Browser
- `library.js` enthält die Logik (Liste, Episoden, Kalender, Backup ...)
- `tmdb.js` fragt The Movie Database ab, der Schlüssel kommt aus dem Browser des Nutzers
- `db.js` speichert in IndexedDB

Bauen: `npm install && npm run build`, danach den Inhalt von `dist/` nach `/flox/` kopieren.

Nicht enthalten, weil dafür ein Server nötig ist: Login, Plex-Webhook, E-Mail-Erinnerungen, File-Parser.
