// src/lib/aws/bedrock.ts

import {
  BedrockRuntimeClient,
  InvokeModelCommand,
  InvokeModelCommandInput,
} from '@aws-sdk/client-bedrock-runtime'
import { awsConfig } from './config'

// Initialize the Bedrock Runtime client
const bedrockClient = new BedrockRuntimeClient({
  ...awsConfig,
  region: process.env.AWS_BEDROCK_REGION || 'us-east-1',
})

// ============================================
// TITAN IMAGE GENERATOR
// ============================================

interface TitanImageParams {
  prompt: string
  negativePrompt?: string
  width?: number
  height?: number
  cfgScale?: number
  seed?: number
  numberOfImages?: number
}

interface TitanImageResponse {
  images: string[] // Base64 encoded images
}

export async function generateWithTitanImage(
  params: TitanImageParams
): Promise<TitanImageResponse> {
  const {
    prompt,
    negativePrompt = '',
    width = 1024,
    height = 1024,
    cfgScale = 8.0,
    seed,
    numberOfImages = 1,
  } = params

  const modelId = process.env.AWS_BEDROCK_TITAN_MODEL_ID || 'amazon.titan-image-generator-v1'

  const requestBody = {
    taskType: 'TEXT_IMAGE',
    textToImageParams: {
      text: prompt,
      negativeText: negativePrompt,
    },
    imageGenerationConfig: {
      numberOfImages,
      height,
      width,
      cfgScale,
      ...(seed !== undefined && { seed }),
    },
  }

  console.log(`[Bedrock] Generating image with Titan:`, {
    modelId,
    prompt: prompt.substring(0, 100) + '...',
    dimensions: `${width}x${height}`,
  })

  const command = new InvokeModelCommand({
    modelId,
    contentType: 'application/json',
    accept: 'application/json',
    body: JSON.stringify(requestBody),
  })

  try {
    const response = await bedrockClient.send(command)
    const responseBody = JSON.parse(new TextDecoder().decode(response.body))
    
    return {
      images: responseBody.images || [],
    }
  } catch (error) {
    console.error('[Bedrock] Titan Image generation failed:', error)
    throw error
  }
}

// ============================================
// STABILITY AI SDXL
// ============================================

interface SDXLParams {
  prompt: string
  negativePrompt?: string
  width?: number
  height?: number
  cfgScale?: number
  seed?: number
  steps?: number
  stylePreset?: string
}

interface SDXLResponse {
  images: string[] // Base64 encoded images
}

export async function generateWithSDXL(
  params: SDXLParams
): Promise<SDXLResponse> {
  const {
    prompt,
    negativePrompt = '',
    width = 1024,
    height = 1024,
    cfgScale = 7.0,
    seed,
    steps = 50,
    stylePreset = 'photographic',
  } = params

  const modelId = process.env.AWS_BEDROCK_SDXL_MODEL_ID || 'stability.stable-diffusion-xl-v1'

  const requestBody = {
    text_prompts: [
      { text: prompt, weight: 1.0 },
      ...(negativePrompt ? [{ text: negativePrompt, weight: -1.0 }] : []),
    ],
    cfg_scale: cfgScale,
    steps,
    seed: seed ?? Math.floor(Math.random() * 4294967295),
    width,
    height,
    style_preset: stylePreset,
  }

  console.log(`[Bedrock] Generating image with SDXL:`, {
    modelId,
    prompt: prompt.substring(0, 100) + '...',
    dimensions: `${width}x${height}`,
    stylePreset,
  })

  const command = new InvokeModelCommand({
    modelId,
    contentType: 'application/json',
    accept: 'application/json',
    body: JSON.stringify(requestBody),
  })

  try {
    const response = await bedrockClient.send(command)
    const responseBody = JSON.parse(new TextDecoder().decode(response.body))
    
    return {
      images: responseBody.artifacts?.map((a: any) => a.base64) || [],
    }
  } catch (error) {
    console.error('[Bedrock] SDXL generation failed:', error)
    throw error
  }
}

