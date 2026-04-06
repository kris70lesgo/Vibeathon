import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/client";

type CommentRecord = {
  id: string;
  author_name: string;
  body: string;
  created_at: string;
};

function ensureClient() {
  const client = createSupabaseServerClient();
  if (!client) {
    return null;
  }
  return client;
}

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug")?.trim();

  if (!slug) {
    return NextResponse.json({ error: "Missing slug" }, { status: 400 });
  }

  const client = ensureClient();
  if (!client) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const { data, error } = await client
    .from("comments")
    .select("id, author_name, body, created_at")
    .eq("story_slug", slug)
    .order("created_at", { ascending: false });

  if (error) {
    if (error.code === "PGRST205") {
      return NextResponse.json({ comments: [], warning: "Comments table is not initialized" });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ comments: (data ?? []) as CommentRecord[] });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    slug?: string;
    body?: string;
    authorName?: string;
  };

  const slug = body.slug?.trim();
  const commentBody = body.body?.trim();
  const authorName = body.authorName?.trim() || "A. Reader";

  if (!slug || !commentBody) {
    return NextResponse.json({ error: "Missing slug or comment body" }, { status: 400 });
  }

  const client = ensureClient();
  if (!client) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const { data, error } = await client
    .from("comments")
    .insert({
      story_slug: slug,
      author_name: authorName,
      body: commentBody
    })
    .select("id, author_name, body, created_at")
    .single();

  if (error) {
    if (error.code === "PGRST205") {
      return NextResponse.json(
        {
          error:
            "Comments table is not initialized. Run supabase/schema.sql in your Supabase SQL editor first."
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ comment: data as CommentRecord }, { status: 201 });
}
