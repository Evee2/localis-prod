import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DeleteCommand, DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { requireAuth } from '../utils/auth.js';

const TABLE_NAME = process.env.BUSINESSES_TABLE_NAME;

const dynamoClient = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const responseHeaders = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Access-Control-Allow-Methods': 'DELETE,OPTIONS',
};

const createResponse = (statusCode, body) => ({
  statusCode,
  headers: responseHeaders,
  body: JSON.stringify(body),
});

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
    await dynamoClient.send(
      new DeleteCommand({
        TableName: TABLE_NAME,
        Key: { id },
      }),
    );

    return createResponse(200, { deleted: true, id });
  } catch (error) {
    console.error('Failed to delete business from DynamoDB', error);

    return createResponse(500, {
      message: 'Unable to delete business.',
    });
  }
}
