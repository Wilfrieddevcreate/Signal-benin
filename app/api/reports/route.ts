import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reportSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const category = searchParams.get("category");
  const status = searchParams.get("status");
  const priority = searchParams.get("priority");
  const sort = searchParams.get("sort"); // "priority" or default "date"

  const where: Record<string, string> = {};
  if (category) where.category = category;
  if (status) where.status = status;
  if (priority) where.priority = priority;

  const reports = await prisma.report.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  // Sort by priority if requested (urgent first)
  if (sort === "priority") {
    const priorityOrder: Record<string, number> = { urgent: 0, high: 1, normal: 2, low: 3 };
    reports.sort((a, b) => (priorityOrder[a.priority] ?? 2) - (priorityOrder[b.priority] ?? 2));
  }

  return NextResponse.json(reports);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = reportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Données invalides", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    if (!body.imageUrl) {
      return NextResponse.json(
        { error: "La photo est obligatoire" },
        { status: 400 }
      );
    }

    const report = await prisma.report.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        category: parsed.data.category,
        address: parsed.data.address,
        imageUrl: body.imageUrl,
        latitude: parsed.data.latitude ?? null,
        longitude: parsed.data.longitude ?? null,
      },
    });

    return NextResponse.json(report, { status: 201 });
  } catch (err) {
    console.error("Report creation error:", err);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}
