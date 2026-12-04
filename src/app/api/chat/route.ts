/**
 * Chat API endpoint with streaming support
 */

import { NextRequest, NextResponse } from 'next/server';
import { getRagPipeline } from '@/lib/rag';
import { ChatRequest } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { message, documentIds, sessionId, temperature, topK, model } = body;

    if (!message || !message.trim()) {
      return NextResponse.json(
        { success: false, error: 'Message is required' },
        { status: 400 }
      );
    }

    if (!documentIds || documentIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'At least one document must be selected' },
        { status: 400 }
      );
    }

    const pipeline = getRagPipeline();
    await pipeline.initialize();

    const result = await pipeline.query({
      message,
      documentIds,
      sessionId,
      temperature,
      topK,
      model,
    });

    // Return streaming response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        // Send start event
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({
          type: 'start',
          messageId: result.message.id,
          sources: result.message.sources,
          metadata: result.message.metadata,
        })}\n\n`));

        // Simulate streaming by chunking the response
        const words = result.message.content.split(' ');
        let accumulated = '';

        for (let i = 0; i < words.length; i++) {
          accumulated += words[i] + (i < words.length - 1 ? ' ' : '');
          
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({
            type: 'token',
            token: words[i] + (i < words.length - 1 ? ' ' : ''),
          })}\n\n`));

          // Small delay for streaming effect
          await new Promise(resolve => setTimeout(resolve, 30));
        }

        // Send complete event
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({
          type: 'complete',
          content: result.message.content,
          sources: result.message.sources,
          metadata: result.message.metadata,
          sessionId: result.sessionId,
        })}\n\n`));

        controller.close();
      },
    });

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Chat error:', error);
    
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({
          type: 'error',
          error: error instanceof Error ? error.message : 'Unknown error',
        })}\n\n`));
        controller.close();
      },
    });

    return new NextResponse(stream, {
      status: 500,
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  }
}