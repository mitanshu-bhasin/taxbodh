import fs from 'fs';
import path from 'path';

let cachedChunks = null;

// Clean text for better matching
function normalize(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
}

// Prepare chunks on first load
function loadAndChunkFile() {
  if (cachedChunks) return cachedChunks;

  const files = ['Income_Tax_Act_2025.txt', 'IT_Rules_2026.txt'];
  let allChunks = [];

  for (const fileName of files) {
    try {
      const filePath = path.join(process.cwd(), 'data', fileName);
      if (!fs.existsSync(filePath)) continue;

      const content = fs.readFileSync(filePath, 'utf-8');
      
      // Split by double newline to get distinct paragraphs/sections
      let rawChunks = content.split(/\n\s*\n/);
      
      // Further split giant sections to keep token sizes manageable
      for (let chunk of rawChunks) {
         if (chunk.length > 2000) {
            const subLines = chunk.split('\n');
            let currentSub = "";
            for(let line of subLines) {
                currentSub += line + "\n";
                if(currentSub.length > 1000) {
                   allChunks.push(currentSub);
                   currentSub = "";
                }
            }
            if(currentSub.trim()) allChunks.push(currentSub);
         } else {
            if (chunk.trim()) allChunks.push(chunk);
         }
      }
    } catch (error) {
      console.warn(`Failed to load ${fileName} for RAG:`, error.message);
    }
  }

  cachedChunks = allChunks.map(chunk => ({
    text: chunk,
    normalized: normalize(chunk)
  }));

  return cachedChunks;
}

export function searchTaxAct(query, topK = 5) {
  const chunks = loadAndChunkFile();
  if (!chunks || chunks.length === 0) return "";

  // Extract important keywords, ignoring tiny words
  const ignoreWords = ["what", "how", "why", "the", "and", "for", "with", "from", "this", "that", "are", "you", "can"];
  const queryTerms = normalize(query)
    .split(/\s+/)
    .filter(t => t.length > 2 && !ignoreWords.includes(t));
  
  if (queryTerms.length === 0) return "";

  // Score each chunk
  const scoredChunks = chunks.map((chunk, index) => {
    let score = 0;
    
    for (let term of queryTerms) {
       // Exact word matching for better precision
       const regex = new RegExp(`\\b${term}\\b`, 'g');
       const matches = chunk.normalized.match(regex);
       if (matches) {
           score += matches.length;
       }
       // Partial match fallback
       else if (chunk.normalized.includes(term)) {
           score += 0.5; 
       }
    }

    return { text: chunk.text, score, originalIndex: index };
  });

  // Filter hits, sort and get top K
  const hits = scoredChunks
    .filter(c => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
  
  if (hits.length === 0) return "";

  return hits.map(hit => hit.text.trim()).join("\n\n... [SECTION BREAK] ...\n\n");
}
