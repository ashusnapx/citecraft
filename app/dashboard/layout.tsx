import Link from "next/link";
import { LayoutDashboard, Users, BarChart3, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='flex min-h-screen flex-col md:flex-row'>
      <aside className='w-full md:w-64 border-r bg-muted/40 p-6 flex flex-col gap-6'>
        <div className='flex items-center gap-2 font-bold text-xl'>
          <BarChart3 className='h-6 w-6 text-primary' />
          <span>Citecraft</span>
        </div>
        <nav className='flex flex-col gap-2'>
          <NavLink href='/dashboard' icon={LayoutDashboard}>
            Overview
          </NavLink>
          <NavLink href='/dashboard/brands' icon={Users}>
            Brands
          </NavLink>
          <NavLink href='/dashboard/settings' icon={Settings}>
            Settings
          </NavLink>
        </nav>
      </aside>
      <main className='flex-1 p-6 md:p-8 overflow-auto'>{children}</main>
    </div>
  );
}

function NavLink({
  href,
  icon: Icon,
  children,
}: {
  href: string;
  icon: any;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted transition-colors text-sm font-medium"
        // In a real app we'd use usePathname to highlight active
      )}
    >
      <Icon className='h-4 w-4' />
      {children}
    </Link>
  );
}
