
import { Link } from "react-router";
import {
  LayoutDashboard,
  CalendarDays,
  Plus,
  UserRound,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

type CustomerSidebarProps = {
  activeItem: "overview" | "profile";
};

function CustomerSidebar({ activeItem }: CustomerSidebarProps) {
  const { user } = useAuth();

  const baseClass =
    "flex items-center gap-3 px-4 py-3 text-sm transition";

 const inactiveClass =
  "text-[#555555] bg-white hover:bg-[#F7F3ED]";

const activeClass =
  "bg-[#F3E8D2] text-[#171717] font-semibold border-l-4 border-[#C6A15B]";

  return (
    <aside className="h-fit border border-black/10 bg-white p-5">
      <p className="mb-5 text-[10px] uppercase tracking-[0.25em] text-[#927342]">
        Customer Menu
      </p>

      <nav className="flex flex-col gap-2">
        <Link
          to="/customer/dashboard"
          className={`${baseClass} ${
            activeItem === "overview" ? activeClass : inactiveClass
          }`}
        >
          <LayoutDashboard size={17} />
          Overview
        </Link>

        <Link
          to="/customer/dashboard#appointments"
          className={`${baseClass} ${inactiveClass}`}
        >
          <CalendarDays size={17} />
          My Appointments
        </Link>

        <Link
          to="/book-appointment"
          className={`${baseClass} ${inactiveClass}`}
        >
          <Plus size={17} />
          Book Appointment
        </Link>

        <Link
          to="/customer/profile"
          className={`${baseClass} ${
            activeItem === "profile" ? activeClass : inactiveClass
          }`}
        >
          <UserRound size={17} />
          My Profile
        </Link>
      </nav>

      <div className="mt-8 border-t border-black/10 pt-5">
        <p className="text-xs font-semibold">
          {user?.fullName}
        </p>

        <p className="mt-1 break-all text-[11px] text-gray-500">
          {user?.email}
        </p>
        <p className="mt-3 text-[10px] uppercase tracking-wider text-[#927342]">
                    Customer Account
                </p>
      </div>
    </aside>
  );
}

export default CustomerSidebar;
