
import { Link } from "react-router";
import {
    LayoutDashboard,
    CalendarDays,
    Clock3,
    UserRound,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

type StaffSidebarProps = {
  activeItem: "overview" | "appointments" | "working-hours" | "profile";
};

function StaffSidebar({ activeItem }: StaffSidebarProps) {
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
                Staff Menu
            </p>

            <nav className="flex flex-col gap-2">
                <Link
                    to="/staff/dashboard"
                    className={`${baseClass} ${activeItem === "overview" ? activeClass : inactiveClass
                        }`}
                >
                    <LayoutDashboard size={17} />
                    Overview
                </Link>

                <Link
                    to="/staff/dashboard#appointments"
                    className={`${baseClass} ${activeItem === "appointments" ? activeClass : inactiveClass
                        }`}
                >
                    <CalendarDays size={17} />
                    My Appointments
                </Link>


                <Link
                    to="/staff/working-hours"
                    className={`${baseClass} ${activeItem === "working-hours" ? activeClass : inactiveClass
                        }`}
                >
                    <Clock3 size={17} />
                    My Working Hours
                </Link>

                <Link
                    to="/staff/profile"
                    className={`${baseClass} ${activeItem === "profile" ? activeClass : inactiveClass
                        }`}
                >
                    <UserRound size={17} />
                    My Profile
                </Link>
            </nav>

            <div className="mt-8 border-t border-black/10 pt-5">
                <div className="flex items-center gap-2">
                    <UserRound size={17} className="text-[#C6A15B]" />
                    <p className="text-xs font-semibold">
                        {user?.fullName}
                    </p>
                </div>

                <p className="mt-2 break-all text-[11px] text-gray-500">
                    {user?.email}
                </p>

                <p className="mt-3 text-[10px] uppercase tracking-wider text-[#927342]">
                    Staff Account
                </p>
            </div>
        </aside>
    );
}

export default StaffSidebar;
