# Contemplations

Contemplate to death!

## Setup

Copy the example environment file and install dependencies:

```sh
cp .env.example .env
pnpm install
```

The default configuration stores data in a local SQLite-compatible `contemplations.db` file. Create or update its schema, then start the API:

```sh
pnpm drizzle-kit push
pnpm dev
```

The server runs at `http://localhost:9999` by default. Configure `DATABASE_URL` in `.env` to use another libSQL database.
If upgrading a local copy of the task-tracker starter, point `DATABASE_URL` at `file:contemplations.db` to keep its old `dev.db` untouched.

The landing page is at `/`; onboarding starts at `/onboarding` and saves a local profile without requiring an account.
Set `GROQ_API_KEY` in `.env` to a valid Groq API key; onboarding sends interests, goals, and preferred tone to Groq to write a short reflection profile, which is saved with the local profile. The person's name is not sent to the model.
After onboarding, `/reflect` offers interest-based prompts, a trolley-problem scenario, and an open-topic starter; existing conversations can be resumed from the sidebar.

## Development

```sh
pnpm typecheck
pnpm lint
pnpm test
```

## API

OpenAPI specification: `GET /doc`  
Interactive API reference: `GET /reference`

| Method | Path | Description |
| --- | --- | --- |
| GET | `/` | Landing page |
| GET | `/onboarding` | Profile onboarding form |
| GET | `/reflect` | Start or continue a Socratic reflection |
| POST | `/v1/users` | Create a profile and initial preferences |
| GET | `/v1/users/{userId}` | Get a profile, generated reflection context, and preferences |
| GET | `/v1/users/{userId}/preferences` | Get preferences |
| PATCH | `/v1/users/{userId}/preferences` | Update preferences |
| GET | `/v1/users/{userId}/chats` | List a user's conversations |
| POST | `/v1/users/{userId}/chats` | Create a conversation |
| GET | `/v1/users/{userId}/chats/{chatId}` | Get a conversation |
| PATCH | `/v1/users/{userId}/chats/{chatId}` | Update conversation history or summary |
| DELETE | `/v1/users/{userId}/chats/{chatId}` | Delete a conversation |
| POST | `/v1/users/{userId}/chats/{chatId}/messages` | Send a message to the Socratic guide |
| POST | `/v1/users/{userId}/chats/{chatId}/reading-feedback` | Record feedback on a recommended reading |
