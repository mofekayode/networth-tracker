import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import type { Account } from "@/generated/prisma/client";

export async function GET() {
  const accounts: Account[] = await prisma.account.findMany({
    orderBy: { institution: "asc" },
  });
  return NextResponse.json(accounts);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const account: Account = await prisma.account.create({
    data: {
      name: body.name,
      type: body.type,
      institution: body.institution,
      currentBalance: body.currentBalance || 0,
      isDebt: body.isDebt || false,
    },
  });
  return NextResponse.json(account);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const account: Account = await prisma.account.update({
    where: { id: body.id },
    data: {
      name: body.name,
      type: body.type,
      institution: body.institution,
      currentBalance: body.currentBalance,
      isDebt: body.isDebt,
      isActive: body.isActive,
    },
  });
  return NextResponse.json(account);
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.account.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
