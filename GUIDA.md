# Guida per aggiornare il sito

I testi e i dati stanno in `data/` e `content/`. Per gli aggiornamenti normali non serve toccare `layouts/` o `assets/css/`.

## Dove si modifica cosa

| Cosa | File |
|---|---|
| Corsi, età, livelli, frequenze, orari | `data/corsi.yaml` |
| Categorie in home | `data/categorie.yaml` |
| Recapiti, social, mappa, orari di segreteria, messaggio WhatsApp | `data/contatti.yaml` |
| Recensioni | `data/recensioni.yaml` |
| Domande frequenti | `data/faq.yaml` |
| "Perché scegliere noi" | `data/punti_forza.yaml` e `data/contatori.yaml` |
| Pagina "La scuola": storia, nome, valori | `content/scuola.md` |
| Insegnanti e direttrice artistica | `data/insegnanti.yaml` |
| Certificazioni | `data/certificazioni.yaml` |
| Testi della hero | `content/_index.md` |
| Titoli e testi delle sezioni | `content/sezioni/` |
| Voci del menu | `hugo.toml` |
| Colori e font | inizio di `assets/css/main.css` |

Ogni file di dati comincia con un commento che spiega i suoi campi.

## Corsi e frequenze

Ogni corso è scritto una volta sola in `data/corsi.yaml`. Da lì si aggiornano scheda, tabella della frequenza, categorie e anteprima.

- **Cambiare la frequenza:** modifica il numero in `volte`, del corso o del singolo livello.
- **Aggiungere gli orari:** scrivi `orari: "Lunedì e mercoledì, 17:00"` nel corso o nel livello.
- **Nascondere un corso:** `visibile: false`.
- **Aggiungere un corso:** copia un blocco esistente e cambia `id`, `nome` e gli altri campi.

I campi che non conosci si tolgono: il sito non mostra nulla al loro posto, oppure invita a chiedere alla scuola.

Se aggiungi o togli un corso, aggiorna anche la prima risposta in `data/faq.yaml`.

## Insegnanti

Un profilo in `data/insegnanti.yaml` appare nella pagina "La scuola" solo con `visibile: true`. Aggiungilo quando la persona ha dato il consenso: il file è pubblico su GitHub anche per i profili nascosti.

Gli anni di insegnamento sono scritti a mano in `data/contatori.yaml` e nella `bio` della direttrice: aggiornali insieme.

## Fotografie

Metti l'originale in `assets/img/foto/`. Hugo crea da solo le versioni leggere, quindi non serve ridimensionarlo.

- **Foto di un corso:** in `data/corsi.yaml` aggiungi `immagine: "nome-file.jpg"` e `immagine_alt: "Descrizione della foto"`. La foto sostituisce il disegno.
- **Foto di una categoria:** gli stessi due campi in `data/categorie.yaml`.
- **Foto di un insegnante o della direttrice:** il campo `immagine` in `data/insegnanti.yaml`.
- **Galleria di saggi e spettacoli:** metti i file in `assets/img/galleria/`. La galleria appare da sola nella pagina "La scuola".
- **Foto della hero:** sostituisci `assets/img/foto/spettacolo.webp` con una foto orizzontale con la parte alta scura, perché lì sfuma nello sfondo.

Pubblica solo foto di cui la scuola ha i diritti e le liberatorie, in particolare per i minori. Il repository è pubblico: anche gli originali sono visibili.

## Vedere il sito in locale

Serve Hugo extended, nella versione indicata in `.github/workflows/deploy.yml`.

```
hugo server
```

Poi apri `http://localhost:1313/scuola-danza/`.

## Pubblicare

Ogni push sul branch `main` pubblica il sito su GitHub Pages. Se la build fallisce, resta online la versione precedente: l'errore si legge nella scheda Actions del repository.

## Regole tecniche

- La Content Security Policy in `layouts/partials/head.html` blocca stili e script scritti dentro l'HTML, e `innerHTML` nel JavaScript. Usa `assets/css/main.css`, `assets/js/main.js` e `textContent`.
- La build controlla i dati: indirizzi solo `https://`, fasce esistenti, `id` dei corsi unici, numero WhatsApp di sole cifre. Se si ferma, il messaggio dice quale file e quale voce correggere.
- Il sito vive nella sottocartella `/scuola-danza/`. Nei template i link interni passano da `relURL` o da `link-interno.html`.
- Se cambia il dominio, aggiorna `baseURL` in `hugo.toml`.
