import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const buckets = await prisma.expenseBucket.findMany({
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json(buckets);
  } catch (error) {
    console.error("GET /api/expenses error:", error);
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const bucket = await prisma.expenseBucket.create({
      data: {
        name: body.name,
        amount: body.amount,
      },
    });
    return NextResponse.json(bucket);
  } catch (error) {
    console.error("POST /api/expenses error:", error);
    return NextResponse.json({ error: "Failed to create expense" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const bucket = await prisma.expenseBucket.update({
      where: { id: body.id },
      data: {
        name: body.name,
        amount: body.amount,
      },
    });
    return NextResponse.json(bucket);
  } catch (error) {
    console.error("PUT /api/expenses error:", error);
    return NextResponse.json({ error: "Failed to update expense" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    await prisma.expenseBucket.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/expenses error:", error);
    return NextResponse.json({ error: "Failed to delete expense" }, { status: 500 });
  }
}
