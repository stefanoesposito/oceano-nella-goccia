# L'Oceano nella Goccia

*Gocce di saggezza universale che svelano oceani sconfinati…*

Oltre 800 citazioni spirituali e filosofiche raccolte da **NowHere** (Stefano Esposito) a partire dal 1999, rinate in un oceano notturno in 3D. La prima versione del sito era su GeoCities (2007–2009).

Una goccia di luce cade nel mare e da ogni increspatura affiora un pensiero.

## Funzioni

- Oceano 3D con [three.js](https://threejs.org): onde, increspature, plancton luminoso, luna e stelle
- **Un'altra goccia**: la goccia cade e affiora una nuova citazione
- **NowHere**: solo i pensieri originali di NowHere
- **Archivio** con ricerca per parola o autore
- **Reel**: video verticale 1080×1920 (15–60 s) da condividere su storie e reel; il testo lungo scorre come titoli di coda
- Una pagina statica per ogni goccia e per ogni autore, con meta tag e dati strutturati (`Quotation`)

## URL

| Percorso | Contenuto |
| --- | --- |
| `/` | L'oceano, con una goccia a caso |
| `/goccia/` | Tutti gli autori |
| `/goccia/<autore>/` | Tutte le gocce di un autore |
| `/goccia/<autore>/<prime-parole>-<id>/` | Una goccia |
| `/g/<id>/` | Link corto, rimanda alla goccia |

L'`id` di ogni goccia è permanente: non cambia anche se si corregge il testo o l'autore.

## Sviluppo

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # sito statico in dist/
```

Stack: [Astro](https://astro.build) (output statico) + three.js + JavaScript vanilla. Font: Cormorant Garamond (self-hosted con Fontsource).

## Struttura

```
src/
  data/quotes.json        le gocce: id, autore (a), slug autore (as), fonte (f), testo (t), slug (s)
  components/Ocean.astro  la scena e l'interfaccia
  scripts/sea.js          oceano 3D (three.js)
  scripts/app.js          citazioni, archivio, navigazione, reel
  pages/                  home, gocce, autori, link corti, quotes.json
```

## Deploy

Cloudflare Pages: framework preset Astro, build command `npm run build`, output directory `dist`. Online su https://oceano-nella-goccia.pages.dev

---

Webmaster: Stefano Esposito (NowHere) · dal 1999
