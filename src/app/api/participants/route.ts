import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const participants = await db.participant.findMany({
      select: {
        id: true,
        name: true,
        role: true,
        image: true,
        client: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });
    return NextResponse.json(participants);
  } catch (error) {
    console.error("Error fetching participants:", error);
    return NextResponse.json(
      { error: "Failed to fetch participants" },
      { status: 500 }
    );
  }
}
