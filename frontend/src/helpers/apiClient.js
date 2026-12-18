export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001/api";

export const apiJson = (
  path,
  { method = "GET", body, auth = false, signal } = {},
) => {
  const options = { method };
  if (auth) options.credentials = "include";
  if (signal) options.signal = signal;
  if (body !== undefined) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }
  return fetch(`${API_URL}${path}`, options);
};
