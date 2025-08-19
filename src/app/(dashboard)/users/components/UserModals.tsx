import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { UserForm } from "./UserForm"
import { UserFormData, ValidationErrors } from "../utils/userValidation"
import { User } from "@/hooks/useUsers"

interface UserModalsProps {
  // Modal states
  showAddModal: boolean
  showEditModal: boolean
  showDeleteModal: boolean
  
  // Form data and state
  formData: UserFormData
  formErrors: ValidationErrors
  formLoading: boolean
  selectedUser: User | null
  
  // Modal handlers
  onAddModalChange: (open: boolean) => void
  onEditModalChange: (open: boolean) => void
  onDeleteModalChange: (open: boolean) => void
  
  // Form handlers
  onFormDataChange: (data: Partial<UserFormData>) => void
  onFormErrorChange: (field: string, error: string) => void
  onAddUser: (e: React.FormEvent) => void
  onUpdateUser: (e: React.FormEvent) => void
  onDeleteUser: () => void
  
  // Reset handler
  onResetForm: () => void
}

export function UserModals({
  showAddModal,
  showEditModal,
  showDeleteModal,
  formData,
  formErrors,
  formLoading,
  selectedUser,
  onAddModalChange,
  onEditModalChange,
  onDeleteModalChange,
  onFormDataChange,
  onFormErrorChange,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  onResetForm,
}: UserModalsProps) {
  return (
    <>
      {/* Add User Modal */}
      <Dialog 
        open={showAddModal} 
        onOpenChange={(open) => {
          if (!open) onResetForm()
          onAddModalChange(open)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
            <DialogDescription>
              Create a new user account with the specified details.
            </DialogDescription>
          </DialogHeader>
          
          <UserForm
            formData={formData}
            formErrors={formErrors}
            isLoading={formLoading}
            onSubmit={onAddUser}
            onCancel={() => onAddModalChange(false)}
            onFormDataChange={onFormDataChange}
            onErrorChange={onFormErrorChange}
          />
        </DialogContent>
      </Dialog>

      {/* Edit User Modal */}
      <Dialog 
        open={showEditModal} 
        onOpenChange={(open) => {
          if (!open) onResetForm()
          onEditModalChange(open)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user details. Leave password empty to keep current password.
            </DialogDescription>
          </DialogHeader>
          
          <UserForm
            formData={formData}
            formErrors={formErrors}
            isLoading={formLoading}
            isEdit={true}
            onSubmit={onUpdateUser}
            onCancel={() => onEditModalChange(false)}
            onFormDataChange={onFormDataChange}
            onErrorChange={onFormErrorChange}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog 
        open={showDeleteModal} 
        onOpenChange={(open) => {
          if (!open) onResetForm()
          onDeleteModalChange(open)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {selectedUser?.name || selectedUser?.email}? 
              You can restore them later if needed.
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onDeleteModalChange(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={onDeleteUser} disabled={formLoading}>
              {formLoading ? "Deleting..." : "Delete User"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
