import { NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || "", // Ensure GROQ_API_KEY is in .env.local
});

export async function POST(req: Request) {
  try {
    const { imageUrl } = await req.json();

    if (!imageUrl) {
      return NextResponse.json({ error: "Image URL is required" }, { status: 400 });
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: "Groq API Key not configured" }, { status: 500 });
    }

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Extract structured data from this invoice. Return ONLY a JSON object with: vendor_name, date, items (array with name, qty, price), total_amount, and currency."
            },
            {
              type: "image_url",
              image_url: {
                url: imageUrl,
              },
            },
          ],
        },
      ],
      model: "meta-llama/llama-4-scout-17b-16e-instruct", // User specified model (Scout Llama 4)
      temperature: 0.1,
      response_format: { type: "json_object" },
    });

    const responseContent = completion.choices[0]?.message?.content;
    if (!responseContent) {
      throw new Error("No content returned from AI backbone.");
    }

    // Attempt to parse result
    try {
      const extractedData = JSON.parse(responseContent);
      return NextResponse.json(extractedData);
    } catch (parseError) {
      console.error("Parse Error:", responseContent);
      return NextResponse.json({ error: "AI returned malformed data. Please try again." }, { status: 500 });
    }

  } catch (error: any) {
    console.error("Extraction API Error:", error);
    
    // Handle specific Groq errors
    if (error?.status === 429) {
      return NextResponse.json({ error: "Groq rate limit exceeded. Please try again in 30 seconds." }, { status: 429 });
    }
    
    return NextResponse.json({ error: error.message || "Internal server error." }, { status: 500 });
  }
}
