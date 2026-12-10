# pikatto

## db setup

```bash
sqlite3 database.db < schema.sql
```

## setup

To build main.js

```bash
bunx vite build
```

To install dependencies:

```bash
bun install
```

To register protocol handler

```bash
bun .\register_protocol_handler.ts
```

To run:

```bash
bun run server.ts
```

This project was created using `bun init` in bun v1.3.14. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
