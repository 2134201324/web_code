import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { eq } from "drizzle-orm";

function getUserId(session: { user?: { id?: string } } | null): number | null {
  const id = session?.user?.id;
  if (!id) return null;
  const num = parseInt(id, 10);
  return isNaN(num) ? null : num;
}

export async function GET() {
  try {
    const session = await auth();
    const userId = getUserId(session);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userCategories = await db
      .select()
      .from(categories)
      .where(eq(categories.userId, userId));

    return NextResponse.json(userCategories);
  } catch (error) {
    console.error("Categories fetch error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    const userId = getUserId(session);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, icon, color } = await request.json();

    if (!name?.trim() || !icon?.trim() || !color?.trim()) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const newCategory = await db
      .insert(categories)
      .values({
        name: name.trim(),
        icon: icon.trim(),
        color: color.trim(),
        userId,
      })
      .returning();

    return NextResponse.json(newCategory[0], { status: 201 });
  } catch (error) {
    console.error("Category creation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
