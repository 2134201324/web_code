import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { logEntries, categories } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

function getUserId(session: { user?: { id?: string } } | null): number | null {
  const id = session?.user?.id;
  if (!id) return null;
  const num = parseInt(id, 10);
  return isNaN(num) ? null : num;
}

export async function GET(request: Request) {
  try {
    const session = await auth();
    const userId = getUserId(session);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get("limit") || "100", 10);
    const favorite = url.searchParams.get("favorite") === "true";

    const safeLimit = isNaN(limit) || limit < 1 || limit > 500 ? 100 : limit;

    let query = db
      .select({
        id: logEntries.id,
        title: logEntries.title,
        content: logEntries.content,
        mood: logEntries.mood,
        isFavorite: logEntries.isFavorite,
        createdAt: logEntries.createdAt,
        updatedAt: logEntries.updatedAt,
        categoryId: logEntries.categoryId,
        category: {
          id: categories.id,
          name: categories.name,
          icon: categories.icon,
          color: categories.color,
        },
      })
      .from(logEntries)
      .leftJoin(categories, eq(logEntries.categoryId, categories.id))
      .where(eq(logEntries.userId, userId))
      .orderBy(desc(logEntries.createdAt))
      .limit(safeLimit);

    const logs = await query;

    if (favorite) {
      return NextResponse.json(logs.filter((l) => l.isFavorite));
    }

    return NextResponse.json(logs);
  } catch (error) {
    console.error("Logs fetch error:", error);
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

    const { title, content, mood, categoryId, isFavorite } = await request.json();

    if (!title?.trim() || !content?.trim()) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    const newLog = await db
      .insert(logEntries)
      .values({
        title: title.trim(),
        content: content.trim(),
        mood: mood || null,
        categoryId: categoryId || null,
        isFavorite: isFavorite || false,
        userId,
      })
      .returning();

    return NextResponse.json(newLog[0], { status: 201 });
  } catch (error) {
    console.error("Log creation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
