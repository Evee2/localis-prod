import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand } from '@aws-sdk/lib-dynamodb';

const TABLE_NAME = process.env.BUSINESSES_TABLE_NAME;

const dynamoClient = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const responseHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Access-Control-Allow-Methods': 'GET,OPTIONS',
  'Content-Type': 'application/json',
};

const createResponse = (statusCode, body) => ({
  statusCode,
  headers: responseHeaders,
  body: JSON.stringify(body),
});

export async function handler() {
  if (!TABLE_NAME) {
    return createResponse(500, {
      message: 'BUSINESSES_TABLE_NAME environment variable is not configured.',
    });
  }

  try {
    const businesses = [];
    let lastEvaluatedKey;

    do {
      const result = await dynamoClient.send(
        new ScanCommand({
          TableName: TABLE_NAME,
          ExclusiveStartKey: lastEvaluatedKey,
        }),
      );

      businesses.push(...(result.Items || []));
      lastEvaluatedKey = result.LastEvaluatedKey;
    } while (lastEvaluatedKey);

    return createResponse(200, { businesses });
  } catch (error) {
    console.error('Failed to retrieve businesses from DynamoDB', error);

    return createResponse(500, {
      message: 'Unable to retrieve businesses.',
    });
  }
}
