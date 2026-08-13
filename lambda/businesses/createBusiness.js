import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { requireAuth } from '../utils/auth.js';

const TABLE_NAME = process.env.BUSINESSES_TABLE_NAME;

const dynamoClient = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const responseHeaders = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
};

const createResponse = (statusCode, body) => ({
  statusCode,
  headers: responseHeaders,
  body: JSON.stringify(body),
});

const createId = (name) => {
  const slug = String(name || 'business')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

  return `${slug || 'business'}-${Date.now()}`;
};

const normalizeServices = (services) => {
  if (Array.isArray(services)) {
    return services.map((service) => String(service).trim()).filter(Boolean);
  }

  return String(services || '')
    .split(',')
    .map((service) => service.trim())
    .filter(Boolean);
};

export async function handler(event) {
  if (event?.requestContext?.http?.method === 'OPTIONS' || event?.httpMethod === 'OPTIONS') {
    return createResponse(200, { message: 'OK' });
  }

  const auth = requireAuth(event, responseHeaders);
  if (!auth.authorized) {
    return auth.response;
  }

  if (!TABLE_NAME) {
    console.error('BUSINESSES_TABLE_NAME environment variable is not configured.');

    return createResponse(500, {
      message: 'BUSINESSES_TABLE_NAME environment variable is not configured.',
    });
  }

  try {
    const payload = JSON.parse(event?.body || '{}');
    const business = {
      id: payload.id || createId(payload.name),
      name: payload.name || '',
      category: payload.category || '',
      city: payload.city || '',
      address: payload.address || '',
      description: payload.description || '',
      services: normalizeServices(payload.services),
      phone: payload.phone || '',
      email: payload.email || '',
      socialLink: payload.socialLink || '',
      imageUrl: payload.imageUrl || '',
      featured: Boolean(payload.featured),
      createdAt: new Date().toISOString(),
    };

    await dynamoClient.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: business,
      }),
    );

    return createResponse(201, business);
  } catch (error) {
    console.error('Failed to create business in DynamoDB', error);

    return createResponse(500, {
      message: 'Unable to create business.',
    });
  }
}
