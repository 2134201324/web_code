import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { logEntries } from "@/db/schema";
import { eq, and } from "drizzle-orm";

function getUserId(session: { user?: { id?: string } } | null): number | null {
  const id = session?.user?.id;
  if (!id) return null;
  const num = parseInt(id, 10);
  return isNaN(num) ? null : num;
}

function parseId(id: string): number | null {
  const num = parseInt(id, 10);
  return isNaN(num) || num <= 0 ? null : num;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const userId = getUserId(session);
    const { id } = await params;
    const logId = parseId(id);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!logId) {
      return NextResponse.json({ error: "Invalid log ID" }, { status: 400 });
    }

    const log = await db
      .select()
      .from(logEntries)
      .where(
        and(
          eq(logEntries.id, logId),
          eq(logEntries.userId, userId)
        )
      )
      .limit(1);

    if (!log[0]) {
      return NextResponse.json({ error: "Log not found" }, { status: 404 });
    }

    return NextResponse.json(log[0]);
  } catch (error) {
    console.error("Log fetch error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const userId = getUserId(session);
    const { id } = await params;
    const logId = parseId(id);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!logId) {
      return NextResponse.json({ error: "Invalid log ID" }, { status: 400 });
    }

    const { title, content, mood, categoryId, isFavorite } = await request.json();

    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (title !== undefined) updateData.title = title.trim();
    if (content !== undefined) updateData.content = content.trim();
    if (mood !== undefined) updateData.mood = mood || null;
    if (categoryId !== undefined) updateData.categoryId = categoryId || null;
    if (isFavorite !== undefined) updateData.isFavorite = isFavorite;

    const updatedLog = await db
      .update(logEntries)
      .set(updateData)
      .where(
        and(
          eq(logEntries.id, logId),
          eq(logEntries.userId, userId)
        )
      )
      .returning();

    if (!updatedLog[0]) {
      return NextResponse.json({ error: "Log not found" }, { status: 404 });
    }

    return NextResponse.json(updatedLog[0]);
  } catch (error) {
    console.error("Log update error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const userId = getUserId(session);
    const { id } = await params;
    const logId = parseId(id);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!logId) {
      return NextResponse.json({ error: "Invalid log ID" }, { status: 400 });
    }

    const deletedLog = await db
      .delete(logEntries)
      .where(
        and(
          eq(logEntries.id, logId),
          eq(logEntries.userId, userId)
        )
      )
      .returning();

    if (!deletedLog[0]) {
      return NextResponse.json({ error: "Log not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Log deleted successfully" });
  } catch (error) {
    console.error("Log deletion error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
