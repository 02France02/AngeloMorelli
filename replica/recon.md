# Recon map — vincenzomarino.it → sito Angelo Morelli

Approccio clean-room: si studiano struttura e pattern UX di un sito pubblico di agente immobiliare. Testi, foto e brand (CENTURY 21 Heritage) del riferimento **non** vengono riusati. Il sito di Angelo è una versione moderna con i suoi dati.

## 1. Scope
- **App/piattaforma:** sito web vetrina one-page di un agente immobiliare (Valle d'Itria, Puglia).
- **Slice:** core loop = visitatore → capisce chi è l'agente → sceglie un percorso (vendere/acquistare/valutare) → contatta (telefono, WhatsApp, email, form).
- **Per chi:** Angelo Morelli, agente immobiliare, Brindisi. Tono elegante e istituzionale.

## 2. Fonti
| fonte | URL | cosa dà |
| --- | --- | --- |
| Sito di riferimento | https://www.vincenzomarino.it/ | struttura sezioni, CTA, form, bottom-bar mobile, banner cookie |
| Profilo RealAdvisor di Angelo | https://realadvisor.it/it/agenti-immobiliari/agente-angelo-morelli | 3 recensioni reali, 5,0/5, 19 anni, 9 venduti in 24 mesi, prezzo mediano 250k |
| Materiali forniti dal cliente | chat | logo, ritratto, foto consulenza, foto ufficio, mappa di riferimento |

Screenshot di riferimento (mai pubblicati): `replica/screens/S01-home-desktop-fold.png`, `S01-home-desktop-full.png`, `S01-home-mobile-fold.png`.

## 3. Screen inventory
Il riferimento è una singola pagina con sezioni; ogni sezione è trattata come schermata.

| ID | schermata | come ci si arriva | scopo | componenti | stati visti |
| --- | --- | --- | --- | --- | --- |
| S01 | Hero | `/` | posizionamento + CTA | header sticky, eyebrow, H1, sottotitolo, 2 CTA, ritratto, claim | desktop, mobile |
| S02 | Chi sono | `#chi-sono` | fiducia, storia personale | titolo, testo lungo, badge REA/CCIAA | — |
| S03 | Come posso aiutarti | `#vendere` area | smistare l'intento | 4 card numerate con CTA (Vendere/Acquistare/Valutare/Parliamone) | — |
| S04 | Storie di successo | `#successi` | prova sociale | placeholder vuoto ("contattami") | **vuoto** (debole) |
| S05 | Immobili in evidenza | `#immobili` | vetrina immobili | placeholder vuoto | **vuoto** (debole) |
| S06 | Per chi vende | `#vendere` | processo di vendita | 3 step + CTA valutazione | sfondo chiaro |
| S07 | Per chi acquista | `#acquistare` | processo di acquisto | 4 step + CTA | sfondo scuro |
| S08 | Il mio territorio | `#territorio` | zone servite | testo, foto, chip città per provincia | — |
| S09 | Il metodo | — | 4 passi | 4 colonne numerate | — |
| S10 | Appartenenza al brand | `#heritage` | credibilità franchising | logo brand, CTA esterna | — |
| S11 | Recensioni | `#recensioni` | prova sociale | widget esterno (vuoto senza consenso) | **vuoto** |
| S12 | Contatti | `#contatti` | conversione | 3 pulsanti (Chiama/WhatsApp/Email) + form 7 campi | validazione, motivo preselezionato via `?ha_reason=` |
| S13 | Cookie banner | primo accesso | consenso | modale con Necessari/Servizi esterni | aperto |
| S14 | Bottom-bar mobile | mobile, sempre | azione rapida | Chiama / WhatsApp / Email | — |

## 4. Flussi
```
F01 Visitatore vuole vendere
    S01 hero -> CTA "Parliamo del tuo immobile" -> S12 form (motivo "Voglio vendere" preselezionato) -> invio
    edge: campi obbligatori mancanti, telefono senza prefisso internazionale, privacy non spuntata
F02 Visitatore cerca casa
    S03 card "Sto cercando casa" -> S12 (motivo acquisto) -> invio
F03 Contatto immediato
    qualunque schermata -> S14 / pulsanti S12 -> telefonata o WhatsApp (2 click)
F04 Esplorazione di fiducia
    S01 -> S02 chi sono -> S08 territorio -> S11 recensioni -> S12
```
Percorso felice più corto: **2 click** (hero → form precompilato → invia); telefono: **1 click** su mobile.

## 5. Componenti
Header sticky + menu (9 voci, hamburger su mobile) · eyebrow + titolo sezione · card numerata · pulsante primario scuro con freccia ↗ · pulsante secondario outline · chip città · colonna step numerati · form (input, select, textarea, checkbox privacy) · banner cookie modale · bottom-bar mobile.

## 6. Modello dati inferito
Sito statico, nessun backend visibile.
```
RichiestaContatto  nome, cognome, email, telefono, motivo (vendere|acquistare|valutazione|info immobile|altro), messaggio, consenso_privacy
                   evidenza: S12 · confidenza: alta
Zona               nome, provincia            evidenza: S08 · confidenza: alta
Recensione         autore, testo, voto, fonte evidenza: S11 · confidenza: media
Immobile           (previsto ma vuoto)        evidenza: S05 · confidenza: bassa
```

## 7. Cosa migliorare rispetto al riferimento
- Sezioni vuote (successi, immobili, recensioni): sostituire con contenuti reali (3 recensioni RealAdvisor, dati vendita).
- Aggiungere **mappa interattiva** delle zone al posto dei soli chip.
- Gerarchia visiva più premium: serif editoriale, palette oro/nero/avorio dal logo, foto reali, contatori animati.
- Form senza backend → invio via WhatsApp/mailto con testo precompilato.
- Niente dipendenza da marchio di franchising: identità personale "Soluzioni Immobiliari".

## 8. Non clonabile / escluso
- Testi, foto, logo e claim del riferimento (proprietà dell'autore e del brand CENTURY 21 Heritage).
- Widget AgentPricing / recensioni esterne del riferimento (servizi di terzi con licenza).
- Numeri REA/P.IVA di Angelo: **da inserire**, non inventati.
- Link social: placeholder (`#`) finché Angelo non fornisce i profili.

## 9. Dimensione
S (un fine settimana): 1 pagina, ~10 sezioni, 1 flusso di conversione, 4 entità semplici. Parti più difficili: (1) mappa interattiva Leaflet con lista sincronizzata, (2) form senza backend (WhatsApp/mailto), (3) resa premium coerente su mobile. Prossimo passo: `/replica-architect` (qui fuso nella build statica).
