# Piano dettagliato: schemi Mongoose e seed idempotente

## Obiettivo

Rendere riproducibile e verificabile il data tier di OctoFit Tracker mantenendo
i contratti esistenti. Il piano parte dalla baseline attuale, nella quale gli
schemi e il seed sono già implementati e `npm run test:data
--prefix octofit-tracker/backend` passa con 5 test su 5.

Il lavoro futuro è organizzato in piccoli prompt Copilot. Ogni step modifica
una sola entità e una sola capability del seed, senza intervenire su API,
servizi, route o frontend. Dopo ogni step deve essere eseguito l’intero data
test command; non si passa allo step successivo se la suite non è verde.

## Regole invarianti

- Mantenere i nomi e i tipi pubblici dei campi già definiti.
- Conservare i riferimenti Mongoose `User.team`, `Team.members`,
  `Activity.user` e `Activity.team`.
- Usare la configurazione database condivisa e non introdurre connessioni
  hard-coded.
- Non cancellare collezioni o record non posseduti dal seed.
- Usare filtri di upsert basati su fixture key stabili, mai su `_id` generati
  casualmente a ogni esecuzione.
- Usare `$set` per i campi posseduti dal fixture e `$addToSet` per membership,
  così il seed è ripetibile senza duplicazioni.
- Eseguire il test dopo ogni capability:

  ```bash
  npm run test:data --prefix octofit-tracker/backend
  ```

- Non modificare API, servizi Express, route o file React durante questo
  piano.

## Fixture keys stabili

Definire o documentare questi identificatori logici prima di cambiare i dati:

| Entità | Fixture key | Motivazione |
|---|---|---|
| Team | `name` | È il nome stabile del team demo e viene usato per il lookup. |
| User | `email` | È un identificatore naturale già usato dalle suggestions. |
| Activity | `user + team + type + occurredAt` | Permette di distinguere attività demo senza dipendere da `_id`. |
| Workout | `title` | Il titolo identifica le workout fixture (`Intervals`, `Strength Circuit`). |

Le chiavi vanno mantenute costanti tra esecuzioni e test. Se una fixture
richiede un nuovo record, aggiungere una nuova chiave esplicita invece di
allargare una query ambigua.

## Ordine di implementazione

### Step 1 — Entità Team: schema e capability di team fixture

**Obiettivo**: rendere autosufficiente la definizione e il seed dei team demo,
senza introdurre utenti o attività nello stesso prompt.

**Prompt Copilot**

> Lavora solo su `octofit-tracker/backend/src/models/Team.ts`,
> `octofit-tracker/backend/src/scripts/seed.ts` e sui test data necessari per
> la capability Team. Mantieni `name`, `mascot` e `members` con i tipi
> contrattuali; rendi `name` e `mascot` obbligatori, conserva `members` come
> array di ObjectId verso `User` con default `[]`, e mantieni trim sui testi.
> Per il seed, usa `name` come fixture key e crea/aggiorna solo i team demo
> `Octocats` e `Robocats` con `findOneAndUpdate(..., { upsert: true })`.
> Aggiorna solo i campi posseduti dal fixture, non cancellare altri team e non
> aggiungere utenti o attività in questo step. Esegui
> `npm run test:data --prefix octofit-tracker/backend` e riporta il risultato.

**Verifiche**

1. `new Team({}).validateSync()` segnala `name` e `mascot`.
2. Un team valido senza `members` riceve un array vuoto.
3. Un team con ObjectId members conserva i riferimenti.
4. Un team non-demo preesistente resta presente dopo il seed.
5. Una seconda esecuzione non aumenta il conteggio dei team demo.
6. La suite data-tier passa prima di procedere.

**Limite dello step**: nessun modello User/Activity/Workout e nessuna modifica
a servizi o route.

### Step 2 — Entità User: schema e capability di user fixture

**Obiettivo**: rendere validi gli utenti demo e gestire la loro appartenenza
senza duplicare utenti o lasciare membership obsolete.

**Prompt Copilot**

