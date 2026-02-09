// scripts/setup-aws.ts
// Run with: pnpm tsx scripts/setup-aws.ts

import {
  S3Client,
  CreateBucketCommand,
  PutBucketCorsCommand,
  PutPublicAccessBlockCommand,
} from '@aws-sdk/client-s3'
import {
  SQSClient,
  CreateQueueCommand,
  GetQueueUrlCommand,
} from '@aws-sdk/client-sqs'

const region = process.env.AWS_REGION || 'us-east-1'

const s3Client = new S3Client({ region })
const sqsClient = new SQSClient({ region })

async function createS3Bucket(bucketName: string): Promise<void> {
  console.log(`Creating S3 bucket: ${bucketName}`)
  
  try {
    // Create the bucket
    await s3Client.send(new CreateBucketCommand({
      Bucket: bucketName,
      ...(region !== 'us-east-1' && {
        CreateBucketConfiguration: {
          LocationConstraint: region as any,
        },
      }),
    }))
    
    // Block public access
    await s3Client.send(new PutPublicAccessBlockCommand({
      Bucket: bucketName,
      PublicAccessBlockConfiguration: {
        BlockPublicAcls: true,
        IgnorePublicAcls: true,
        BlockPublicPolicy: true,
        RestrictPublicBuckets: true,
      },
    }))
    
    // Configure CORS for uploads
    await s3Client.send(new PutBucketCorsCommand({
      Bucket: bucketName,
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedHeaders: ['*'],
            AllowedMethods: ['GET', 'PUT', 'POST', 'DELETE', 'HEAD'],
            AllowedOrigins: ['http://localhost:3000', 'https://yourdomain.com'],
            ExposeHeaders: ['ETag'],
            MaxAgeSeconds: 3600,
          },
        ],
      },
    }))
    
    console.log(`✅ Created bucket: ${bucketName}`)
  } catch (error: any) {
    if (error.name === 'BucketAlreadyOwnedByYou') {
      console.log(`⏭️  Bucket already exists: ${bucketName}`)
    } else {
      throw error
    }
  }
}

async function createSQSQueue(queueName: string): Promise<string> {
  console.log(`Creating SQS queue: ${queueName}`)
  
  try {
    // Try to get existing queue URL
    const getUrlResponse = await sqsClient.send(new GetQueueUrlCommand({
      QueueName: queueName,
    }))
    console.log(`⏭️  Queue already exists: ${queueName}`)
    return getUrlResponse.QueueUrl!
  } catch (error: any) {
    if (error.name !== 'QueueDoesNotExist') {
      throw error
    }
  }
  
  // Create new queue
  const createResponse = await sqsClient.send(new CreateQueueCommand({
    QueueName: queueName,
    Attributes: {
      DelaySeconds: '0',
      MessageRetentionPeriod: '1209600', // 14 days
      VisibilityTimeout: '300', // 5 minutes
      ReceiveMessageWaitTimeSeconds: '20', // Long polling
    },
  }))
  
  console.log(`✅ Created queue: ${queueName}`)
  return createResponse.QueueUrl!
}

async function main() {
  console.log('🚀 Setting up AWS resources for HeadshotAI\n')
  console.log(`Region: ${region}\n`)
  
  // Create S3 buckets
  const uploadBucket = process.env.AWS_S3_UPLOAD_BUCKET || 'headshot-ai-uploads'
  const outputBucket = process.env.AWS_S3_OUTPUT_BUCKET || 'headshot-ai-outputs'
  
  await createS3Bucket(uploadBucket)
  await createS3Bucket(outputBucket)
  
  // Create SQS queues
  const trainingQueueUrl = await createSQSQueue('headshot-training-queue')
  const generationQueueUrl = await createSQSQueue('headshot-generation-queue')
  
  console.log('\n📋 Add these to your .env.local file:\n')
  console.log(`AWS_S3_UPLOAD_BUCKET="${uploadBucket}"`)
  console.log(`AWS_S3_OUTPUT_BUCKET="${outputBucket}"`)
  console.log(`AWS_SQS_TRAINING_QUEUE_URL="${trainingQueueUrl}"`)
  console.log(`AWS_SQS_GENERATION_QUEUE_URL="${generationQueueUrl}"`)
  
  console.log('\n✅ AWS setup complete!')
}

main().catch(console.error)