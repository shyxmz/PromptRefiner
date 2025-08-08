import dbConnect from '../../../lib/db';
import Prompt from '../../../lib/models/Prompt';
import { NextResponse } from 'next/server';

// to get all the prompts
export async function GET() {
  await dbConnect();
  try {
    const prompts = await Prompt.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: prompts });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Server Error' }, { status: 500 });
  }
}

// to create a new prompt
export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const prompt = await Prompt.create(body);
    return NextResponse.json({ success: true, data: prompt }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Server Error' }, { status: 500 });
  }
}