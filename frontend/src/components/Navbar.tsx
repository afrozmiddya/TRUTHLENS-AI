import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, ShieldCheck, X } from "lucide-react";

const NAV_LINKS = [
  { to: "/analyze", label: "Analyze" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/methodology", label: "Methodology" },
  { to: "/history", label: "History" },
  { to: "/about", label: "About" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#20364A] bg-[#07111F]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#F4F7FB] hover:opacity-90"
          aria-label="TRUTHLENS AI Home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#25C7E8]/40 bg-[#0D1B2A] text-[#25C7E8]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight">TRUTHLENS AI</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive ? "text-[#25C7E8]" : "text-[#9AABBD] hover:text-[#F4F7FB]"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/analyze"
            className="hidden rounded-xl bg-[#25C7E8] px-4 py-2 text-sm font-semibold text-[#07111F] transition hover:bg-[#49d3ef] sm:inline-flex"
          >
            Analyze News
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#20364A] bg-[#0D1B2A] text-[#F4F7FB] md:hidden"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#20364A] bg-[#0D1B2A] px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? "bg-[#12263A] text-[#25C7E8]"
                      : "text-[#9AABBD] hover:bg-[#12263A] hover:text-[#F4F7FB]"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/analyze"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex justify-center rounded-xl bg-[#25C7E8] px-4 py-2.5 text-sm font-semibold text-[#07111F]"
            >
              Analyze News
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
