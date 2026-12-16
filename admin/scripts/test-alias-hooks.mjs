const SRC_URL = new URL("../src/", import.meta.url).href;

export async function resolve(specifier, context, next) {
  if (specifier.startsWith("@/")) {
    return next(SRC_URL + specifier.slice(2) + ".ts", context);
  }
  return next(specifier, context);
}
