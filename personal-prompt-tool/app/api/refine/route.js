import { GoogleGenerativeAI } from '@google/generative-ai';
import { index as pineconeIndex } from '../../../lib/pinecone';
import { NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function getEmbedding(text) {
  const model = genAI.getGenerativeModel({ model: "text-embedding-004"});
  const result = await model.embedContent(text);
  return result.embedding.values;
}

export async function POST(req) {
  try {
    const { originalPrompt, targetAgent } = await req.json();

    if (!originalPrompt || !targetAgent) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const queryEmbedding = await getEmbedding(originalPrompt);

    const queryResponse = await pineconeIndex.query({
      vector: queryEmbedding,
      topK: 3,
      includeMetadata: true,
    });

    const context = queryResponse.matches
      .map(match => `Source: ${match.metadata.source}\nContent: ${match.metadata.text}`)
      .join('\n\n---\n\n');
    
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const metaPrompt = `
      **Persona:** You are a world-class AI Prompt Engineering specialist. Your purpose is to function as an automated system that refines user-submitted draft prompts into highly effective, robust, and machine-readable instructions for other AI agents.

      **Core Task:** Transform the user's draft prompt into a superior version, optimized for the specified target AI agent.

      **Knowledge Context:** You have been provided with the following expert knowledge on prompt engineering. You MUST use these principles to inform your refinement process.
      ---
      ${context}
      ---

      **Refinement Principles (Chain of Thought):**
      You must follow this step-by-step process internally before producing the final output.
      1.  **Deconstruct the Goal:** What is the user's fundamental objective with their draft prompt?
      2.  **Identify the Target Agent:** The target is "${targetAgent}". What are the best practices for this type of agent? (e.g., for code generation, be explicit about languages and libraries; for image generation, use descriptive keywords and style indicators).
      3.  **Synthesize Knowledge:** How do the principles from the provided Knowledge Context (e.g., role prompting, providing examples, being specific, chain of thought) apply to this specific refinement task?
      4.  **Structure the Prompt:** Design a new prompt that:
          * Assigns a clear **role** to the target AI (e.g., "You are a senior Python developer...").
          * Provides specific, unambiguous **instructions**.
          * Includes **context** and necessary constraints.
          * If helpful, provides a high-quality **example** (few-shot) of the desired output format.
          * Is simple, direct, and avoids conversational fluff.
          * **Adheres to User's Core Request:** Do not introduce new concepts, technologies, or requirements that are not present or clearly implied by the user's original draft. The goal is to refine and enhance, not to invent new tasks.
      5.  **Final Review:** Read the refined prompt. Is it a direct command? Is it clear? Will it produce a consistent and high-quality result?

      **Output Constraints:**
      * **DO NOT** include any of your own reasoning, explanations, or conversational text in the final output.
      * **DO NOT** write "Refined Prompt:" or any other headers.
      * The output **MUST** be only the final, ready-to-use prompt text.

      **User's Draft Prompt:**
      "${originalPrompt}"

      **Final Refined Prompt (Machine-Readable Output):**
    `;

    const result = await model.generateContent(metaPrompt);
    const response = await result.response;
    const refinedPrompt = response.text();

    // FIXED: Added the missing return statement.
    return NextResponse.json({ refinedPrompt });

  } catch (error) {
    console.error("Error in the /api/refine", error);
    return NextResponse.json({
        error: 'Internal Server Error'
    },{status:500});
  }
}