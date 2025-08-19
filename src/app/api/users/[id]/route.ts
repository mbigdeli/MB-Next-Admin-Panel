import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

// GET /api/users/[id] - Get single user
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication and role
    const token = await getToken({ req: request })
    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Only ADMIN can view users
    if (token.role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Forbidden - Admin access required" }, { status: 403 })
    }

    // Await params in Next.js 15
    const { id } = await params

    const user = await prisma.user.findUnique({
      where: { 
        id: id,
        deletedAt: null // Only get non-deleted users
      },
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

    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: user })
  } catch (error) {
    console.error("Error fetching user:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// PUT /api/users/[id] - Update user
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication and role
    const token = await getToken({ req: request })
    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Only ADMIN can update users
    if (token.role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Forbidden - Admin access required" }, { status: 403 })
    }

    // Await params in Next.js 15
    const { id } = await params

    const body = await request.json()
    const { email, name, role, isActive, password } = body

    // Build update data
    const updateData: any = {}
    if (email) updateData.email = email
    if (name) updateData.name = name
    if (role) updateData.role = role as "ADMIN" | "USER"
    if (typeof isActive === "boolean") updateData.isActive = isActive

    // Hash new password if provided
    if (password) {
      if (password.length < 6) {
        return NextResponse.json({ success: false, error: "Password must be at least 6 characters" }, { status: 400 })
      }
      updateData.password = await bcrypt.hash(password, 12)
    }

    const user = await prisma.user.update({
      where: { id: id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      }
    })

    return NextResponse.json({ success: true, data: user })
  } catch (error) {
    console.error("Error updating user:", error)
    if (error instanceof Error && error.message.includes("Record to update not found")) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })
    }
    if (error instanceof Error && error.message.includes("Unique constraint")) {
      return NextResponse.json({ success: false, error: "Email already exists" }, { status: 409 })
    }
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// DELETE /api/users/[id] - Delete user
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication and role
    const token = await getToken({ req: request })
    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Only ADMIN can delete users
    if (token.role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Forbidden - Admin access required" }, { status: 403 })
    }

    // Await params in Next.js 15
    const { id } = await params

    // Prevent admin from deleting themselves
    if (token.sub === id) {
      return NextResponse.json({ success: false, error: "Cannot delete your own account" }, { status: 400 })
    }

    // Soft delete: set deletedAt timestamp
    const deletedUser = await prisma.user.update({
      where: { id: id },
          data: { deletedAt: new Date() },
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
          message: "User deleted successfully",
          data: deletedUser 
        })
  } catch (error) {
    console.error("Error deleting user:", error)
    if (error instanceof Error && error.message.includes("Record to delete does not exist")) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })
    }
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
