// Pinecone vector db setup 
import { Pinecone } from "@pinecone-database/pinecone";

if(!process.env.PINECONE_API_KEY){
    throw new Error("Please set the PINECONE_API_KEY in the .env.local file")
}

const pinecone = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY
})

export const index = pinecone.index("prompt-engineering-guide")