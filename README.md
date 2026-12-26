# TouchpadSlider

Sito web in italiano che trasforma i bordi del touchpad in tre cursori: volume a destra, luminosità a sinistra, avanti/indietro dei video in basso.

**Sito online:** https://matthiasdantone-3DS.github.io/TouchpadSlider/

## Cosa contiene

- `index.html` — la pagina: introduzione, prova interattiva, passi per farlo sul computer.
- `styles.css` — lo stile, adattato anche al telefono.
- `app.js` — la logica dei tre cursori, del video e delle barre.

## Cosa è vero e cosa è una simulazione

Nel browser è una simulazione. Una pagina web non può cambiare il volume o la luminosità del sistema.
Nella prova, però, i cursori funzionano davvero:

- il bordo destro cambia il volume del video incorporato;
- il bordo sinistro cambia la luminosità della pagina (filtro CSS su tutta la pagina);
- il bordo inferiore sposta avanti e indietro un video vero (il trailer di Sintel).

Si usano con il mouse o con il dito. Si trascina dentro una delle tre zone colorate dell'area touchpad.
Le tre barre sotto il video fanno la stessa cosa e funzionano anche con la tastiera.

## Come funziona

Apri `index.html` in un browser. Non servono installazioni, build o chiavi.
Il video di prova viene caricato da un indirizzo esterno (W3C).

## Sicurezza

- Nessuna chiave, password o segreto nel codice del browser.
- Nessun dato viene inviato o salvato.
- Nessuna libreria esterna.

## Pubblicazione

Il sito è pubblicato con GitHub Pages dal ramo `main`, cartella principale.
