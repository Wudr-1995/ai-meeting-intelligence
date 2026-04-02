import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';
import type { AnalysisResult } from '@/types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function transcribeAudio(filePath: string): Promise<string> {
  const fileStream = fs.createReadStream(filePath);

  const transcription = await openai.audio.transcriptions.create({
    file: fileStream,
    model: 'whisper-1',
    response_format: 'text',
  });

  return transcription;
}

export async function analyzeTranscript(transcript: string): Promise<AnalysisResult> {
  const prompt = `You are an AI meeting analyst. Analyze the following meeting transcript and extract:
1. A summary (3-5 concise bullet points highlighting key discussion topics and outcomes)
2. Key decisions that were made
3. Action items with suggested owners (if mentioned) and due dates (if mentioned)

Return your analysis in the following JSON format:
{
  "summary": ["bullet point 1", "bullet point 2", ...],
  "decisions": ["decision 1", "decision 2", ...],
  "actionItems": [
    {"description": "action item description", "owner": "owner name or null", "dueDate": "YYYY-MM-DD or null"}
  ]
}

Transcript:
${transcript}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: 'You are a precise meeting analyst. Always respond with valid JSON only.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.3,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error('No analysis result returned');
  }

  return JSON.parse(content) as AnalysisResult;
}

export { openai };