import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// POST /api/users/[id]/restore - Restore soft-deleted user
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication and role
    const token = await getToken({ req: request })
    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Only ADMIN can restore users
    if (token.role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Forbidden - Admin access required" }, { status: 403 })
    }

    // Await params in Next.js 15
    const { id } = await params

    // Check if user exists and is actually deleted
    const deletedUser = await prisma.user.findUnique({
      where: { id: id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        deletedAt: true,
        createdAt: true,
        updatedAt: true,
      }
    })

    if (!deletedUser) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })
    }

    if (!deletedUser.deletedAt) {
      return NextResponse.json({ success: false, error: "User is not deleted" }, { status: 400 })
    }

    // Restore user by clearing deletedAt
    const restoredUser = await prisma.user.update({
      where: { id: id },
      data: { deletedAt: null },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        deletedAt: true,
        createdAt: true,
        updatedAt: true,
      }
    })

    return NextResponse.json({ 
      success: true, 
      message: "User restored successfully",
      data: restoredUser 
    })
  } catch (error) {
    console.error("Error restoring user:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
