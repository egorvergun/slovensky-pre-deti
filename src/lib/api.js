// Volanie API z prehliadača. Chyba nesie kľúč prekladu.
export async function api(method, url, body) {
  let response;
  const isForm = body instanceof FormData;
  try {
    response = await fetch(url, {
      method,
      headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
      body: isForm ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new Error('err.network');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'err.server');
  return data;
}
