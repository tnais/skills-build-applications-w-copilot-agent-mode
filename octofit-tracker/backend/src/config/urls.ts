export const apiPort = Number(process.env.PORT ?? 8000);

// Codespaces needs a public forwarded URL; local development should stay on localhost.
export function apiBaseUrl() {
  return process.env.CODESPACE_NAME
    ? `https://${process.env.CODESPACE_NAME}-8000.app.github.dev`
    : `http://localhost:${apiPort}`;
}
