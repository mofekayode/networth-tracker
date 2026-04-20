import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import type { ManualDebt } from "@/generated/prisma/client";

export async function GET() {
  const debts: ManualDebt[] = await prisma.manualDebt.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(debts);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const debt: ManualDebt = await prisma.manualDebt.create({
    data: {
      name: body.name,
      amount: body.amount,
      interestRate: body.interestRate || 0,
      minimumPayment: body.minimumPayment || 0,
      notes: body.notes || null,
    },
  });
  return NextResponse.json(debt);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const debt: ManualDebt = await prisma.manualDebt.update({
    where: { id: body.id },
    data: {
      name: body.name,
      amount: body.amount,
      interestRate: body.interestRate,
      minimumPayment: body.minimumPayment,
      notes: body.notes,
      isPaidOff: body.isPaidOff,
    },
  });
  return NextResponse.json(debt);
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.manualDebt.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
