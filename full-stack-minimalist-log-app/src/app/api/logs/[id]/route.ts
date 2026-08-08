import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { logEntries } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const { id } = await params;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const log = await db
      .select()
      .from(logEntries)
      .where(
        and(
          eq(logEntries.id, parseInt(id)),
          eq(logEntries.userId, parseInt(session.user.id))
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
    const { id } = await params;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, content, mood, categoryId, isFavorite } = await request.json();

    const updatedLog = await db
      .update(logEntries)
      .set({
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
        ...(mood !== undefined && { mood }),
        ...(categoryId !== undefined && { categoryId }),
        ...(isFavorite !== undefined && { isFavorite }),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(logEntries.id, parseInt(id)),
          eq(logEntries.userId, parseInt(session.user.id))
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
    const { id } = await params;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const deletedLog = await db
      .delete(logEntries)
      .where(
        and(
          eq(logEntries.id, parseInt(id)),
          eq(logEntries.userId, parseInt(session.user.id))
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
