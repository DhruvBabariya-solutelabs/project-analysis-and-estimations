import { NextRequest } from "next/server";
import { runAnalysisPipeline, validateRequirements } from "@/lib/claudeAgent";
import type { StreamEvent } from "@/lib/types";

export const maxDuration = 300;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { requirements } = body;

    if (!requirements || typeof requirements !== "string" || requirements.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Requirements text is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return new Response(
        JSON.stringify({ error: "ANTHROPIC_API_KEY is not configured" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const validation = await validateRequirements(requirements);
    if (!validation.valid) {
      return new Response(
        JSON.stringify({
          error: `This doesn't look like a software project requirement. ${validation.reason} Please describe a software project you'd like analyzed.`,
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const writer = (event: StreamEvent) => {
          const data = `data: ${JSON.stringify(event)}\n\n`;
          controller.enqueue(encoder.encode(data));
        };

        try {
          const result = await runAnalysisPipeline(requirements, writer);
          const finalEvent: StreamEvent = {
            type: "complete",
            message: "Analysis complete",
            data: result,
          };
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(finalEvent)}\n\n`));
        } catch (error) {
          const errorEvent: StreamEvent = {
            type: "error",
            message: error instanceof Error ? error.message : "An unexpected error occurred",
          };
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(errorEvent)}\n\n`));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Internal server error",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
