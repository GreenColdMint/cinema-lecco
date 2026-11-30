# Cinema a Lecco

Sito statico con i film della settimana nei cinema di Lecco, dintorni e lungo la SS36.
Pubblicato con GitHub Pages. Nessun server, nessun account necessario per chi lo apre.

## File

- `index.html` – la pagina (grafica, filtri, viste Calendario e Film, schede). Non va modificata per l'aggiornamento settimanale.
- `data.js` – i dati della settimana. **È l'unico file da aggiornare ogni lunedì.**

## Formato di `data.js`

```js
window.CINEMA_DATA = {
  "updated": "lunedì 30 novembre 2026",
  "ratingsDate": "30 novembre 2026",
  "note": "frase libera (es. sale che non hanno ancora pubblicato il weekend)",
  "noneFound": [{ "place": "Lecco", "text": "sale senza programmazione trovata" }],
  "RELEASES": { "2026-12-03": "Escono oggi in Italia: ..." },
  "SALE": {
    "aq": { "url": "sito ufficiale", "n": "Nuovo Aquilone", "town": "Lecco", "km": 0, "min": 5,
            "q": "testo per Google Maps", "c": "--aq", "price": "€5–7 (facoltativo)" }
  },
  "FILMS": {
    "whn": { "t": "Wild Horse Nine", "g": "Commedia nera", "dur": 118, "dir": "Martin McDonagh",
             "cast": "...", "paese": "USA/UK 2026", "uscita": "2026-11-06 (facoltativo, data uscita in Italia)",
             "syn": "trama scritta con parole proprie, 2-3 frasi",
             "lb": 4.14, "slug": "wild-horse-nine",
             "fest": [{ "e": "Venezia 2026", "t": "In concorso" }, { "e": "Cannes 2026", "t": "Grand Prix", "win": true }],
             "vo": false, "kid": false }
  },
  "SHOWS": [
    { "d": "2026-11-30", "t": "21:00", "f": "whn", "s": "pa", "tags": ["cf"], "note": "facoltativa" }
  ]
};
```

Note:
- Le date vanno da oggi fino a quanto è noto (anche settimane o mesi avanti, es. rassegne). La pagina nasconde da sola le date passate e calcola "Questa settimana", "Weekend", "Prossimi 30 giorni" rispetto al giorno in cui la si apre.
- `d: null` = giorno non indicato dalla sala (va in "Giorno non indicato").
- `tags`: `cf` cineforum, `rass` rassegna d'autore, `cm` CineMinimo, `spec` evento speciale, `vo` lingua originale, `kid` per bambini, `last` ultimi giorni, `chk` da verificare.
- Il badge "Novità" si calcola da solo da `uscita` (uscito da meno di 14 giorni).
- Colori sale disponibili (`c`): `--aq --pa --ca --ga --cs --ol --me --ti`.
- `lb` = voto medio Letterboxd su 5 (null se non c'è). `slug` = parte finale dell'indirizzo letterboxd.com/film/<slug>/.
- Mai copiare locandine o loghi: le copertine sono illustrazioni generate dalla pagina.

## Locandine (TMDB)

- `scripts/posters.mjs` cerca su TMDB i film di `data.js` che non hanno ancora `poster` e aggiunge `poster`, `backdrop` e `tmdb` (id).
- Gira da solo con GitHub Actions (`.github/workflows/posters.yml`) ogni volta che `data.js` cambia, oppure a mano dalla scheda **Actions → Locandine TMDB → Run workflow**.
- Il token TMDB sta **solo** nel segreto `TMDB_TOKEN` del progetto (Settings → Secrets and variables → Actions). Non va mai scritto nei file.
- Per correggere una locandina sbagliata: in `data.js` metti `"tmdb": <id giusto>` e togli `poster`; per non mostrarla: `"poster": false`.
- Campo facoltativo `ot` = titolo originale, aiuta la ricerca.
- Il sito mostra la frase richiesta da TMDB: usa le loro API ma non è approvato né certificato da TMDB.
