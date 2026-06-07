import React, { useState } from "react";
import { useLocation, Link } from "wouter";
import {
  Home, Terminal, BrainCircuit, BarChart3, Thermometer, Coins,
  Wallet, BookMarked, Settings, ChevronLeft, ChevronRight, Shield, Activity,
  TrendingUp, Trophy, Shuffle, GitCompare, BarChart2, CheckCircle2, GitBranch,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/",                icon: Home,          label: "Home",            color: "text-white/60" },
  { href: "/terminal",        icon: Terminal,       label: "Terminal",        color: "text-primary" },
  { href: "/ghostai",         icon: BrainCircuit,   label: "GhostAI",         color: "text-primary" },
  { href: "/etf",             icon: TrendingUp,     label: "ETF Intel",       color: "text-blue-400" },
  { href: "/etf/vs-ssi",      icon: GitCompare,     label: "ETF vs SSI",      color: "text-violet-400" },
  { href: "/ssi",             icon: BarChart3,      label: "SSI Indexes",     color: "text-blue-400" },
  { href: "/ssi/leaderboard", icon: Trophy,         label: "SSI Leaderboard", color: "text-yellow-400" },
  { href: "/ssi/rotation",    icon: Shuffle,        label: "SSI Rotation",    color: "text-orange-400" },
  { href: "/sectors",         icon: Thermometer,    label: "Sectors",         color: "text-purple-400" },
  { href: "/ecosystem",       icon: Coins,          label: "Ecosystem",       color: "text-amber-400" },
  { href: "/soso-token",      icon: BarChart2,      label: "SOSO Token",      color: "text-cyan-400" },
  { href: "/portfolio",       icon: Wallet,         label: "Portfolio",       color: "text-emerald-400" },
  { href: "/watchlists",      icon: BookMarked,     label: "Watchlists",      color: "text-cyan-400" },
  { href: "/dev-status",      icon: CheckCircle2,   label: "Dev Status",      color: "text-emerald-400" },
  { href: "/changelog",       icon: GitBranch,      label: "Changelog",       color: "text-blue-400" },
  { href: "/settings",        icon: Settings,       label: "Settings",        color: "text-muted-foreground/60" },
];

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const sidebarW = collapsed ? 52 : 220;

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside
        className="fixed top-0 left-0 h-full z-40 flex flex-col border-r border-white/6 bg-black/80 backdrop-blur-xl transition-all duration-300"
        style={{ width: sidebarW }}
      >
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-3 py-4 border-b border-white/6 h-14 shrink-0 overflow-hidden">
          <div className="w-7 h-7 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
            <Shield className="w-3.5 h-3.5 text-primary" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-xs font-mono font-black text-white/90 tracking-wide leading-none">GhostTrade</div>
              <div className="text-[8px] font-mono text-muted-foreground/35 tracking-widest uppercase mt-0.5">Private</div>
            </div>
          )}
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto overflow-x-hidden">
          {NAV_ITEMS.map(({ href, icon: Icon, label, color }) => {
            const isActive = href === "/" ? location === "/" : location.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-2 py-2.5 rounded-xl transition-all duration-150 group cursor-pointer overflow-hidden
                    ${isActive
                      ? "bg-primary/10 border border-primary/20 shadow-[0_0_12px_rgba(16,185,129,0.08)]"
                      : "border border-transparent hover:bg-white/4 hover:border-white/6"
                    }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors duration-150
                    ${isActive ? "text-primary" : `${color} group-hover:text-white/70`}`}
                />
                {!collapsed && (
                  <span className={`text-[11px] font-mono font-semibold tracking-wide whitespace-nowrap transition-colors duration-150
                    ${isActive ? "text-primary" : "text-muted-foreground/50 group-hover:text-white/60"}`}>
                    {label}
                  </span>
                )}
                {!collapsed && isActive && (
                  <div className="ml-auto w-1 h-1 rounded-full bg-primary animate-pulse shrink-0" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Status + collapse */}
        <div className="border-t border-white/6 p-2 space-y-1 shrink-0">
          {!collapsed && (
            <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-primary/4 border border-primary/10">
              <Activity className="w-2.5 h-2.5 text-primary/50 shrink-0" />
              <span className="text-[8px] font-mono text-primary/50 truncate">FHE · Live · SoSoValue</span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(v => !v)}
            className="w-full flex items-center justify-center gap-2 px-2 py-2 rounded-xl border border-white/6 hover:border-white/12 text-muted-foreground/30 hover:text-muted-foreground/60 transition-all"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed
              ? <ChevronRight className="w-3 h-3" />
              : <><ChevronLeft className="w-3 h-3" /><span className="text-[9px] font-mono">Collapse</span></>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div
        className="flex-1 min-h-screen transition-all duration-300"
        style={{ marginLeft: sidebarW }}
      >
        {children}
      </div>
    </div>
  );
}
