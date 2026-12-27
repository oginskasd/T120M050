# Projektų užduotys

Komandos užduočių programėlė. Prisijungę naudotojai kuria projektus ir užduotis, priskiria jas vieni kitiems ir rašo komentarus. Visi pakeitimai kitiems matomi iš karto. Keisti ir šalinti įrašą gali tik jo autorius.

Sukurta su Angular 22, Tailwind CSS ir Firebase (Realtime Database, Authentication).

## Paleidimas

```bash
npm install
npm start
```

Programa veiks adresu http://localhost:4200. Testai paleidžiami komanda `npm test`.

## Firebase paruošimas

Šakoje jau nurodytas veikiantis Firebase projektas. Norint naudoti savo:

1. Firebase konsolėje sukurkite projektą ir Realtime Database, o skiltyje Authentication įjunkite Email/Password.
2. Projekto reikšmes įrašykite į `src/app/firebase.config.ts`.
3. Realtime Database skirtuke Data pasirinkite Import JSON ir įkelkite `seed.json`. Importas pakeičia visą duomenų bazę, todėl jį atlikite prieš registruodami pirmą naudotoją.
4. Skirtuke Rules įklijuokite `database.rules.json` turinį ir spauskite Publish.

## Duomenų struktūra

| Šaka                            | Laukai                                                                                         |
| ------------------------------- | ---------------------------------------------------------------------------------------------- |
| `users/{uid}`                   | `name`                                                                                         |
| `projects/{projectId}`          | `name`, `description`, `ownerId`, `createdAt`                                                  |
| `tasks/{taskId}`                | `title`, `description`, `projectId`, `status`, `dueDate`, `assigneeId`, `ownerId`, `createdAt` |
| `comments/{taskId}/{commentId}` | `text`, `authorId`, `createdAt`                                                                |

- Projektas turi daug užduočių (`projectId`), užduotis turi daug komentarų (jie saugomi po užduoties raktu).
- `ownerId`, `authorId` ir `assigneeId` yra naudotojo UID.
- Slaptažodžius saugo tik Firebase Authentication, duomenų bazėje jų nėra.
- Prieigą ir duomenų teisingumą tikrina `database.rules.json`.

## Komponentų struktūra

| Aplankas       | Turinys                                                                               |
| -------------- | ------------------------------------------------------------------------------------- |
| `app/auth`     | Prisijungimo ir registracijos puslapis, maršrutų apsauga                              |
| `app/projects` | Projektų sąrašas, projekto puslapis ir forma                                          |
| `app/tasks`    | Užduočių sąrašas su filtrais, užduoties puslapis ir forma                             |
| `app/comments` | Užduoties komentarai                                                                  |
| `app/users`    | Naudotojų vardai                                                                      |
| `app/layout`   | Puslapio antraštė                                                                     |
| `app/shared`   | Bendri komponentai: laukai, mygtukas, dialogai, pranešimai, įkėlimo ir klaidų būsenos |

Puslapiai (`*-page`) skaito duomenis iš saugyklų (`*-store.ts`) ir perduoda juos paprastiems komponentams. Duomenis Firebase skaito ir rašo tik saugyklos, o prisijungimą prieš atidarant puslapį patikrina `auth-guard.ts`.
