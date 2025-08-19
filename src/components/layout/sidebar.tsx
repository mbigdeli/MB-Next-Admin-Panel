"use client"


import { Button } from "@/components/ui/button"
import { 
  Users, 
  LogOut, 
  BarChart3,
  User,
  Moon,
  Sun
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useRouter, usePathname } from "next/navigation"
import { signOut, useSession } from "next-auth/react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

interface SidebarItem {
  label: string
  icon: React.ReactNode
  href?: string
  children?: SidebarItem[]
}

const sidebarItems: SidebarItem[] = [
  { 
    label: "Dashboard", 
    icon: <BarChart3 className="h-4 w-4" />, 
    href: "/" 
  },
  { 
    label: "User Management", 
    icon: <Users className="h-4 w-4" />, 
    href: "/users"
  },
]

export function Sidebar() {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session } = useSession()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Prevent hydration mismatch by only rendering theme-dependent content after mount
  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogout = () => {
    signOut({ callbackUrl: "/login" })
  }

  return (
    <div className="flex flex-col h-screen w-64 bg-background border-r">
      {/* Header */}
      <div className="p-4 border-b space-y-3">
        {/* User Info */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
            <User className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm truncate">
              {session?.user?.name || session?.user?.email || "Admin User"}
            </div>
            <div className="text-xs text-muted-foreground">
              {session?.user?.role || "ADMIN"}
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
              title={mounted ? (theme === "dark" ? "Switch to light mode" : "Switch to dark mode") : "Toggle theme"}
            >
              {mounted ? (
                theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )
              ) : (
                // Show a neutral icon during hydration
                <div className="h-4 w-4 rounded-full bg-muted" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {sidebarItems.map((item) => (
          <Button
            key={item.label}
            variant="ghost"
            className={cn(
              "w-full justify-start h-9 px-3 text-sm font-normal",
              pathname === item.href && "bg-accent text-accent-foreground"
            )}
            onClick={() => item.href && router.push(item.href)}
          >
            {item.icon}
            <span className="ml-3">{item.label}</span>
          </Button>
        ))}
      </nav>


    </div>
  )
}
