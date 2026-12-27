import { NavLink } from "react-router";
import {
  CalendarDays,
  Clock3,
  LayoutDashboard,
  Scissors,
  Settings,
  UserRound,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const navigation: {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}[] = [
    { label: "Dashboard", to: "/admin/dashboard", icon: LayoutDashboard, end: true },
    { label: "Appointments", to: "/admin/appointments", icon: CalendarDays },
    { label: "Services", to: "/admin/services", icon: Scissors },
    { label: "Staff", to: "/admin/staff", icon: UsersRound },
    { label: "Working Hours", to: "/admin/working-hours", icon: Clock3 },
    { label: "Time Off", to: "/admin/time-off", icon: CalendarDays },
    { label: "Customers", to: "/admin/customers", icon: UserRound },
    { label: "Settings", to: "/admin/settings", icon: Settings },
  ];

function AdminSidebar() {
  const { user } = useAuth();

  return (
    <aside className="h-fit min-w-0 w-full border border-black/10 bg-white p-4 sm:p-5">
      <p className="mb-4 px-2 text-[10px] uppercase tracking-[0.25em] text-[#927342]">
        Admin Menu
      </p>

      <nav
        aria-label="Admin navigation"
        className="flex min-w-0 max-w-full gap-2 overflow-x-auto lg:flex-col lg:overflow-x-visible"      >
        {navigation.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex shrink-0 items-center gap-3 px-3 py-3 text-xs transition sm:px-4 sm:text-sm ${isActive
                ? "border-l-4 border-[#C6A15B] bg-[#F3E8D2] font-semibold text-[#171717]"
                : "bg-white text-[#555555] hover:bg-[#F7F3ED]"
              }`
            }
          >
            <Icon size={17} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-6 hidden border-t border-black/10 pt-5 lg:block">
        <div className="flex items-center gap-2">
          <UserRound size={17} className="text-[#C6A15B]" aria-hidden="true" />
          <p className="text-xs font-semibold">{user?.fullName}</p>
        </div>
        <p className="mt-2 break-all text-[11px] text-gray-500">
          {user?.email}
        </p>
        <p className="mt-3 text-[10px] uppercase tracking-wider text-[#927342]">
          Administrator
        </p>
      </div>
    </aside>
  );
}

export default AdminSidebar;
