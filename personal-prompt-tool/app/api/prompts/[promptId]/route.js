// for deleting a specific prompt
import dbConnect from "../../../../lib/db";
import Prompt from "../../../../lib/models/Prompt";
import { NextResponse } from "next/server";

export async function DELETE(req, {params}){
    await dbConnect();
    try{
        const deletePrompt = await Prompt.deleteOne({_id: params.promptId});
        if(!deletePrompt.deletedCount){
            return NextResponse.json({success: false, error: "Prompt Not found"}, {status: 404})
        }
    }catch(error){
        return NextResponse.json({success: false, error: "Server error"}, {status: 500})
    }
}