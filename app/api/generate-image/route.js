import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { prompt } = await request.json();

    if (!prompt) {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
    }

    // Enhance prompt for premium tax-related visual
    const enhancedPrompt = `Professional 3D illustration of: ${prompt}. High quality, cinematic lighting, modern corporate style, emerald and gold accents, clear visual metaphors for Indian tax laws, 8k resolution, trending on ArtStation.`;

    // Use Pollinations.ai for high-quality, fast image generation
    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(enhancedPrompt)}?width=1024&height=1024&nologo=true&seed=${Math.floor(Math.random() * 100000)}`;

    return NextResponse.json({ url: imageUrl });
  } catch (error) {
    console.error("[/api/generate-image] Error:", error);
    return NextResponse.json({ error: "Image generation failed" }, { status: 500 });
  }
}