> Lavora solo su `octofit-tracker/backend/src/models/User.ts`,
> `octofit-tracker/backend/src/scripts/seed.ts` e sui test data necessari per
> la capability User. Mantieni `name`, `email`, `team` e `fitnessGoal`;
> rendi obbligatori `name`, `email` e `fitnessGoal`, conserva `team` come
> ObjectId opzionale verso `Team` e usa trim sui testi. Per il seed, usa
> `email` come fixture key per `mona@example.com` e `hubot@example.com`;
> aggiorna i campi demo con upsert e aggiungi l’utente al nuovo team con
> `$addToSet`. Se l’utente esiste già con un team diverso, rimuovi il suo
> ObjectId dal precedente team con `$pull` prima di assegnare il nuovo team.
> Non cancellare utenti o team non-demo. Esegui la suite data-tier completa.

**Verifiche**

1. Un User vuoto fallisce per `name`, `email` e `fitnessGoal`.
2. Un User valido conserva il riferimento `team`.
3. Il seed crea o aggiorna Mona e Hubot una sola volta.
4. La membership del nuovo team contiene l’utente senza duplicati.
5. Una membership precedente dell’utente viene riconciliata.
6. Un utente sentinel non-demo resta intatto.
7. La suite data-tier passa prima di procedere.

**Limite dello step**: non creare Activity o Workout; l’unico aggiornamento
alla capability Team è la riconciliazione membership necessaria per l’utente.

### Step 3 — Entità Activity: schema e capability di activity fixture

**Obiettivo**: garantire che le attività demo siano valide, identificabili e
idempotenti senza alterare attività applicative già presenti.

**Prompt Copilot**

> Lavora solo su `octofit-tracker/backend/src/models/Activity.ts`,
> `octofit-tracker/backend/src/scripts/seed.ts` e sui test data necessari per
> la capability Activity. Mantieni i riferimenti obbligatori `user` e `team`,
> il `type` testuale, `minutes`, `points` e `occurredAt`; rendi obbligatori i
> campi contrattuali, usa `min: 1` per minutes e `min: 0` per points, e trim
> sul type. Per il seed, usa la chiave composta
> `user + team + type + occurredAt` per le attività Mona/run e Hubot/cycle;
> usa `updateOne` con `$set` e `upsert: true`. Non usare `deleteMany`, non
> rigenerare `_id`, e non modificare attività non-demo. Esegui la suite
> `npm run test:data --prefix octofit-tracker/backend`.

**Verifiche**

1. Un Activity vuoto segnala tutti i campi obbligatori contrattuali.
2. Minutes zero/negativi non passano la validazione.
3. Points negativi non passano la validazione.
4. Le fixture hanno riferimenti a utenti/team esistenti.
5. Una seconda esecuzione non duplica le attività demo.
6. Un’attività sentinel resta presente e invariata.
7. La suite data-tier passa prima di procedere.

**Limite dello step**: non modificare calcolo punti dell’API o servizi di
creazione attività; qui si stabiliscono solo schema e fixture seed.

### Step 4 — Entità Workout: schema e capability di workout fixture

**Obiettivo**: rendere valide e stabili le raccomandazioni demo.

**Prompt Copilot**

> Lavora solo su `octofit-tracker/backend/src/models/Workout.ts`,
> `octofit-tracker/backend/src/scripts/seed.ts` e sui test data necessari per
> la capability Workout. Mantieni `title`, `focus`, `minutes` e `difficulty`;
> rendi obbligatori i campi, usa `min: 1` per minutes e trim sui testi. Per il
> seed, usa `title` come fixture key e aggiorna con `updateOne` o
> `findOneAndUpdate`, `$set` e `upsert: true` le fixture `Intervals` e
> `Strength Circuit`. Non cancellare workout non-demo e non creare duplicati.
> Esegui la suite data-tier completa dopo il cambiamento.

**Verifiche**