// ============================================
// CLAUDE FOR IMAGE ANALYSIS
// ============================================

interface ImageAnalysisResult {
  isSuitableForTraining: boolean
  faceDetected: boolean
  faceCount: number
  quality: 'low' | 'medium' | 'high'
  issues: string[]
  suggestions: string[]
  description: string
}

export async function analyzeImageWithClaude(
  imageBase64: string,
  mimeType: string = 'image/jpeg'
): Promise<ImageAnalysisResult> {
  const modelId = process.env.AWS_BEDROCK_CLAUDE_MODEL_ID || 'anthropic.claude-3-sonnet-20240229-v1:0'

  const requestBody = {
    anthropic_version: 'bedrock-2023-05-31',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: mimeType,
              data: imageBase64,
            },
          },
          {
            type: 'text',
            text: `Analyze this image for use in AI headshot generation training. Evaluate:

1. Is there exactly one clearly visible human face?
2. Is the face well-lit and in focus?
3. What is the image quality (resolution, clarity)?
4. Are there any issues that would make this unsuitable for training?

Respond in JSON format:
{
  "isSuitableForTraining": boolean,
  "faceDetected": boolean,
  "faceCount": number,
  "quality": "low" | "medium" | "high",
  "issues": ["list of problems"],
  "suggestions": ["how to improve"],
  "description": "brief description of the image"
}`,
          },
        ],
      },
    ],
  }

  console.log(`[Bedrock] Analyzing image with Claude`)

  const command = new InvokeModelCommand({
    modelId,
    contentType: 'application/json',
    accept: 'application/json',
    body: JSON.stringify(requestBody),
  })

  try {
    const response = await bedrockClient.send(command)
    const responseBody = JSON.parse(new TextDecoder().decode(response.body))
    
    // Extract JSON from Claude's response
    const content = responseBody.content?.[0]?.text || '{}'
    
    // Parse the JSON response (Claude should return valid JSON)
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
    
    throw new Error('Could not parse Claude response as JSON')
  } catch (error) {
    console.error('[Bedrock] Claude analysis failed:', error)
    
    // Return a default response on error
    return {
      isSuitableForTraining: false,
      faceDetected: false,
      faceCount: 0,
      quality: 'low',
      issues: ['Failed to analyze image'],
      suggestions: ['Please try uploading a different image'],
      description: 'Analysis failed',
    }
  }
}

// ============================================
// HEADSHOT GENERATION WITH STYLE
// ============================================

export interface HeadshotStyle {
  id: string
  name: string
  prompt: string
  negativePrompt: string
  category: 'formal' | 'casual' | 'creative' | 'industry'
}

export async function generateHeadshot(
  style: HeadshotStyle,
  personDescription: string,
  options: {
    seed?: number
    useSDXL?: boolean
  } = {}
): Promise<{ imageBase64: string; seed: number }> {
  const { seed = Math.floor(Math.random() * 4294967295), useSDXL = true } = options

  // Combine the style prompt with the person description
  const fullPrompt = style.prompt.replace('{PERSON}', personDescription)
  
  console.log(`[Bedrock] Generating headshot:`, {
    style: style.name,
    seed,
    engine: useSDXL ? 'SDXL' : 'Titan',
  })

  if (useSDXL) {
    const result = await generateWithSDXL({
      prompt: fullPrompt,
      negativePrompt: style.negativePrompt,
      seed,
      stylePreset: 'photographic',
    })
    
    return {
      imageBase64: result.images[0],
      seed,
    }
  } else {
    const result = await generateWithTitanImage({
      prompt: fullPrompt,
      negativePrompt: style.negativePrompt,
      seed,
    })
    
    return {
      imageBase64: result.images[0],
      seed,
    }
  }
}

export { bedrockClient }