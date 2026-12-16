import { register } from "node:module";

// Maps the "@/" path alias to src/ so unit tests can import app modules under Node's type stripping.
register(new URL("./test-alias-hooks.mjs", import.meta.url));
