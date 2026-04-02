import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { transcribeAudio, analyzeTranscript } from '@/lib/openai';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const title = formData.get('title') as string;

    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      );
    }

    // Validate file type
    const validTypes = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/x-m4a', 'audio/m4a'];
    const mimeType = file.type || 'audio/mpeg';
    const extension = path.extname(file.name).toLowerCase();

    if (!validTypes.includes(mimeType) && !['.mp3', '.wav', '.m4a'].includes(extension)) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload MP3, WAV, or M4A files.' },
        { status: 400 }
      );
    }

    // Create upload directory if it doesn't exist
    await mkdir(UPLOAD_DIR, { recursive: true });

    // Generate unique filename
    const fileId = uuidv4();
    const ext = extension || '.mp3';
    const fileName = `${fileId}${ext}`;
    const filePath = path.join(UPLOAD_DIR, fileName);

    // Save file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Create meeting record
    const meeting = await prisma.meeting.create({
      data: {
        title: title || file.name.replace(ext, ''),
        status: 'pending',
        audioUrl: `/uploads/${fileName}`,
        userId: user.id,
      },
    });

    // Start transcription and analysis in background
    processMeeting(meeting.id, filePath).catch(error => {
      console.error('Background processing error:', error);
    });

    return NextResponse.json({
      meeting: {
        id: meeting.id,
        title: meeting.title,
        status: meeting.status,
        audioUrl: meeting.audioUrl,
      },
      message: 'File uploaded successfully. Transcription in progress.',
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}

async function processMeeting(meetingId: string, filePath: string) {
  try {
    // Update status to transcribing
    await prisma.meeting.update({
      where: { id: meetingId },
      data: { status: 'transcribing' },
    });

    // Transcribe audio
    const transcript = await transcribeAudio(filePath);

    // Update with transcript
    await prisma.meeting.update({
      where: { id: meetingId },
      data: {
        transcript,
        status: 'analyzing',
      },
    });

    // Analyze transcript
    const analysis = await analyzeTranscript(transcript);

    // Parse summary (could be array or string)
    let summaryText = '';
    if (Array.isArray(analysis.summary)) {
      summaryText = analysis.summary.map((s, i) => `${i + 1}. ${s}`).join('\n');
    } else {
      summaryText = analysis.summary;
    }

    // Parse decisions (could be array or string)
    let decisionsText = '';
    if (Array.isArray(analysis.decisions)) {
      decisionsText = analysis.decisions.join('\n');
    } else {
      decisionsText = analysis.decisions;
    }

    // Update meeting with analysis
    await prisma.meeting.update({
      where: { id: meetingId },
      data: {
        summary: summaryText,
        decisions: decisionsText,
        status: 'completed',
      },
    });

    // Create action items
    if (Array.isArray(analysis.actionItems)) {
      for (const item of analysis.actionItems) {
        await prisma.actionItem.create({
          data: {
            description: item.description,
            owner: item.owner,
            dueDate: item.dueDate ? new Date(item.dueDate) : null,
            meetingId,
          },
        });
      }
    }
  } catch (error) {
    console.error('Meeting processing error:', error);
    await prisma.meeting.update({
      where: { id: meetingId },
      data: { status: 'failed' },
    });
  }
}