import { GoogleGenerativeAI } from '@google/generative-ai';
import { Pinecone } from '@pinecone-database/pinecone';
import PDFParser from 'pdf2json';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Replicate __dirname functionality in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

const KNOWLEDGE_BASE_DIR = path.resolve(__dirname, '../knowledge_base');
const PINECONE_INDEX_NAME = 'prompt-engineering-guide';
const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 200;

async function getEmbedding(text) {
  const model = genAI.getGenerativeModel({ model: "text-embedding-004"});
  const sanitizedText = text.replace(/\s+/g, ' ').trim();
  if (!sanitizedText) {
      console.warn("Skipping embedding for empty or whitespace-only text chunk.");
      return null;
  }
  const result = await model.embedContent(sanitizedText);
  return result.embedding.values;
}

// <-- UPDATED PDF PROCESSING FUNCTION using pdf2json
async function processPDF(filePath) {
  console.log(`Processing ${path.basename(filePath)}...`);
  const pdfParser = new PDFParser(null, 1);

  return new Promise((resolve, reject) => {
    pdfParser.on("pdfParser_dataError", errData => reject(errData.parserError) );
    pdfParser.on("pdfParser_dataReady", () => {
        const text = pdfParser.getRawTextContent();
        resolve(text);
    });
    pdfParser.loadPDF(filePath);
  });
}


function chunkText(text) {
  const chunks = [];
  for (let i = 0; i < text.length; i += CHUNK_SIZE - CHUNK_OVERLAP) {
    chunks.push(text.substring(i, i + CHUNK_SIZE));
  }
  return chunks;
}

async function main() {
  try {
    const index = pinecone.index(PINECONE_INDEX_NAME);
    console.log(`Accessing Pinecone index: ${PINECONE_INDEX_NAME}`);

    const files = await fs.readdir(KNOWLEDGE_BASE_DIR);
    const pdfFiles = files.filter(file => path.extname(file).toLowerCase() === '.pdf');

    for (const file of pdfFiles) {
      const filePath = path.join(KNOWLEDGE_BASE_DIR, file);
      const text = await processPDF(filePath);
      if (!text) {
          console.log(`Skipping ${file} due to processing error or empty content.`);
          continue;
      }
      const chunks = chunkText(text);
      console.log(`Created ${chunks.length} chunks for ${file}.`);

      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const embedding = await getEmbedding(chunk);
        
        if (!embedding) continue; 

        const vector = {
          id: `${file}-${i}`,
          values: embedding,
          metadata: {
            source: file,
            text: chunk,
          },
        };

        await index.upsert([vector]);
        console.log(`Upserted chunk ${i + 1}/${chunks.length} from ${file}`);
      }
    }
    console.log('Indexing complete!');
  } catch (error) {
    console.error('Error during indexing:', error);
  }
}

main();