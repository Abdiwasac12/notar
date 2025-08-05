import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";

export async function GET() {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const officers = await db.notaryOfficer.findMany({
      select: {
        id: true,
        name: true,
        office: true, // include office
      },
      orderBy: {
        name: "asc",
      },
    });
    return NextResponse.json(officers);
  } catch (error) {
    console.error("Error fetching notary officers:", error);
    return NextResponse.json(
      { error: "Failed to fetch notary officers" },
      { status: 500 }
    );
  }
}
