import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { requireAuth } from '../utils/auth.js';

const TABLE_NAME = process.env.BUSINESSES_TABLE_NAME;

const dynamoClient = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const responseHeaders = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Access-Control-Allow-Methods': 'PUT,OPTIONS',
};

const createResponse = (statusCode, body) => ({
  statusCode,
  headers: responseHeaders,
  body: JSON.stringify(body),
});

const normalizeServices = (services) => {
  if (Array.isArray(services)) {
    return services.map((service) => String(service).trim()).filter(Boolean);
  }

  return String(services || '')
    .split(',')
    .map((service) => service.trim())
    .filter(Boolean);
};

const getBusinessId = (event) =>
  event?.pathParameters?.id ||
  event?.pathParameters?.businessId ||
  event?.rawPath?.split('/').filter(Boolean).at(-1);

export async function handler(event) {
  if (event?.requestContext?.http?.method === 'OPTIONS' || event?.httpMethod === 'OPTIONS') {
    return createResponse(200, { message: 'OK' });
  }

  const auth = requireAuth(event, responseHeaders);
  if (!auth.authorized) {
    return auth.response;
  }

  if (!TABLE_NAME) {
    return createResponse(500, {
      message: 'BUSINESSES_TABLE_NAME environment variable is not configured.',
    });
  }

  const id = getBusinessId(event);

  if (!id) {
    return createResponse(400, { message: 'Business id is required.' });
  }

  try {
    const payload = JSON.parse(event?.body || '{}');
    const updatedAt = new Date().toISOString();

    const result = await dynamoClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { id },
        UpdateExpression:
          'SET #name = :name, category = :category, city = :city, address = :address, description = :description, services = :services, phone = :phone, email = :email, socialLink = :socialLink, imageUrl = :imageUrl, featured = :featured, updatedAt = :updatedAt',
        ExpressionAttributeNames: {
          '#name': 'name',
        },
        ExpressionAttributeValues: {
          ':name': payload.name || '',
          ':category': payload.category || '',
          ':city': payload.city || '',
          ':address': payload.address || '',
          ':description': payload.description || '',
          ':services': normalizeServices(payload.services),
          ':phone': payload.phone || '',
          ':email': payload.email || '',
          ':socialLink': payload.socialLink || '',
          ':imageUrl': payload.imageUrl || '',
          ':featured': Boolean(payload.featured),
          ':updatedAt': updatedAt,
        },
        ReturnValues: 'ALL_NEW',
      }),
    );

    return createResponse(200, { business: result.Attributes });
  } catch (error) {
    console.error('Failed to update business in DynamoDB', error);

    return createResponse(500, {
      message: 'Unable to update business.',
    });
  }
}
