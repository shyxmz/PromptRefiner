import mongoose from "mongoose";

const PromptSchema = new mongoose.Schema({
    title:{
        type: String,
        default: "Untitled Prompt"
    },
    originalPrompt:{
        type: String,
        required: true,
    },
    refinedPrompt:{
        type: String,
        required: true,
    },
    targetAgent:{
        type:String,
        required:true,
    },
    createdAt:{
        type: Date,
        default: Date.now
    }
})

export default mongoose.models.Prompt || mongoose.model('Prompt', PromptSchema)