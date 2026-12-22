# Al Fogolare, sito web

Sito statico: nessun programma da installare, nessuna libreria esterna. Si apre con un doppio clic su `index.html` e si pubblica copiando la cartella così com'è su qualsiasi spazio web (GitHub Pages, Netlify, un hosting tradizionale).

È una **proposta non ancora vista dal locale**. I testi vengono da fonti pubbliche, elencate in fondo.

## Dove si cambiano le cose

| Cosa | File |
| --- | --- |
| Piatti, prezzi, allergeni, foto della carta | `js/dati.js` |
| Orari, ferie, chiusure, recensioni, foto del locale, partita IVA | `js/dati.js` |
| Testi delle sezioni, indirizzo, telefono | `index.html` |
| Colori e caratteri | `css/stile.css`, blocco `:root` in alto |

`js/app.js` contiene il funzionamento: per gli aggiornamenti non serve toccarlo.

Orari e telefono compaiono anche in `index.html` (tabella degli orari, dati per Google in alto, link `tel:`). Se cambiano, aggiornali in entrambi i file.

### Aggiungere un piatto

```js
{ nome: "Nome del piatto", testo: "Descrizione breve.", prezzo: 12,
  etichette: ["carne"], allergeni: [1, 3, 7], nota: "Solo su prenotazione" },
```

Solo `nome` è obbligatorio. I filtri nascono dalle etichette, la legenda degli allergeni compare quando almeno un piatto ne ha. Quando la carta è completa metti `cartaCompleta: true`: cambia l'introduzione e sparisce l'invito a chiedere i prezzi.

### Ferie e chiusure

`ferie: { dal: "07-15", al: "08-26" }` vale ogni anno, estremi compresi. I giorni singoli vanno in `chiusure: ["2027-01-06"]`. Il calendario di Prenota e la scritta "Ora chiuso, riapre..." si regolano da soli. Nei giorni festivi il sito non promette l'apertura: invita a chiamare.

### Le foto

- **Del locale:** aggiungile in `foto` dentro `js/dati.js`. Con almeno tre compare la sezione "Dentro al Fogolare".
- **Della carta:** una per categoria, verticali 4:5 (800 × 1000).
- **Delle sezioni:** sostituisci i file tenendo gli stessi nomi; il numero nel nome è la larghezza in pixel. Per comprimerle in WebP va bene [squoosh.app](https://squoosh.app).
- `img/condivisione.jpg` (1200 × 630) è l'immagine che appare quando si condivide il link.

## Prima di pubblicare

- [ ] Consenso del locale a usare nome, contenuti e recensioni
- [ ] Carta con prezzi e allergeni, poi `cartaCompleta: true`
- [ ] Nomi e ruoli della famiglia: vengono da una guida senza data
- [ ] Orari, ferie e servizi (celiaci, cani, menu su richiesta, parcheggio)
- [ ] Numero civico: Google Maps indica via Revese 29, la guida dell'Accademia 26
- [ ] Foto vere: quelle attuali sono d'atmosfera e non mostrano il locale né i suoi piatti
- [ ] Partita IVA in `partitaIva` e testo privacy verificato dal titolare
- [ ] `bozza: false` in `js/dati.js`
- [ ] In `index.html` togli la riga `noindex` e aggiungi `canonical` e l'indirizzo completo di `og:image`
- [ ] In `robots.txt` cambia `Disallow: /` in `Allow: /`

## Fonti

- [Accademia Italiana della Cucina](https://www.accademiaitalianadellacucina.it/it/ristoranti/ristorante/4369-trattoria-al-fogolare): famiglia, sette generazioni, piatti, vini, posti, servizi, ferie
- [Sluurpy](https://www.sluurpy.it/brendola/ristorante/76440/trattoria-al-fogolare): orari, altri piatti, recensioni
- [Google Maps](https://www.google.com/maps?cid=13975846085538934707): indirizzo, telefono, voto (4,7 a dicembre 2026)

Le foto vengono da Pexels, che ne permette l'uso gratuito; i collegamenti sono in "Crediti delle foto", a fondo pagina. I caratteri Elsie Swash Caps e Alegreya Sans hanno licenza OFL (testi in `font/`).
