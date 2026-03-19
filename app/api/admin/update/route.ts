import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookies, hashPassword, signToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function PATCH(request: NextRequest) {
  const admin = await getAdminFromCookies();
  if (!admin) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { email, newPassword } = body as {
      email?: string;
      newPassword?: string;
    };

    if (!email && !newPassword) {
      return NextResponse.json(
        { error: "Rien à modifier" },
        { status: 400 }
      );
    }

    const updateData: Record<string, string> = {};

    if (email && email.trim()) {
      // Check if email is already taken by another admin
      const existing = await prisma.admin.findUnique({
        where: { email: email.trim() },
      });
      if (existing && existing.id !== admin.id) {
        return NextResponse.json(
          { error: "Cet email est déjà utilisé" },
          { status: 400 }
        );
      }
      updateData.email = email.trim();
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: "Le mot de passe doit contenir au moins 6 caractères" },
          { status: 400 }
        );
      }
      updateData.password = await hashPassword(newPassword);
    }

    const updated = await prisma.admin.update({
      where: { id: admin.id },
      data: updateData,
    });

    // Refresh token with new email if changed
    const token = signToken({ id: updated.id, email: updated.email });
    const cookieStore = await cookies();
    cookieStore.set("admin-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return NextResponse.json({
      success: true,
      email: updated.email,
    });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
