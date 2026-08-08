import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { logEntries, categories } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get("limit") || "100");

    const logs = await db
      .select({
        id: logEntries.id,
        title: logEntries.title,
        content: logEntries.content,
        mood: logEntries.mood,
        isFavorite: logEntries.isFavorite,
        createdAt: logEntries.createdAt,
        updatedAt: logEntries.updatedAt,
        category: {
          id: categories.id,
          name: categories.name,
          icon: categories.icon,
          color: categories.color,
        },
      })
      .from(logEntries)
      .leftJoin(categories, eq(logEntries.categoryId, categories.id))
      .where(eq(logEntries.userId, parseInt(session.user.id)))
      .orderBy(desc(logEntries.createdAt))
      .limit(limit);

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

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, content, mood, categoryId, isFavorite } = await request.json();

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    const newLog = await db
      .insert(logEntries)
      .values({
        title,
        content,
        mood: mood || null,
        categoryId: categoryId || null,
        isFavorite: isFavorite || false,
        userId: parseInt(session.user.id),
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
