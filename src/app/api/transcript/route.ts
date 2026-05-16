import { NextRequest, NextResponse } from "next/server";
import { experimental_transcribe as transcribe } from "ai";
import { openai } from "@ai-sdk/openai";
import { supabase } from "@/lib/supabase";

const TRANSCRIBE_MODEL = process.env.TRANSCRIBE_MODEL || "whisper-1";

export async function POST(req: NextRequest) {
  const { publicUrl, postId, userId } = await req.json();

  if (typeof publicUrl !== "string" || !publicUrl) {
    return NextResponse.json({ error: "No audio/video URL provided" }, { status: 400 });
  }

  try {
    const audioRes = await fetch(publicUrl);
    if (!audioRes.ok) {
      return NextResponse.json({ error: `Failed to fetch audio: ${audioRes.status}` }, { status: 400 });
    }

    const audioBytes = new Uint8Array(await audioRes.arrayBuffer());
    const { text } = await transcribe({
      model: openai.transcription(TRANSCRIBE_MODEL),
      audio: audioBytes,
    });

    const transcript = text ?? "";

    // Persist transcript if postId and userId provided
    if (postId && userId) {
      await supabase.from("analyses").upsert(
        {
          post_id: postId,
          user_id: userId,
          analysis_type: "text",
          transcript,
        },
        { onConflict: "post_id,user_id,analysis_type" }
      );
    }

    return NextResponse.json({ transcript }, { status: 200 });
  } catch (err) {
    console.error("[/api/transcript] Error:", err);
    return NextResponse.json({ error: "Transcription failed" }, { status: 500 });
  }
}
