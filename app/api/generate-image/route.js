import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const { prompt, userId } = await request.json();

    if (!prompt) {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
    }

    // Enhance prompt for premium tax-related visual
    const enhancedPrompt = `Professional 3D illustration of: ${prompt}. High quality, cinematic lighting, modern corporate style, emerald and gold accents, clear visual metaphors for Indian tax laws, 8k resolution, trending on ArtStation.`;

    // 1. Generate Image URL from Pollinations.ai
    const seed = Math.floor(Math.random() * 100000);
    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(enhancedPrompt)}?width=1024&height=1024&nologo=true&seed=${seed}`;

    // 2. Fetch the image buffer
    const response = await fetch(imageUrl);
    if (!response.ok) throw new Error(`Pollinations fetch failed: ${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());

    // 3. Upload to Firebase Storage using shared Admin app
    const { getAdminApp } = await import("@/lib/firebase-admin");
    const { getStorage } = await import("firebase-admin/storage");

    const adminApp = getAdminApp();
    const storage = getStorage(adminApp);
    const bucket = storage.bucket(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET);

    const fileName = `generated_viz/${userId || "guest"}_${Date.now()}.png`;
    const file = bucket.file(fileName);

    await file.save(buffer, {
      metadata: { contentType: "image/png" },
      public: true,
    });

    // 4. Construct public URL
    const publicUrl = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(fileName)}?alt=media`;

    return NextResponse.json({ url: publicUrl });
  } catch (error) {
    console.error("[/api/generate-image] Error:", error);
    return NextResponse.json({ error: "Image generation failed" }, { status: 500 });
  }
}
