import { useNavigate, Link, Outlet } from "react-router";
import { LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import AdminSidebar from "./AdminSidebar";

function AdminLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  async function handleLogout() {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  }

  return (
<div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#F7F3ED] text-[#171717]">
        <header className="bg-[#171717] text-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="shrink-0 font-display text-xl tracking-wider sm:text-2xl"
          >
            ELEGANCE<span className="text-[#C6A15B]">.</span>
            <span className="block text-[8px] tracking-[0.4em]">
              HAIR STUDIO
            </span>
          </Link>
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-medium">{user?.fullName}</p>
              <p className="mt-1 text-[10px] text-white/55">Administrator</p>
            </div>
            <button
              onClick={() => void handleLogout()}
              className="flex items-center gap-2 border border-white/20 px-3 py-2 text-xs transition hover:border-[#C6A15B] hover:text-[#E2C889] sm:px-4"
            >
              <LogOut size={15} aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

<div className="mx-auto grid w-full min-w-0 max-w-[1440px] grid-cols-1 gap-5 overflow-x-clip px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-8 lg:px-8">        <AdminSidebar />
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default AdminLayout;
