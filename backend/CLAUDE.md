# Trackwise

Spring Boot 4.1.2 / Java 17 / Maven REST API.

## Project rules

- Group: `com.csit321g2.bainabai`
- Artifact: `trackwise`
- Base package: `com.csit321g2.bainabai.trackwise`
- Four packages only: `entity`, `repository`, `service`, `controller`
- Database: XAMPP MySQL, database `trackwise`, user `root`, no password
- Do not write any code comments anywhere
- Entity classes are named `XEntity` (`UserEntity`, `QuizEntity`, ...) and are used directly in controllers and services; there are no DTOs
- Build one entity at a time
- Foreign keys use `@ManyToOne` and are resolved by id in the service, throwing `NoSuchElementException` when the id does not exist
- Error handling: `NameErrorResponse` lives in the `service` package; each controller has its own `@ExceptionHandler` methods (a missing id in `getX(int id)` or a foreign key throws `NoSuchElementException`, which returns 404, any other `Exception` returns 400)
- Passwords are hashed with BCrypt (`spring-security-crypto` only, no full Spring Security); `UserEntity.passwordHash` is `@JsonProperty(access = WRITE_ONLY)` so it is accepted on input but never returned
- The answer key is never returned with a choice: `ChoiceEntity.isCorrect` is `@JsonProperty(access = WRITE_ONLY)`; the teacher question editor gets it as `correctChoiceId` on each question from `GET /question/api/getQuestionsByQuiz/{quizId}`, and grading in `submitAttempt` reads the stored `isCorrect`

## Endpoints

Each controller is mounted at `/<entity>/api` and has the same method names:

| Entity   | Base path        | Methods |
|----------|------------------|---------|
| Section  | `/section/api`   | `GET /printAuthor`, `POST /postNewSection`, `GET /getAllSections`, `GET /getSection/{id}`, `PUT /putSection`, `DELETE /deleteSection/{id}` |
| Topic    | `/topic/api`     | same pattern with `Topic` / `Topics`, including `GET /getTopic/{id}` |
| User     | `/user/api`      | same pattern with `User` / `Users`, including `GET /getUser/{id}`, plus `POST /login` (body `{ email, passwordHash }` with the plain password; returns the user, 400 "Incorrect email or password!" on a wrong email or password) |
| Quiz     | `/quiz/api`      | same pattern with `Quiz` / `Quizzes`, including `GET /getQuiz/{id}` |
| Question | `/question/api`  | same pattern with `Question` / `Questions`, including `GET /getQuestion/{id}` |
| Choice   | `/choice/api`    | same pattern with `Choice` / `Choices`, including `GET /getChoice/{id}` |
| Attempt  | `/attempt/api`   | `POST /submitAttempt` (grades the answers and saves them; 400 when `startedAt` is missing, more than 30 seconds in the future, or the quiz's time limit plus 30 seconds has passed, and then nothing is saved), `GET /getAttempt/{id}`, `GET /getAttemptsByStudent/{studentId}`, `GET /getAllAttempts` (every attempt with its answers, newest first); answers are saved with their attempt and have no controller of their own |

All seven are built (answers are saved through `POST /attempt/api/submitAttempt`; Answer has no controller of its own); the refactor to the four-package structure is done. Not yet tested in Postman.

## What's left

- Test every endpoint in Postman
- Push to GitHub
