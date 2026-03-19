import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Non disponible en production" }, { status: 403 });
  }

  const existing = await prisma.admin.findUnique({
    where: { email: "admin@urban.bj" },
  });

  if (existing) {
    return NextResponse.json({ message: "Admin existe déjà", email: existing.email });
  }

  const admin = await prisma.admin.create({
    data: {
      email: "admin@urban.bj",
      password: await hashPassword("admin123"),
    },
  });

  return NextResponse.json({
    message: "Admin créé",
    email: admin.email,
  });
}
