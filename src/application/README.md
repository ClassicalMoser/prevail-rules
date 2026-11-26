# Application

Import as `@application`.

Runs a game: ports, default infrastructure that implements them in memory, the process pipeline, and use cases. It composes the domain engines. It does not contain rules, and it does not import `@legality`. Legality is reached through `@validation`.

- TODO(misleading): `boundaries.ts` lets `@application` import `@legality` ("A game read from outside is checked against the game rules"), and `utils/parseLegalGameForMode.ts` does, for `legalGameSchema`. `src/domain/AUDIT.md` says the same as this README. Settle by rewording both to name that one import, or by reaching `legalGameSchema` through `@validation` and dropping the edge.
