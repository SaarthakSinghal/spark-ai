"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { BookOpen, BarChart3, Settings, LogOut, Users, FileText, CheckCircle2 } from "lucide-react"
import clsx from "clsx"

export function Sidebar() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  const getMenuItems = () => {
    const baseItems = [{ label: "Dashboard", href: "/dashboard", icon: BarChart3 }]

    switch (user?.role) {
      case "STUDENT":
        return [
          ...baseItems,
          { label: "My Assignments", href: "/dashboard/assignments", icon: FileText },
          { label: "My Submissions", href: "/dashboard/submissions", icon: CheckCircle2 },
          { label: "Grades", href: "/dashboard/grades", icon: BookOpen },
        ]
      case "TEACHER":
        return [
          ...baseItems,
          { label: "My Courses", href: "/dashboard/courses", icon: BookOpen },
          { label: "Assignments", href: "/dashboard/assignments", icon: FileText },
          { label: "Evaluations", href: "/dashboard/evaluations", icon: CheckCircle2 },
          { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
        ]
      case "COORDINATOR":
        return [
          ...baseItems,
          { label: "Courses", href: "/dashboard/courses", icon: BookOpen },
          { label: "Sections", href: "/dashboard/sections", icon: Users },
          { label: "Teachers", href: "/dashboard/teachers", icon: Users },
          { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
        ]
      case "ADMIN":
        return [
          ...baseItems,
          { label: "Users", href: "/dashboard/users", icon: Users },
          { label: "Courses", href: "/dashboard/courses", icon: BookOpen },
          { label: "System", href: "/dashboard/system", icon: Settings },
        ]
      default:
        return baseItems
    }
  }

  const menuItems = getMenuItems()

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
      {/* Logo */}
      <div
        className="flex items-center gap-3 p-6 cursor-pointer hover:bg-slate-50 transition"
        onClick={() => router.push("/")}
      >
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-600 to-red-600 flex items-center justify-center">
          <span className="text-white font-bold text-lg">S</span>
        </div>
        <div>
          <div className="font-bold text-slate-900">Spark LMS</div>
          <div className="text-xs text-slate-500">{user?.role || "User"}</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className={clsx(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left",
                isActive ? "bg-orange-50 text-orange-600 font-semibold" : "text-slate-700 hover:bg-slate-50",
              )}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          )
        })}
      </nav>

      {/* User Settings & Logout */}
      <div className="border-t border-slate-200 p-4 space-y-2">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3"
          onClick={() => router.push("/dashboard/settings")}
        >
          <Settings className="w-5 h-5" />
          Settings
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-red-600 hover:text-red-700 hover:bg-red-50"
          onClick={() => logout()}
        >
          <LogOut className="w-5 h-5" />
          Logout
        </Button>
      </div>
    </aside>
  )
}
