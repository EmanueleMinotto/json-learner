# Contributing

## Commit format

This project uses [Conventional Commits](https://www.conventionalcommits.org/).

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`, `ci`.

Examples:
```
feat: add tuple mode for array inference
fix(validator): handle null data in strict mode
docs: update CLI usage examples
```

## Before submitting a PR

```bash
npm run lint    # ESLint must pass with zero errors
npm test        # All tests must pass
npm run build   # Build must succeed
```

## Development setup

```bash
git clone https://github.com/EmanueleMinotto/json-learner.git
cd json-learner
npm install
npm run build
npm test
```

## Project structure

- `src/infer/` — schema inference engine (strategy pattern)
- `src/validate/` — AJV-based JSON Schema validator
- `src/document/` — markdown doc generation via jsonschema2md
- `src/io/` — stdin/file reader and output writer
- `src/cli.ts` — Commander CLI entry point
- `src/index.ts` — public library API exports

## Running tests in watch mode

```bash
npm run test:watch
```
