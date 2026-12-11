"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  List,
  Upload,
  BarChart3,
  Plus,
  Printer,
  LogOut,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/flights", label: "Flüge", icon: List },
  { href: "/flights/new", label: "Neuer Flug", icon: Plus },
  { href: "/import", label: "Import", icon: Upload },
  { href: "/summary", label: "Summary", icon: BarChart3 },
  { href: "/print", label: "Drucken", icon: Printer },
];

export default function Nav({ userEmail }: { userEmail?: string }) {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-20 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4">
        {/* Kopfzeile: Marke + Konto/Logout */}
        <div className="flex items-center justify-between gap-2 py-2">
          <Link href="/" className="text-lg font-bold text-white">
            Logbook
          </Link>
          <div className="flex items-center gap-2">
            {userEmail && (
              <span className="hidden max-w-[40vw] truncate text-xs text-zinc-500 sm:inline">
                {userEmail}
              </span>
            )}
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-white"
              title="Abmelden"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Abmelden</span>
            </button>
          </div>
        </div>

        {/* Navigationsleiste: auf dem Handy horizontal scrollbar */}
        <div className="-mx-1 flex gap-1 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.href === "/flights"
                  ? pathname === "/flights" ||
                    (pathname.startsWith("/flights/") &&
                      pathname !== "/flights/new")
                  : pathname === item.href ||
                    pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors",
                  active
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                )}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
