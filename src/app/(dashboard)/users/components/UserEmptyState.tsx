import { Button } from "@/components/ui/button"
import { Plus, UserPlus } from "lucide-react"

interface UserEmptyStateProps {
  onAddUser: () => void
}

export function UserEmptyState({ onAddUser }: UserEmptyStateProps) {
  return (
    <div className="bg-card rounded-lg border">
      <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          <UserPlus className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No users found</h3>
        <p className="text-muted-foreground mb-6 max-w-sm">
          Get started by adding your first user to the system. You can manage users, assign roles, and track their activity.
        </p>
        <Button onClick={onAddUser}>
          <Plus className="h-4 w-4 mr-2" />
          Add First User
        </Button>
      </div>
    </div>
  )
}
