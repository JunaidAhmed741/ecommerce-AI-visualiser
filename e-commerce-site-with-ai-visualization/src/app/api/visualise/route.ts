import { NextResponse } from "next/server";
import { db } from "@/db";
import { visualisations } from "@/db/schema";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

function buildPrompt(desc: string) {
  return [
    "You are an expert interior-design retoucher producing a photorealistic visualisation for a customer.",
    "Image 1 is the customer's real room photograph. Image 2 is the same photograph with a rough cut-out placement of the product(s) the customer wants to preview, showing the intended position and scale.",
    `Products to show: ${desc}.`,
    "Produce a single photorealistic image based on Image 1 with the product(s) naturally integrated at the position and scale shown in Image 2.",
    "Match the room's perspective, camera angle, lens, light direction, colour temperature and shadows. Add realistic contact shadows, reflections and occlusion. Pendant/ceiling lights must hang from the ceiling, wall items must be fixed flat to the wall, floor items must rest on the floor.",
    "Replace the flat cut-out look with a true photographic rendering of the product, keeping its shape, colour and finish. Do not change anything else in the room: keep the architecture, furniture, walls, floor, decor and framing identical. Output the full image with no text, borders or watermarks.",
  ].join(" ");
}

async function viaOpenAI(key: string, room: File, guide: File, prompt: string) {
  const fd = new FormData();
  fd.set("model", process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-1");
  fd.set("prompt", prompt);
  fd.set("size", "auto");
  fd.set("quality", "medium");
  fd.append("image[]", room, "room.png");
  fd.append("image[]", guide, "guide.png");
  const r = await fetch("https://api.openai.com/v1/images/edits", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: fd,
  });
  const j = (await r.json()) as { data?: { b64_json?: string }[]; error?: { message: string } };
  const b64 = j.data?.[0]?.b64_json;
  if (!r.ok || !b64) throw new Error(j.error?.message ?? "OpenAI image error");
  return { image: `data:image/png;base64,${b64}`, provider: "OpenAI" };
}

async function viaGemini(key: string, room: File, guide: File, prompt: string) {
  const toPart = async (f: File) => ({
    inlineData: { mimeType: f.type || "image/jpeg", data: Buffer.from(await f.arrayBuffer()).toString("base64") },
  });
  const model = process.env.GEMINI_IMAGE_MODEL ?? "gemini-2.5-flash-image";
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }, await toPart(room), await toPart(guide)] }],
    }),
  });
  const j = (await r.json()) as {
    candidates?: { content?: { parts?: { inlineData?: { mimeType?: string; data?: string } }[] } }[];
    error?: { message: string };
  };
  const part = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
  if (!r.ok || !part?.inlineData?.data) throw new Error(j.error?.message ?? "Gemini image error");
  return { image: `data:${part.inlineData.mimeType ?? "image/png"};base64,${part.inlineData.data}`, provider: "Gemini" };
}

export async function GET() {
  const configured = !!(process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY);
  return NextResponse.json({ configured });
}

export async function POST(req: Request) {
  const openai = process.env.OPENAI_API_KEY;
  const gemini = process.env.GEMINI_API_KEY;
  if (!openai && !gemini) {
    return NextResponse.json({ error: "not_configured" }, { status: 501 });
  }
  try {
    const fd = await req.formData();
    const room = fd.get("room");
    const guide = fd.get("guide");
    const desc = String(fd.get("description") ?? "");
    const slugs = JSON.parse(String(fd.get("slugs") ?? "[]")) as string[];
    if (!(room instanceof File) || !(guide instanceof File)) {
      return NextResponse.json({ error: "Please upload a room photo." }, { status: 400 });
    }
    if (room.size > 12 * 1024 * 1024) return NextResponse.json({ error: "Image too large (max 12MB)." }, { status: 413 });
    const prompt = buildPrompt(desc);
    const out = openai ? await viaOpenAI(openai, room, guide, prompt) : await viaGemini(gemini!, room, guide, prompt);
    await db.insert(visualisations).values({ mode: "ai", productSlugs: slugs });
    return NextResponse.json(out);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: (e as Error).message || "AI render failed" }, { status: 502 });
  }
}
