import textToSpeech from '@google-cloud/text-to-speech';
import { NextResponse } from 'next/server';

let client;
if (process.env.FIREBASE_PRIVATE_KEY) {
  try {
    client = new textToSpeech.TextToSpeechClient({
      credentials: {
        client_email: process.env.FIREBASE_CLIENT_EMAIL,
        private_key: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      },
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
    });
  } catch (error) {
    console.error("TTS Client Init Error:", error);
  }
}

export async function POST(req) {
  try {
    if (!client) {
      return NextResponse.json({ error: "TTS client not configured properly." }, { status: 500 });
    }

    const { text } = await req.json();

    if (!text) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 });
    }

    // Limit text to avoid huge costs/latency
    const safeText = text.substring(0, 1000);

    const request = {
      input: { text: safeText },
      // Select the language and Neural2 voice
      voice: { languageCode: 'en-US', name: 'en-US-Neural2-F' },
      // Select the type of audio encoding
      audioConfig: { audioEncoding: 'MP3' },
    };

    const [response] = await client.synthesizeSpeech(request);
    
    // Return the binary audio content directly as Base64 string for the frontend
    const base64Audio = Buffer.from(response.audioContent).toString('base64');
    
    return NextResponse.json({ audioContent: base64Audio });
  } catch (error) {
    console.error('Error generating speech:', error);
    return NextResponse.json({ error: "Failed to generate speech" }, { status: 500 });
  }
}
