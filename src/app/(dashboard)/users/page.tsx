"use client"

import { Button } from "@/components/ui/button"
import { Plus, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MainLayout } from "@/components/layout/main-layout"
import { useUsers, User } from "@/hooks/useUsers"
import { useState, useCallback } from "react"
import { Badge } from "@/components/ui/badge"
import { Edit, Trash2, ToggleLeft, ToggleRight } from "lucide-react"

// Table components
import { SimpleTable } from "@/components/table/SimpleTable"
import { ColumnConfig } from "@/components/table/types"

// Local components
import { UserEmptyState } from "./components/UserEmptyState"
import { UserModals } from "./components/UserModals"

// Local hooks and utilities
import { useUserActions } from "./hooks/useUserActions"
import { UserFormData, validateUserForm, hasValidationErrors } from "./utils/userValidation"

export default function UsersPage() {
  // Data fetching
  const { users, loading, error, pagination, fetchUsers } = useUsers()
  
  // User actions (CRUD operations with toasts) - pass refresh function
  const refreshWithCurrentFilters = useCallback(async () => {
    await fetchUsers({})
  }, [fetchUsers])
  
  const { createUser, updateUser, deleteUser, toggleUserStatus } = useUserActions(refreshWithCurrentFilters)
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  
  // Form state
  const [formLoading, setFormLoading] = useState(false)
  const [formData, setFormData] = useState<UserFormData>({
    name: "",
    email: "",
    password: "",
    role: "USER"
  })
  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({})

  // Column configuration for SimpleTable
  const columns: ColumnConfig[] = [
    {
      key: 'name',
      label: 'Name',
      type: 'text',
      sortable: true,
      filterable: true,
      render: (value) => value || "No name"
    },
    {
      key: 'email',
      label: 'Email',
      type: 'text',
      sortable: true,
      filterable: true
    },
    {
      key: 'role',
      label: 'Role',
      type: 'multi-select',
      sortable: true,
      filterable: true,
      options: ['ADMIN', 'USER'],
      render: (value) => (
        <Badge variant={value === "ADMIN" ? "default" : "secondary"}>
          {value}
        </Badge>
      )
    },
    {
      key: 'isActive',
      label: 'Status',
      type: 'boolean',
      sortable: true,
      filterable: true,
      render: (value, row) => (
        <div className="flex items-center gap-2">
          <Badge variant={value ? "default" : "destructive"}>
            {value ? "Active" : "Inactive"}
          </Badge>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => toggleUserStatus(row)}
            className="h-8 w-8 p-1 hover:bg-muted/50"
            title={value ? "Click to deactivate user" : "Click to activate user"}
          >
            {value ? (
              <ToggleRight className="h-6 w-6 text-green-600 hover:text-green-700" />
            ) : (
              <ToggleLeft className="h-6 w-6 text-gray-400 hover:text-green-500" />
            )}
          </Button>
        </div>
      )
    },
    {
      key: 'createdAt',
      label: 'Created',
      type: 'date-range',
      sortable: true,
      filterable: true,
      render: (value) => new Date(value).toLocaleDateString()
    }
  ]

  // Form helpers
  const resetForm = () => {
    setFormData({ name: "", email: "", password: "", role: "USER" })
    setFormErrors({})
    setSelectedUser(null)
  }

  // Handle filters change - STABLE function that doesn't change
  const handleFiltersChange = useCallback((filters: any) => {
    fetchUsers(filters) // Fetch with new filters
  }, [fetchUsers])

  const handleFormDataChange = (data: Partial<UserFormData>) => {
    setFormData(prev => ({ ...prev, ...data }))
  }

  const handleFormErrorChange = (field: string, error: string) => {
    setFormErrors(prev => ({ ...prev, [field]: error }))
  }

  // User actions
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const errors = validateUserForm(formData)
    if (hasValidationErrors(errors)) {
      setFormErrors(errors)
      return
    }
    
    setFormLoading(true)
    const success = await createUser(formData)
    setFormLoading(false)
    
    if (success) {
      setShowAddModal(false)
      resetForm()
    }
  }

  const handleEditUser = (user: User) => {
    setSelectedUser(user)
    setFormData({
      name: user.name || "",
      email: user.email,
      password: "",
      role: user.role
    })
    setShowEditModal(true)
  }

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const errors = validateUserForm(formData, true)
    if (hasValidationErrors(errors)) {
      setFormErrors(errors)
      return
    }
    
    if (!selectedUser) return
    
    setFormLoading(true)
    
    const updateData: any = {
      name: formData.name,
      email: formData.email,
      role: formData.role
    }
    
    if (formData.password) {
      updateData.password = formData.password
    }
    
    const success = await updateUser(selectedUser.id, updateData)
    setFormLoading(false)
    
    if (success) {
      setShowEditModal(false)
      resetForm()
    }
  }

  const handleDeleteUser = (user: User) => {
    setSelectedUser(user)
    setShowDeleteModal(true)
  }

  const confirmDeleteUser = async () => {
    if (!selectedUser) return
    
    setFormLoading(true)
    const success = await deleteUser(selectedUser)
    setFormLoading(false)
    
    if (success) {
      setShowDeleteModal(false)
      resetForm()
    }
  }

  // Loading state
  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <p>Loading users...</p>
        </div>
      </MainLayout>
    )
  }

  // Error state
  if (error) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <h1 className="text-2xl font-semibold">User Management</h1>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error}. Please refresh the page or contact support if the problem persists.
            </AlertDescription>
          </Alert>
        </div>
      </MainLayout>
    )
  }

  // Main render
  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">User Management</h1>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add New User
          </Button>
        </div>

        {/* Content */}
        <SimpleTable
          columns={columns}
          data={users}
          loading={loading}
          pageSizeOptions={[15, 30, 50, 80, 100]}
          defaultPageSize={15}
          actionButtons={(user: User) => (
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" onClick={() => handleEditUser(user)}>
                <Edit className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => handleDeleteUser(user)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
          emptyState={<UserEmptyState onAddUser={() => setShowAddModal(true)} />}
        />

        {/* Modals */}
        <UserModals
          showAddModal={showAddModal}
          showEditModal={showEditModal}
          showDeleteModal={showDeleteModal}
          formData={formData}
          formErrors={formErrors}
          formLoading={formLoading}
          selectedUser={selectedUser}
          onAddModalChange={setShowAddModal}
          onEditModalChange={setShowEditModal}
          onDeleteModalChange={setShowDeleteModal}
          onFormDataChange={handleFormDataChange}
          onFormErrorChange={handleFormErrorChange}
          onAddUser={handleAddUser}
          onUpdateUser={handleUpdateUser}
          onDeleteUser={confirmDeleteUser}
          onResetForm={resetForm}
        />
      </div>
    </MainLayout>
  )
}