'use client'

import { Button } from '@/components/ui/button'
import { signout } from '@/lib/actions/auth'
import { cn } from '@/lib/utils'
import {
  Briefcase,
  CreditCard,
  FileText,
  ListChecks,
  LogOut,
  PanelLeft,
  PanelLeftClose,
  Settings,
  Sparkles,
  User,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
  { href: '/dashboard/jobs', label: 'Jobs', icon: Briefcase },
  { href: '/dashboard/resume', label: 'Resume', icon: FileText },
  { href: '/dashboard/application-status', label: 'Application Status', icon: ListChecks },
  { href: '/dashboard/profile', label: 'Profile', icon: User },
]

const footerItems = [
  { href: '/dashboard/billing', label: 'Billing', icon: CreditCard },
  { href: '/dashboard/settings', label: 'Profile Settings', icon: Settings },
]

export function DashboardSidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean
  onToggle: () => void
}) {
  const pathname = usePathname()

  return (
    <aside
      className={cn(
        'flex flex-col border-r bg-background transition-all duration-300',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      <div
        className={cn(
          'flex h-14 items-center border-b',
          collapsed ? 'justify-center gap-1.5' : 'px-3'
        )}
      >
        <Link href="/" className="flex items-center gap-2 hover:cursor-pointer">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold font-(family-name:--font-space-grotesk) tracking-tight">
            JS
          </div>
          {!collapsed && (
            <span className="text-lg font-semibold whitespace-nowrap font-(family-name:--font-space-grotesk) tracking-tight">
              JobSearch
            </span>
          )}
        </Link>
        <Button
          variant="ghost"
          size="icon-xs"
          className={cn('shrink-0', !collapsed && 'ml-auto')}
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeft className="size-4" /> : <PanelLeftClose className="size-4" />}
        </Button>
      </div>

      <nav className={cn('flex-1 space-y-1', collapsed ? 'px-2 py-3' : 'p-3')}>
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center rounded-lg py-2 text-sm font-medium transition-colors',
                collapsed ? 'justify-center px-2' : 'gap-3 px-3',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
              title={collapsed ? label : undefined}
            >
              <Icon className="size-5 shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </Link>
          )
        })}
      </nav>

      <div className={cn('border-t', collapsed ? 'px-2 py-3' : 'p-3')}>
        {!collapsed && (
          <div className="mb-3 flex items-center gap-2 rounded-lg bg-muted px-3 py-2">
            <Sparkles className="size-4 shrink-0 text-amber-500" />
            <div className="min-w-0">
              <p className="text-xs font-medium">Credits</p>
              <p className="text-xs text-muted-foreground">250 remaining</p>
            </div>
          </div>
        )}
        <div className="space-y-1">
          {footerItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center rounded-lg py-2 text-sm font-medium transition-colors',
                  collapsed ? 'justify-center px-2' : 'gap-3 px-3',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
                title={collapsed ? label : undefined}
              >
                <Icon className="size-5 shrink-0" />
                {!collapsed && <span className="truncate">{label}</span>}
              </Link>
            )
          })}
          <form action={signout}>
            <button
              type="submit"
              className={cn(
                'flex w-full rounded-lg py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground hover:cursor-pointer',
                collapsed ? 'justify-center px-2' : 'items-center gap-3 px-3'
              )}
              title={collapsed ? 'Sign out' : undefined}
            >
              <LogOut className="size-5 shrink-0" />
              {!collapsed && <span className="truncate">Sign out</span>}
            </button>
          </form>
        </div>
      </div>
    </aside>
  )
}
