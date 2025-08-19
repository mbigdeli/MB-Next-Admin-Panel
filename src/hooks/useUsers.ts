"use client"

import { useState, useEffect, useCallback } from "react"
import { TableFilters, FilterableTableResponse, PaginationInfo } from "@/components/table/types"

export interface User {
  id: string
  email: string
  name: string | null
  role: "ADMIN" | "USER"
  isActive: boolean
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateUserData {
  email: string
  name: string
  password: string
  role: "ADMIN" | "USER"
}

export interface UpdateUserData {
  email?: string
  name?: string
  password?: string
  role?: "ADMIN" | "USER"
  isActive?: boolean
}

export function useUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState<PaginationInfo | undefined>(undefined)
  // Removed currentFilters state - this was causing the loop!

  // Fetch users with filters
  const fetchUsers = useCallback(async (filters: TableFilters = {}) => {
    try {
      setLoading(true)
      setError(null)
      // Removed setCurrentFilters - this was causing re-renders!
      
      // Build query string
      const queryParams = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            queryParams.set(key, value.join(','))
          } else {
            queryParams.set(key, value.toString())
          }
        }
      })
      
      const response = await fetch(`/api/users?${queryParams.toString()}`)
      const data: FilterableTableResponse<User> = await response.json()
      
      if (data.success) {
        setUsers(data.data)
        setPagination(data.pagination)
      } else {
        setError("Failed to fetch users")
      }
    } catch (err) {
      setError("Network error")
    } finally {
      setLoading(false)
    }
  }, [])

  // Create user
  const createUser = async (userData: CreateUserData): Promise<boolean> => {
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      })
      
      const data = await response.json()
      
      if (data.success) {
        // Don't auto-refresh - let the parent component handle it
        return true
      } else {
        setError(data.error || "Failed to create user")
        return false
      }
    } catch (err) {
      setError("Network error")
      return false
    }
  }

  // Update user
  const updateUser = async (id: string, userData: UpdateUserData): Promise<boolean> => {
    try {
      const response = await fetch(`/api/users/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      })
      
      const data = await response.json()
      
      if (data.success) {
        // Don't auto-refresh - let the parent component handle it
        return true
      } else {
        setError(data.error || "Failed to update user")
        return false
      }
    } catch (err) {
      setError("Network error")
      return false
    }
  }

  // Delete user
  const deleteUser = async (id: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/users/${id}`, {
        method: "DELETE",
      })
      
      const data = await response.json()
      
      if (data.success) {
        // Don't auto-refresh - let the parent component handle it
        return true
      } else {
        setError(data.error || "Failed to delete user")
        return false
      }
    } catch (err) {
      setError("Network error")
      return false
    }
  }

  // Load users on mount - only run once
  useEffect(() => {
    fetchUsers()
  }, []) // Empty dependency array to run only once

  return {
    users,
    loading,
    error,
    pagination,
    refetchUsers: fetchUsers, // Alias for consistency
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    clearError: () => setError(null),
  }
}
