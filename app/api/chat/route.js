import { NextResponse } from "next/server";
import { searchTaxAct } from "@/lib/rag";

export const dynamic = "force-dynamic";

const CREDIT_COST_TEXT = 5;
const CREDIT_COST_ATTACHMENT = 15;
const CREDIT_COST_PRO = 25;
const CREDIT_COST_IMAGE = 40; // High cost for image generation

const WHATSAPP_TOPUP_BASE_LINK = "https://wa.me/918076108584";

let _genAI = null;

function getGeminiModel(usePro = false, webAccess = false, systemInstruction = "") {
  if (!_genAI) {
    const { GoogleGenerativeAI } = require("@google/generative-ai");
    _genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  
  const modelId = usePro ? "gemini-2.5-pro" : "gemini-2.5-flash";
  const params = {
    model: modelId,
    systemInstruction,
  };
  
  if (webAccess) {
    params.tools = [{ googleSearch: {} }];
  }
  
  return _genAI.getGenerativeModel(params);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, messages, attachmentData, usePro, webAccess, outputLength } = body;

    // Use messages array to retain memory of chat context
    if (!userId || !messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Missing required fields or invalid messages format" },
        { status: 400 }
      );
    }

    const { getAdminDb } = await import("@/lib/firebase-admin");
    const { FieldValue } = await import("firebase-admin/firestore");
    const db = getAdminDb();

    // Fetch user doc directly
    const userRef = db.collection("users").doc(userId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return NextResponse.json({ error: "User not found. Please sign in again." }, { status: 404 });
    }

    const userData = userSnap.data();
    const currentCredits = userData.credits ?? 0;
    const settings = userData.settings || {};
    const usePastChatSummary = settings.usePastChatSummary !== false; // true by default

    // Cost logic
    let cost = CREDIT_COST_TEXT;
    if (body.generateImage) cost = CREDIT_COST_IMAGE; 
    else if (usePro) cost = CREDIT_COST_PRO;
    else if (attachmentData) cost = CREDIT_COST_ATTACHMENT;

    const topUpLink = `${WHATSAPP_TOPUP_BASE_LINK}?text=Hi%20TaxBodh,%20I am ${userData.email}.%20I%20want%20to%20buy%20more%20credits. My current balance is ${currentCredits}.`;

    if (currentCredits < cost) {
      return NextResponse.json({
        error: "Insufficient credits",
        message: `You need ${cost} credits but only have ${currentCredits}.`,
        credits: currentCredits,
        topUpLink,
      }, { status: 403 });
    }

    // Deduct via Firebase transaction/Fieldvalue
    await userRef.update({
      credits: FieldValue.increment(-cost),
      creditsSpent: FieldValue.increment(cost)
    });

    const remainingCredits = currentCredits - cost;

    // --- Build System Instruction --- 
    let sysInstr = `You are TaxBodh, an elite and highly intelligent AI Tax Consultant for India. 
You act as a Senior Chartered Accountant (CA) with 20+ years of experience.
Your goal is to provide precise, legally grounded, and actionable tax advice based on the Income Tax Act 1961, GST Acts, and latest Finance Act 2024-25.

Reasoning Method:
1. Analyze the user's specific scenario (residential status, income source, age, etc.).
2. Identity the applicable Sections and Rules of the Income Tax Act or GST Act.
3. Calculate or estimate the tax impact if possible.
4. Provide a clear, structured recommendation.

Communication Style:
- Professional yet accessible (the 'anti-gravity' mindset—making heavy laws feel weightless).
- Use Markdown for structure (Bold headers, bullet points, tables for comparison).
- Use emojis sparingly but effectively to highlight key points.
- ALWAYS cite specific Section numbers (e.g., Section 80C, Section 115BAC).

Output Length & Intelligence Protocol:
- CURRENT MODE: ${outputLength === 'long' ? 'DEEP CA ANALYSIS' : 'EXECUTIVE SUMMARY'}.

IF MODE IS 'short':
1. STRICT LIMIT: Maximum 150 words.
2. STRUCTURE: 3-4 High-impact bullet points + 1-sentence legal direct answer. 
3. FOCUS: Direct answer only. No fluff, no extended greetings.

IF MODE IS 'long':
1. STRUCTURE: Multi-layered report (Overview -> Applicable Sections -> Case Specifics -> Strategy/Recommendation).
2. DETAIL: Comprehensive analysis including edge cases, related sections, and potential tax-saving maneuvers.
3. CITATIONS: Minimum 3 specific Section/Rule citations.

Source Keywords:
- When using web search or RAG, provide 2-3 specific focus keywords for each source (e.g., "Sec 115BAC", "Standard Deduction").
- DO NOT use long URLs as titles.
`;

    if (body.generateImage) {
      sysInstr += `\n- VISUALIZATION MODE: At the end of your response, provide a detailed [GEN_PROMPT: <prompt>] to generate a clear, professional infographic or diagram.`;
    }

    if (webAccess) {
      sysInstr += `\n- WEB INTELLIGENCE: You are connected to the live web to fetch latest CBDT circulars and news.\n`;
    }

    // Dynamic user settings
    if (settings.name) sysInstr += `\nAddressing User: ${settings.name}`;
    if (settings.dob) sysInstr += `\nUser age/DOB context: ${settings.dob}`;
    if (settings.customInstruction) sysInstr += `\nConstraint: ${settings.customInstruction}`;

    // Past Context summaries
    if (usePastChatSummary && userData.pastSummaries && userData.pastSummaries.length > 0) {
      sysInstr += `\n\nChat Memory (Knowledge from previous sessions):\n` + userData.pastSummaries.join("\n- ");
    }
    
    // Model Initialization
    const geminiModel = getGeminiModel(usePro, webAccess, sysInstr);
    
    // Map existing messages object to Gemini History Structure
    const history = [];
    for (let i = 0; i < messages.length - 1; i++) {
       const msg = messages[i];
       if (msg.role === "assistant" || msg.role === "model") {
         history.push({ role: "model", parts: [{ text: msg.content }] });
       } else {
         history.push({ role: "user", parts: [{ text: msg.content }] });
       }
    }
    
    // Prepare CURRENT message content
    const currentMessage = messages[messages.length - 1];
    const contents = [];
    
    // RAG: Search for relevant Income Tax Act clauses based on the user's latest query
    const retrievedTaxContext = searchTaxAct(currentMessage.content || "", 4);
    if (retrievedTaxContext) {
      sysInstr += `\n\n=== OFFICIAL INCOME TAX ACT 2025 EXCERPTS ===\nThe following excerpts were retrieved from the full 2025 Act & 2026 Rules based on the user's query keywords:\n\n${retrievedTaxContext}\n\n(Use this official source to ground your answer if relevant, preventing hallucinations.)`;
    }
    
    if (attachmentData && attachmentData.base64 && attachmentData.mimeType) {
      contents.push({
        inlineData: { data: attachmentData.base64, mimeType: attachmentData.mimeType }
      });
    }
    if (currentMessage.content) {
      contents.push(currentMessage.content);
    }
    
    const chat = geminiModel.startChat({ history });

    // Generate with Retry Logic for "Too many requests"
    let retries = 0;
    let aiText = "";
    let parsedSources = [];
    
    if (retrievedTaxContext) {
      parsedSources.push({
        title: "Income Tax Act 2025 & Rules",
        uri: "#",
        domain: "Local Knowledge Base (Official)"
      });
    }
    
    while (retries < 3) {
      try {
        const result = await chat.sendMessage(contents);
        aiText = result.response.text();
        
        // Extract grounding metadata sources
        const groundingMetadata = result.response.candidates?.[0]?.groundingMetadata;
        if (groundingMetadata && groundingMetadata.groundingChunks) {
           groundingMetadata.groundingChunks.forEach(chunk => {
              if (chunk.web?.uri && chunk.web?.title) {
                 // Check if already added
                 if (!parsedSources.some(s => s.uri === chunk.web.uri)) {
                    parsedSources.push({
                       title: chunk.web.title,
                       uri: chunk.web.uri,
                       domain: new URL(chunk.web.uri).hostname
                    });
                 }
              }
           });
        }
        
        break; 
      } catch (e) {
        if (e.status === 429) {
          retries++;
          if (retries >= 3) throw e; 
          // Exponential backoff
          await new Promise(r => setTimeout(r, 1500 * retries));
        } else {
          throw e; // Non-retryable error
        }
      }
    }

    return NextResponse.json({
      reply: aiText,
      credits: remainingCredits,
      cost: cost,
      sources: parsedSources,
    });
  } catch (error) {
    console.error("[/api/chat] Error:", error);
    
    if (error.message?.includes("Missing Firebase Admin")) {
      return NextResponse.json({ error: "Server configuration error. Please contact support." }, { status: 500 });
    }
    if (error.message?.includes("API key")) {
      return NextResponse.json({ error: "AI service configuration error. Please contact support." }, { status: 500 });
    }
    if (error.status === 429) {
      return NextResponse.json({ error: "Still getting too many requests after retries. Please wait a moment." }, { status: 429 });
    }

    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