1. Un Workout privo di focus/minutes/difficulty fallisce la validazione.
2. Un Workout valido conserva i valori contrattuali.
3. Le due fixture demo sono presenti e valide.
4. Un workout sentinel non-demo resta presente.
5. Una seconda esecuzione mantiene invariati i conteggi.
6. La suite data-tier passa prima di procedere.

**Limite dello step**: nessuna modifica a suggestions API o componenti React.

### Step 5 — Capability di seed completo e preservazione dei record

**Obiettivo**: verificare il comportamento complessivo del seed dopo che ogni
entità è stata implementata singolarmente.

**Prompt Copilot**

> Lavora solo su `octofit-tracker/backend/src/scripts/seed.ts` e sui test
> data-tier. Non cambiare modelli, servizi, API o frontend. Centralizza in
> costanti leggibili le fixture key dei team, utenti, attività e workout; usa
> sempre upsert con filtri deterministici, `$set` per i campi posseduti,
> `$addToSet` per le membership e `$pull` per riconciliare il precedente team
> di un utente demo. Estendi il test di idempotenza per inserire record
> sentinel in tutte le collezioni, eseguire il seed due volte e verificare che
> i sentinel restino, le fixture siano aggiornate correttamente e i conteggi
> non crescano. Esegui la suite data-tier completa.

**Verifiche**

1. Il primo seed crea tutte le fixture richieste.
2. Il secondo seed produce gli stessi conteggi per ogni collezione.
3. I record sentinel restano presenti e non vengono sovrascritti.
4. Mona viene spostata correttamente senza membership residua nel vecchio
   team.
5. Le attività e workout fixture vengono aggiornate, non duplicate.
6. La suite data-tier passa.

## Criteri finali

- Ogni step ha una sola entità e una sola capability primaria.
- Ogni step esegue `npm run test:data --prefix octofit-tracker/backend`.
- Le fixture usano chiavi logiche stabili e non dipendono da `_id` casuali.
- Il seed è idempotente e non elimina record estranei.
- Nessun file API o React viene modificato.
- La verifica finale include anche il comando data-tier completo e una
  revisione di `git diff` limitata a modelli, seed, test data e documentazione.

## Stato baseline

- Schemi Mongoose: implementati e verificati.
- Seed con costanti fixture, upsert e riconciliazione membership: implementato.
- Data tests: 5/5 passati dopo ogni capability e dopo la verifica finale.
- Il test data-tier verifica anche l’unicità delle fixture Team/User per le loro
  chiavi stabili.
- Seed eseguito due volte sull’istanza MongoDB del Codespace: i conteggi sono
  rimasti identici (`users=2`, `teams=2`, `activities=2`, `workouts=2`) e ogni
  fixture key ha prodotto una sola copia.
- L’istanza MongoDB 6.0 resta attiva su `localhost:27017` nel container
  `octofit-mongodb`.
- API e React: già implementati nella baseline, ma fuori scope per questo
  piano.
- Copia repository di questo piano: aggiornata in `docs/plan.md`.

## Progress update: Step 3 Express logic tier

- Branch verificata: `build-octofit-app`.
- Baseline completata senza modificare il test API protetto.
- Activity capability: test mirato passato.
- Team capability: test mirato passato.
- Leaderboard capability: test mirato passato.
- Workout suggestions capability: test mirato passato.
- Contract assertions complessive: `4/4` passate.
- Il comando standard `npm run test:api --prefix octofit-tracker/backend`
  continua a segnalare solo un timeout di `afterAll` durante lo stop di
  `MongoMemoryServer`; con `--hookTimeout 60000` la suite completa passa.
  La policy adottata è diagnose-only: nessuna modifica al test protetto e
  nessun workaround applicativo.
- Smoke test completato:
  - `GET http://localhost:8000/api/activities` restituisce `200` e l’array
    `activities`.
  - `POST /api/activities` con `{}` restituisce `400` e un errore esplicito.
- Il backend resta attivo su `localhost:8000` tramite `npm run dev
  --prefix octofit-tracker/backend`.
- MongoDB `mongo:6.0` resta attivo su `localhost:27017` nel container
  `octofit-mongodb`.
