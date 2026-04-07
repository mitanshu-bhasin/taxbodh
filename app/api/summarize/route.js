import { NextResponse } from "next/server";
const { GoogleGenerativeAI } = require("@google/generative-ai");

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const { userId, chatLog } = await request.json();

    if (!userId || !chatLog) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const { getAdminDb } = await import("@/lib/firebase-admin");
    const { FieldValue } = await import("firebase-admin/firestore");
    const db = getAdminDb();
    
    const userRef = db.collection("users").doc(userId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `Please provide a brief, concise summary of the most important takeaways from this user conversation. Focus only on permanent context (e.g. facts about the user, key tax events discussed). Do not summarize standard greetings.\n\nConversation Log:\n${chatLog}`;

    const result = await model.generateContent(prompt);
    const summaryText = result.response.text();

    await userRef.set({
      pastSummaries: FieldValue.arrayUnion(summaryText)
    }, { merge: true });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[/api/summarize] Error:", error);
    return NextResponse.json({ error: "Failed to summarize" }, { status: 500 });
  }
}
