import { checkCredentials, createToken } from '../utils/auth.js';

const responseHeaders = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Access-Control-Allow-Methods': 'POST,OPTIONS',
};

const createResponse = (statusCode, body) => ({
  statusCode,
  headers: responseHeaders,
  body: JSON.stringify(body),
});

export async function handler(event) {
  if (event?.requestContext?.http?.method === 'OPTIONS' || event?.httpMethod === 'OPTIONS') {
    return createResponse(200, { message: 'OK' });
  }

  const secret = process.env.JWT_SECRET || '';
  if (!secret) {
    console.error('JWT_SECRET environment variable is not configured.');
    return createResponse(500, { message: 'Login is not configured yet.' });
  }

  let payload;
  try {
    payload = JSON.parse(event?.body || '{}');
  } catch {
    return createResponse(400, { message: 'Invalid request body.' });
  }

  const { username, password } = payload;

  if (!username || !password) {
    return createResponse(400, { message: 'Username and password are required.' });
  }

  const result = checkCredentials(username, password);

  if (result.reason === 'not_configured') {
    console.error('ADMIN_USERNAME / ADMIN_PASSWORD environment variables are not configured.');
    return createResponse(500, { message: 'Login is not configured yet.' });
  }

  if (!result.ok) {
    return createResponse(401, { message: 'Incorrect username or password.' });
  }

  const token = createToken(username, secret);

  return createResponse(200, { token });
}
