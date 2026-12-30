const ENDPOINT = 'https://api.web3forms.com/submit';

interface ContactMessage {
  name: string;
  email: string;
  message: string;
  subject: string;
}

/** Envía el mensaje con Web3Forms. Devuelve `true` solo si el servicio confirma que lo recibió. */
export async function sendMessage(accessKey: string, message: ContactMessage): Promise<boolean> {
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: accessKey, from_name: message.name, ...message }),
      signal: AbortSignal.timeout(20_000),
    });
    const result: { success?: boolean } = await response.json();
    return response.ok && result.success === true;
  } catch {
    return false;
  }
}
