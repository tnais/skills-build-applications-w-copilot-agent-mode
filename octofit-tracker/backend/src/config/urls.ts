/** Use the hosting platform's port when provided, otherwise use the exercise API port. */
export const apiPort = Number(process.env.PORT ?? 8000);

/**
 * Return the API's externally reachable base URL in Codespaces, or its local URL otherwise.
 * Codespaces forwards the API through the hostname's port-8000 subdomain.
 */
export function apiBaseUrl() {
  return process.env.CODESPACE_NAME
    ? `https://${process.env.CODESPACE_NAME}-8000.app.github.dev`
    : `http://localhost:${apiPort}`;
}
