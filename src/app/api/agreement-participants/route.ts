import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const [agreements, participants] = await db.$transaction([
      db.agreement.findMany({
        select: {
          id: true,
          subject: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      db.participant.findMany({
        select: {
          id: true,
          name: true,
        },
        orderBy: {
          id: "desc",
        },
      }),
    ]);

    return NextResponse.json({
      agreements,
      participants,
    });
  } catch (error) {
    console.error("Error fetching data:", error);
    return NextResponse.json(
      { error: "Failed to fetch data" },
      { status: 500 }
    );
  }
}
