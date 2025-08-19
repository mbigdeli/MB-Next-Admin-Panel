import { toast } from "sonner"
import { UserFormData } from "../utils/userValidation"
import { User } from "@/hooks/useUsers"

export const useUserActions = (refetchUsers: () => Promise<void>) => {
  const createUser = async (formData: UserFormData): Promise<boolean> => {
    const loadingToast = toast.loading("Creating user account...", {
      description: "Please wait while we set up the new user",
    })
    
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      
      const data = await response.json()
      toast.dismiss(loadingToast)
      
      if (data.success) {
        toast.success(`${formData.name} has been added to the system! 🎉`, {
          description: `New ${formData.role.toLowerCase()} account created with email ${formData.email}`,
          action: {
            label: "View Users",
            onClick: () => toast.dismiss(),
          },
        })
        await refetchUsers()
        return true
      } else {
        toast.error("Failed to create user", {
          description: data.error || "Please check your input and try again",
          action: {
            label: "Retry",
            onClick: () => toast.dismiss(),
          },
        })
        return false
      }
    } catch (error) {
      toast.dismiss(loadingToast)
      toast.error("Network error", {
        description: "Could not connect to the server",
        action: {
          label: "Retry",
          onClick: () => toast.dismiss(),
        },
      })
      return false
    }
  }

  const updateUser = async (id: string, updateData: Partial<UserFormData & { isActive: boolean }>): Promise<boolean> => {
    const loadingToast = toast.loading("Updating user profile...", {
      description: "Please wait while we save the changes",
    })
    
    try {
      const response = await fetch(`/api/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateData),
      })
      
      const data = await response.json()
      toast.dismiss(loadingToast)
      
      if (data.success) {
        toast.success(`Profile has been updated! ✨`, {
          description: `Changes saved successfully`,
          action: {
            label: "View Profile",
            onClick: () => toast.dismiss(),
          },
        })
        await refetchUsers()
        return true
      } else {
        toast.error("Failed to update user", {
          description: data.error || "Please check your changes and try again",
          action: {
            label: "Retry",
            onClick: () => toast.dismiss(),
          },
        })
        return false
      }
    } catch (error) {
      toast.dismiss(loadingToast)
      toast.error("Network error", {
        description: "Could not connect to the server",
        action: {
          label: "Retry",
          onClick: () => toast.dismiss(),
        },
      })
      return false
    }
  }

  const deleteUser = async (user: User): Promise<boolean> => {
    const loadingToast = toast.loading("Deleting user...", {
      description: "Removing user from the system",
    })
    
    try {
      const response = await fetch(`/api/users/${user.id}`, {
        method: "DELETE",
      })
      
      const data = await response.json()
      toast.dismiss(loadingToast)
      
      if (data.success) {
        toast.success(`${user.name || user.email} has been deleted`, {
          description: "The user has been removed from the system",
          action: {
            label: "Undo",
            onClick: () => restoreUser(user),
          },
          duration: 6000, // 6 seconds to undo
        })
        await refetchUsers()
        return true
      } else {
        toast.error("Failed to delete user", {
          description: data.error || "Please try again or contact support",
          action: {
            label: "Retry",
            onClick: () => toast.dismiss(),
          },
        })
        return false
      }
    } catch (error) {
      toast.dismiss(loadingToast)
      toast.error("Network error", {
        description: "Could not connect to the server",
        action: {
          label: "Retry",
          onClick: () => toast.dismiss(),
        },
      })
      return false
    }
  }

  const restoreUser = async (user: User): Promise<boolean> => {
    const loadingToast = toast.loading("Restoring user...", {
      description: "Bringing the user back to the system",
    })
    
    try {
      const response = await fetch(`/api/users/${user.id}/restore`, {
        method: "POST",
      })
      
      const data = await response.json()
      toast.dismiss(loadingToast)
      
      if (data.success) {
        toast.success("User restored successfully! ✨", {
          description: `${user.name || user.email} has been restored to the system`,
        })
        await refetchUsers()
        return true
      } else {
        toast.error("Failed to restore user", {
          description: data.error || "Please contact support to restore this user manually",
        })
        return false
      }
    } catch (error) {
      toast.dismiss(loadingToast)
      toast.error("Network error", {
        description: "Could not connect to the server",
      })
      return false
    }
  }

  const toggleUserStatus = async (user: User): Promise<boolean> => {
    const newStatus = !user.isActive
    const loadingToast = toast.loading(`${newStatus ? 'Activating' : 'Deactivating'} user...`, {
      description: `Changing ${user.name || user.email}'s status`,
    })
    
    const success = await updateUser(user.id, { isActive: newStatus })
    toast.dismiss(loadingToast)
    
    if (success) {
      toast.success(`${user.name || user.email} has been ${newStatus ? 'activated' : 'deactivated'}! ${newStatus ? '✅' : '⏸️'}`, {
        description: `User account is now ${newStatus ? 'active and can log in' : 'inactive and cannot log in'}`,
        action: {
          label: "Undo",
          onClick: () => toggleUserStatus({ ...user, isActive: newStatus }), // Reverse the change
        },
        duration: 6000,
      })
    }
    
    return success
  }

  return {
    createUser,
    updateUser,
    deleteUser,
    restoreUser,
    toggleUserStatus,
  }
}
