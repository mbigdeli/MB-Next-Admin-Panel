import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

// GET /api/users - Get all users with filtering
export async function GET(request: NextRequest) {
  try {
    // Check authentication and role
    const token = await getToken({ req: request })
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only ADMIN can view users
    if (token.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden - Admin access required" }, { status: 403 })
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const sort = searchParams.get('sort')
    const order = searchParams.get('order') as 'asc' | 'desc' | null
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    // Build where clause
    const where: any = {
      deletedAt: null // Only get non-deleted users
    }

    // Global search across multiple fields
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ]
    }

    // Column-specific filters
    const nameFilter = searchParams.get('name_filter')
    if (nameFilter) {
      const names = nameFilter.split(',')
      where.name = { in: names }
    }

    const emailFilter = searchParams.get('email_filter')
    if (emailFilter) {
      const emails = emailFilter.split(',')
      where.email = { in: emails }
    }

    const roleFilter = searchParams.get('role_filter')
    if (roleFilter) {
      const roles = roleFilter.split(',')
      where.role = { in: roles }
    }

    const statusFilter = searchParams.get('isActive_filter')
    if (statusFilter !== null && statusFilter !== '') {
      if (statusFilter === 'true') {
        where.isActive = true
      } else if (statusFilter === 'false') {
        where.isActive = false
      }
    }

    // Date range filters
    const createdFrom = searchParams.get('createdAt_from')
    const createdTo = searchParams.get('createdAt_to')
    if (createdFrom || createdTo) {
      where.createdAt = {}
      if (createdFrom) where.createdAt.gte = new Date(createdFrom)
      if (createdTo) where.createdAt.lte = new Date(createdTo)
    }

    // Build order by clause
    const orderBy: any = {}
    if (sort && ['name', 'email', 'role', 'isActive', 'createdAt'].includes(sort)) {
      orderBy[sort] = order || 'asc'
    } else {
      orderBy.createdAt = 'desc' // Default sort
    }

    // Get total count for pagination
    const total = await prisma.user.count({ where })

    // Get users with pagination
    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        deletedAt: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit
    })

    // Get available filter values
    const availableRoles = await prisma.user.findMany({
      where: { deletedAt: null },
      select: { role: true },
      distinct: ['role']
    })

    const availableStatuses = [true, false]

    return NextResponse.json({ 
      success: true, 
      data: users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      filters: {
        applied: {
          search,
          sort,
          order,
          name_filter: nameFilter?.split(','),
          email_filter: emailFilter?.split(','),
          role_filter: roleFilter?.split(','),
          isActive_filter: statusFilter
        },
        available: {
          roles: availableRoles.map(r => r.role),
          statuses: availableStatuses
        }
      }
    })
  } catch (error) {
    console.error("Error fetching users:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/users - Create new user
export async function POST(request: NextRequest) {
  try {
    // Check authentication and role
    const token = await getToken({ req: request })
    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Only ADMIN can create users
    if (token.role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Forbidden - Admin access required" }, { status: 403 })
    }

    const body = await request.json()
    const { email, name, role = "USER", password } = body

    // Simple validation
    if (!email || !name || !password) {
      return NextResponse.json({ success: false, error: "Missing required fields: email, name, password" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ success: false, error: "Password must be at least 6 characters" }, { status: 400 })
    }

    // Hash password with bcrypt
    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        role: role as "ADMIN" | "USER",
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
      }
    })

    return NextResponse.json({ success: true, data: user }, { status: 201 })
  } catch (error) {
    console.error("Error creating user:", error)
    if (error instanceof Error && error.message.includes("Unique constraint")) {
      return NextResponse.json({ success: false, error: "Email already exists" }, { status: 409 })
    }
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
