import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookies } from "@/lib/auth";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const report = await prisma.report.findUnique({ where: { id } });

  if (!report) {
    return NextResponse.json({ error: "Signalement introuvable" }, { status: 404 });
  }

  return NextResponse.json(report);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminFromCookies();
  if (!admin) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();

  const validStatuses = ["pending", "in_progress", "resolved", "archived"];
  const validPriorities = ["low", "normal", "high", "urgent"];

  const updateData: Record<string, string> = {};

  if (body.status) {
    if (!validStatuses.includes(body.status)) {
      return NextResponse.json({ error: "Statut invalide" }, { status: 400 });
    }
    updateData.status = body.status;
  }

  if (body.priority) {
    if (!validPriorities.includes(body.priority)) {
      return NextResponse.json({ error: "Priorité invalide" }, { status: 400 });
    }
    updateData.priority = body.priority;
  }

  try {
    const report = await prisma.report.update({
      where: { id },
      data: updateData,
    });
    return NextResponse.json(report);
  } catch {
    return NextResponse.json({ error: "Signalement introuvable" }, { status: 404 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminFromCookies();
  if (!admin) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const { id } = await params;

  try {
    await prisma.report.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Signalement introuvable" }, { status: 404 });
  }
}
