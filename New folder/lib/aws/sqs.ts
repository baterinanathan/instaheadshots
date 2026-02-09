// src/lib/aws/sqs.ts

import {
  SQSClient,
  SendMessageCommand,
  ReceiveMessageCommand,
  DeleteMessageCommand,
  GetQueueAttributesCommand,
} from '@aws-sdk/client-sqs'
import { awsConfig } from './config'

const sqsClient = new SQSClient(awsConfig)

// Queue URLs from environment
const TRAINING_QUEUE_URL = process.env.AWS_SQS_TRAINING_QUEUE_URL!
const GENERATION_QUEUE_URL = process.env.AWS_SQS_GENERATION_QUEUE_URL!

// ============================================
// MESSAGE TYPES
// ============================================

export interface TrainingJobMessage {
  type: 'TRAINING_JOB'
  orderId: string
  userId: string
  imageKeys: string[]
  timestamp: number
}

export interface GenerationJobMessage {
  type: 'GENERATION_JOB'
  orderId: string
  userId: string
  styleIds: string[]
  trainedModelArn?: string
  personDescription: string
  headshotCount: number
  timestamp: number
}

export type JobMessage = TrainingJobMessage | GenerationJobMessage

// ============================================
// SEND MESSAGES
// ============================================

export async function sendTrainingJob(
  orderId: string,
  userId: string,
  imageKeys: string[]
): Promise<string> {
  const message: TrainingJobMessage = {
    type: 'TRAINING_JOB',
    orderId,
    userId,
    imageKeys,
    timestamp: Date.now(),
  }

  const command = new SendMessageCommand({
    QueueUrl: TRAINING_QUEUE_URL,
    MessageBody: JSON.stringify(message),
    MessageGroupId: orderId, // For FIFO queues
    MessageDeduplicationId: `${orderId}-${Date.now()}`,
  })

  const response = await sqsClient.send(command)
  
  console.log(`[SQS] Sent training job for order: ${orderId}`, {
    messageId: response.MessageId,
    imageCount: imageKeys.length,
  })

  return response.MessageId!
}

export async function sendGenerationJob(
  params: Omit<GenerationJobMessage, 'type' | 'timestamp'>
): Promise<string> {
  const message: GenerationJobMessage = {
    type: 'GENERATION_JOB',
    ...params,
    timestamp: Date.now(),
  }

  const command = new SendMessageCommand({
    QueueUrl: GENERATION_QUEUE_URL,
    MessageBody: JSON.stringify(message),
    MessageGroupId: params.orderId,
    MessageDeduplicationId: `${params.orderId}-${Date.now()}`,
  })

  const response = await sqsClient.send(command)
  
  console.log(`[SQS] Sent generation job for order: ${params.orderId}`, {
    messageId: response.MessageId,
    styleCount: params.styleIds.length,
    headshotCount: params.headshotCount,
  })

  return response.MessageId!
}

// ============================================
// RECEIVE MESSAGES
// ============================================

export async function receiveTrainingJobs(
  maxMessages: number = 1
): Promise<Array<{ message: TrainingJobMessage; receiptHandle: string }>> {
  return receiveMessages(TRAINING_QUEUE_URL, maxMessages) as any
}

export async function receiveGenerationJobs(
  maxMessages: number = 1
): Promise<Array<{ message: GenerationJobMessage; receiptHandle: string }>> {
  return receiveMessages(GENERATION_QUEUE_URL, maxMessages) as any
}

async function receiveMessages(
  queueUrl: string,
  maxMessages: number = 1
): Promise<Array<{ message: JobMessage; receiptHandle: string }>> {
  const command = new ReceiveMessageCommand({
    QueueUrl: queueUrl,
    MaxNumberOfMessages: maxMessages,
    WaitTimeSeconds: 20, // Long polling
    VisibilityTimeout: 300, // 5 minutes to process
  })

  const response = await sqsClient.send(command)
  
  if (!response.Messages || response.Messages.length === 0) {
    return []
  }

  return response.Messages.map(msg => ({
    message: JSON.parse(msg.Body!),
    receiptHandle: msg.ReceiptHandle!,
  }))
}

// ============================================
// DELETE MESSAGES
// ============================================

export async function deleteTrainingJob(receiptHandle: string): Promise<void> {
  await deleteMessage(TRAINING_QUEUE_URL, receiptHandle)
}

export async function deleteGenerationJob(receiptHandle: string): Promise<void> {
  await deleteMessage(GENERATION_QUEUE_URL, receiptHandle)
}

async function deleteMessage(
  queueUrl: string,
  receiptHandle: string
): Promise<void> {
  const command = new DeleteMessageCommand({
    QueueUrl: queueUrl,
    ReceiptHandle: receiptHandle,
  })

  await sqsClient.send(command)
  console.log(`[SQS] Deleted message from queue`)
}

// ============================================
// QUEUE STATS
// ============================================

export async function getQueueStats(queueUrl: string): Promise<{
  approximateMessages: number
  approximateMessagesNotVisible: number
}> {
  const command = new GetQueueAttributesCommand({
    QueueUrl: queueUrl,
    AttributeNames: [
      'ApproximateNumberOfMessages',
      'ApproximateNumberOfMessagesNotVisible',
    ],
  })

  const response = await sqsClient.send(command)
  
  return {
    approximateMessages: parseInt(
      response.Attributes?.ApproximateNumberOfMessages || '0'
    ),
    approximateMessagesNotVisible: parseInt(
      response.Attributes?.ApproximateNumberOfMessagesNotVisible || '0'
    ),
  }
}

export { sqsClient, TRAINING_QUEUE_URL, GENERATION_QUEUE_URL }