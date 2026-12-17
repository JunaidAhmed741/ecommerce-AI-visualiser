import { NextResponse } from "next/server";
import { getBooked } from "@/lib/data";
import { firstBookable, lastBookable, ymd, CAPACITY } from "@/lib/schedule";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const from = ymd(firstBookable());
    const to = ymd(lastBookable());
    const booked = await getBooked(from, to);
    return NextResponse.json({ from, to, capacity: CAPACITY, booked });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not load availability" }, { status: 500 });
  }
}
