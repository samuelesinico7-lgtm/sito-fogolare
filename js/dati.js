/* =====================================================================
   AL FOGOLARE: i contenuti che cambiano
   ---------------------------------------------------------------------
   Questo è l'unico file da toccare per aggiornare carta, orari, ferie,
   recensioni e fotografie. Regole:
   - i testi stanno tra virgolette "così" e ogni riga finisce con una virgola
   - un prezzo è un numero (12 oppure 9.5); se manca, non compare
   Indirizzo e telefono si trovano anche in index.html (cerca "400686").
   ===================================================================== */
window.FOGOLARE = {

  /* true  = compare la nota "Bozza" a fondo pagina
     false = sito pronto per il pubblico */
  bozza: true,

  telefono: "+390444400686",
  telefonoLeggibile: "0444 400686",
  partitaIva: "",

  /* ---------- ORARI ----------
     0 = domenica, 1 = lunedì ... 6 = sabato. Un giorno che manca è di chiusura.
     Fonte: Sluurpy, coerente con Google Maps e con la guida dell'Accademia. */
  orari: {
    0: { pranzo: ["12:00", "15:00"] },
    2: { cena: ["19:30", "23:00"] },
    3: { cena: ["19:30", "23:00"] },
    4: { cena: ["19:30", "23:00"] },
    5: { pranzo: ["12:00", "15:00"], cena: ["19:30", "23:00"] },
    6: { pranzo: ["12:00", "15:00"], cena: ["19:30", "23:00"] }
  },

  /* Ferie di ogni anno, estremi compresi (mese-giorno).
     Fonte: guida dell'Accademia Italiana della Cucina. Da confermare ogni anno. */
  ferie: { dal: "07-15", al: "08-26" },

  /* Altri giorni di chiusura, per esempio ["2027-01-06"] */
  chiusure: [],

  /* ---------- CARTA ----------
     cartaCompleta: false = la pagina dice che la carta intera è a tavola.
     Mettilo a true quando ci sono tutti i piatti con i prezzi.

     Un piatto completo si scrive così:
     { nome: "Tagliatelle con i fegatini", testo: "Descrizione breve.", prezzo: 12,
       etichette: ["carne"], allergeni: [1, 3], nota: "Tranne in estate" }

     Solo nome è obbligatorio. Ogni categoria ha una foto (foto e alt), verticale 4:5:
     quelle di adesso sono d'atmosfera, da sostituire con i piatti veri. I filtri nascono dalle etichette; la legenda degli
     allergeni compare quando almeno un piatto ne ha.
     fonte è un promemoria per chi aggiorna: nel sito non compare.
       A = guida dell'Accademia Italiana della Cucina
       S = piatti segnalati dai clienti su Sluurpy */
  cartaCompleta: false,

  carta: [
    {
      id: "primi", nome: "Primi",
      foto: "img/carta-primi.webp", alt: "Tortellini crudi appena chiusi",
      piatti: [
        { nome: "Risotto al tarassaco", testo: "Il piatto da non perdere, secondo l’Accademia Italiana della Cucina.", fonte: "A" },
        { nome: "Tortellini in brodo", etichette: ["carne"], fonte: "A" },
        { nome: "Tagliatelle con i fegatini", etichette: ["carne"], fonte: "A" },
        { nome: "Risotto con scampi, canestrelli e lime", etichette: ["pesce"], fonte: "A" },
        { nome: "Gnocchi di ricotta al tartufo nero", fonte: "S" }
      ]
    },
    {
      id: "carne", nome: "Carne",
      foto: "img/carta-carne.webp", alt: "Un filetto al sangue tagliato a fette, su una tovaglia a quadri",
      piatti: [
        { nome: "Costata di manzo cruda", etichette: ["carne"], fonte: "A" },
        { nome: "Tagliata di manzo cruda", testo: "Sale e pepe.", etichette: ["carne"], fonte: "A, S" },
        { nome: "Sottofiletto alla Cesare", testo: "Scamone di manzo alla brace.", etichette: ["carne"], fonte: "A" },
        { nome: "Tagliata alla griglia", etichette: ["carne"], fonte: "S" }
      ]
    },
    {
      id: "pesce", nome: "Pesce",
      foto: "img/carta-pesce.webp", alt: "Un vassoio di crudo con ostriche, gamberi rossi e scampi",
      piatti: [
        { nome: "Scampi alla catalana", etichette: ["pesce"], fonte: "A" },
        { nome: "Insalata di salmone con arancio", etichette: ["pesce"], fonte: "A" },
        { nome: "Bacalà alla vicentina", nota: "Tranne in estate", etichette: ["pesce"], fonte: "A" },
        { nome: "Fantasia di crudo", testo: "Gamberi.", etichette: ["pesce"], fonte: "S" },
        { nome: "Ostriche", etichette: ["pesce"], fonte: "S" }
      ]
    },
    {
      id: "dolci", nome: "Dolci",
      foto: "img/carta-dolci.webp", alt: "Una porzione di tiramisù spolverata di cacao",
      piatti: [
        { nome: "Millefoglie", fonte: "S" },
        { nome: "Tiramisù", fonte: "S" }
      ]
    },
    {
      id: "vini", nome: "Vini",
      foto: "img/carta-vini.webp", alt: "File di bottiglie di vino in cantina",
      testo: "Duecento etichette italiane, scelte da Marco. Chiedi a lui cosa aprire.",
      piatti: []
    }
  ],

  /* I quattordici allergeni di legge, richiamati per numero */
  allergeni: { 1: "Glutine", 2: "Crostacei", 3: "Uova", 4: "Pesce", 5: "Arachidi", 6: "Soia", 7: "Latte", 8: "Frutta a guscio", 9: "Sedano", 10: "Senape", 11: "Sesamo", 12: "Solfiti", 13: "Lupini", 14: "Molluschi" },

  /* ---------- RECENSIONI ----------
     Riportate come sono state scritte. Non correggerle e non inventarne. */
  recensioni: [
    { testo: "Ambiente raffinato, cibo ottimo, servizio impeccabile. Qualità prezzo ottima. Bravi. Un posto in cui ci si sente coccolati.", autore: "I & M", quando: "febbraio 2023" },
    { testo: "Posto ottimo per carne e pesce di qualità! Lo chef è molto gentile e molto socievole. A fine cena si è intrattenuto in una simpatica conversazione per illustrarci luogo di provenienza della carne e per raccontarci il suo percorso lavorativo, dettagli che ti fanno sentire assolutamente non solo cliente ma gradito ospite.", taglio: true, autore: "Massimo", quando: "febbraio 2023" },
    { testo: "La raffinatezza condita da un'attenzione ed una dedizione rare e gradevoli.", taglio: true, autore: "Mary4ever", quando: "giugno 2023" },
    { testo: "Locale particolare e piacevole. Dolci \"espressi\" molto consigliati", taglio: true, autore: "Matilde", quando: "giugno 2023" }
  ],

  /* ---------- FOTOGRAFIE DEL LOCALE ----------
     Con almeno tre foto compare da sola la sezione "Dentro al Fogolare".
     { foto: "img/sala.webp", alt: "La sala con i tavoli apparecchiati" } */
  foto: []
};
