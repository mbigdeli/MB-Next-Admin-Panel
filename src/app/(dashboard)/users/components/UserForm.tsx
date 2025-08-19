import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { UserFormData, ValidationErrors } from "../utils/userValidation"

interface UserFormProps {
  formData: UserFormData
  formErrors: ValidationErrors
  isLoading: boolean
  isEdit?: boolean
  onSubmit: (e: React.FormEvent) => void
  onCancel: () => void
  onFormDataChange: (data: Partial<UserFormData>) => void
  onErrorChange: (field: string, error: string) => void
}

export function UserForm({
  formData,
  formErrors,
  isLoading,
  isEdit = false,
  onSubmit,
  onCancel,
  onFormDataChange,
  onErrorChange,
}: UserFormProps) {
  const handleFieldChange = (field: keyof UserFormData, value: string) => {
    onFormDataChange({ [field]: value })
    if (formErrors[field]) {
      onErrorChange(field, "")
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {/* Name Field */}
      <div className="space-y-2">
        <Label htmlFor={isEdit ? "edit-name" : "name"}>Name</Label>
        <Input
          id={isEdit ? "edit-name" : "name"}
          value={formData.name}
          onChange={(e) => handleFieldChange("name", e.target.value)}
          className={formErrors.name ? "border-destructive" : ""}
          required
        />
        {formErrors.name && (
          <p className="text-sm text-destructive">{formErrors.name}</p>
        )}
      </div>

      {/* Email Field */}
      <div className="space-y-2">
        <Label htmlFor={isEdit ? "edit-email" : "email"}>Email</Label>
        <Input
          id={isEdit ? "edit-email" : "email"}
          type="email"
          value={formData.email}
          onChange={(e) => handleFieldChange("email", e.target.value)}
          className={formErrors.email ? "border-destructive" : ""}
          required
        />
        {formErrors.email && (
          <p className="text-sm text-destructive">{formErrors.email}</p>
        )}
      </div>

      {/* Password Field */}
      <div className="space-y-2">
        <Label htmlFor={isEdit ? "edit-password" : "password"}>
          {isEdit ? "New Password (optional)" : "Password"}
        </Label>
        <Input
          id={isEdit ? "edit-password" : "password"}
          type="password"
          value={formData.password}
          onChange={(e) => handleFieldChange("password", e.target.value)}
          className={formErrors.password ? "border-destructive" : ""}
          required={!isEdit}
          minLength={6}
          placeholder={isEdit ? "Leave empty to keep current password" : ""}
        />
        {formErrors.password && (
          <p className="text-sm text-destructive">{formErrors.password}</p>
        )}
      </div>

      {/* Role Field */}
      <div className="space-y-2">
        <Label htmlFor={isEdit ? "edit-role" : "role"}>Role</Label>
        <Select 
          value={formData.role} 
          onValueChange={(value) => handleFieldChange("role", value as "ADMIN" | "USER")}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="USER">User</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? (isEdit ? "Updating..." : "Creating...") : (isEdit ? "Update User" : "Create User")}
        </Button>
      </div>
    </form>
  )
}
