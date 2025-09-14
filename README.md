# Guerra Cognitiva Italia 2030 – Dashboard Audit GMA

Questa dashboard interattiva utilizza l’**Analisi Morfologica Generale** (*General Morphological Analysis*, GMA) per esplorare e confrontare diversi scenari di “guerra cognitiva” attraverso una serie di parametri e indicatori.

## Cos’è la GMA

La GMA è un metodo di problem structuring e modellazione di scenari sviluppato dallo studioso svedese **Tom Ritchey**, che riprende e amplia i lavori pionieristici di Fritz Zwicky. Ritchey descrive la GMA come un procedimento per **strutturare uno spazio concettuale di problemi (morfospazio)** e, tramite una combinatoria esistenziale, **sintetizzare lo spazio delle possibili soluzioni**【85164070282405†L14-L23】.  In altre parole, la GMA permette di mappare tutte le combinazioni logiche dei parametri di un problema complesso e di confrontare i diversi “scenari” risultanti.  Questo approccio trova applicazione in numerosi ambiti, tra cui la pianificazione di scenari strategici e la gestione del rischio.

> **Ritchey sottolinea che la GMA è comparabile ad altre tecniche di modellazione scientifica** e fornisce un quadro teorico e metodologico per costruire e analizzare scenari alternativi【85164070282405†L14-L24】.  Una descrizione completa della metodologia è riportata nel suo articolo *General Morphological Analysis as a basic scientific modelling method* (Technological Forecasting & Social Change, 2018).

## Contenuto del pacchetto

Il repository contiene i file HTML, CSS e JavaScript della dashboard e i dataset CSV necessari per generare tabelle e grafici:

- `index.html` – struttura della dashboard e definizione delle schede.
- `assets/css/style.css` – stili per il layout responsive e l’aspetto delle tabelle e dei grafici.
- `assets/js/app.js` – logica di caricamento dei dati (via [PapaParse](https://www.papaparse.com/)), generazione delle tabelle (con [DataTables](https://datatables.net/)) e dei grafici radar (con [Plotly](https://plotly.com/javascript/)).
- `data/csv/*.csv` – dati derivati dall’analisi GMA: parametri e stati, regole CCA, KPI, robustezza degli scenari, rischi e un campione di configurazioni plausibili.

Per visualizzare la dashboard è consigliabile eseguire un piccolo server HTTP locale (ad esempio `python -m http.server`) e aprire il file `index.html` dal browser all’indirizzo `http://localhost:PORT/index.html`. Il caricamento diretto tramite protocollo `file:///` potrebbe impedire agli script di accedere ai file CSV per motivi di sicurezza.

## Riferimenti

- Ritchey, T. (2018). *General Morphological Analysis as a Basic Scientific Modelling Method*. Technological Forecasting & Social Change, 126, 81–91【85164070282405†L14-L23】.  
  Disponibile online: <https://www.swemorph.com/pdf/tfsc-gma-basic.pdf>.
## Come avviare (locale)

1. Avvia un server statico nella cartella del progetto:
   ```bash
   python -m http.server
   ```
2. Apri il browser su http://localhost:8000/

## Pubblicazione su GitHub Pages

- Abilita **Settings → Pages** sul branch `main` (cartella root) **oppure** mantieni questa root e il workflow `.github/workflows/pages.yml` pubblicherà automaticamente ad ogni push.

## Licenze

- **Codice**: vedi `LICENSE` (MIT)
- **Dati e testi**: vedi `LICENSE-data.md` (CC BY 4.0)
