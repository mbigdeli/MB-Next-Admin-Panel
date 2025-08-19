export interface UserFormData {
  name: string
  email: string
  password: string
  role: "ADMIN" | "USER"
}

export interface ValidationErrors {
  [key: string]: string
}

export const validateUserForm = (formData: UserFormData, isEdit = false): ValidationErrors => {
  const errors: ValidationErrors = {}
  
  // Name validation
  if (!formData.name.trim()) {
    errors.name = "Name is required"
  }
  
  // Email validation
  if (!formData.email.trim()) {
    errors.email = "Email is required"
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    errors.email = "Please enter a valid email address"
  }
  
  // Password validation (required for new users, optional for edits)
  if (!isEdit || formData.password) {
    if (!formData.password) {
      errors.password = "Password is required"
    } else if (formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters long"
    }
  }
  
  return errors
}

export const hasValidationErrors = (errors: ValidationErrors): boolean => {
  return Object.keys(errors).length > 0
}
