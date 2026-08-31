import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LANGUAGES, type LangCode } from "@/lib/languages";
import { Sun, Moon, Eye, Menu, X, ShieldCheck, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export type FontScale = "sm" | "base" | "lg" | "xl";

interface GovHeaderProps {
  lang: LangCode;
  onLangChange: (lang: LangCode) => void;
  theme: string;
  onThemeToggle: () => void;
  fontScale: FontScale;
  onFontScaleChange: (scale: FontScale) => void;
  highContrast: boolean;
  onHighContrastToggle: () => void;
  sidebarOpen: boolean;
  onSidebarToggle: () => void;
  sidebarMinimized?: boolean;
  onSidebarMinimizeToggle?: () => void;
}

export function GovHeader({
  lang,
  onLangChange,
  theme,
  onThemeToggle,
  fontScale,
  onFontScaleChange,
  highContrast,
  onHighContrastToggle,
  sidebarOpen,
  onSidebarToggle,
  sidebarMinimized,
  onSidebarMinimizeToggle,
}: GovHeaderProps) {
  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    const d = new Date();
    setCurrentDate(d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }));
  }, []);

  return (
    <header className="border-b bg-card text-card-foreground shrink-0 shadow-sm">
      {/* Top Tricolor Strip */}
      <div className="gov-tricolor-band" aria-hidden="true" />

      {/* GIGW Accessibility & Official Links Toolbar */}
      <div className="bg-primary/95 text-primary-foreground text-xs px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-primary-foreground/10">
        <div className="flex items-center gap-2 font-medium">
          <span className="inline-flex items-center gap-1 bg-amber-500/20 text-amber-200 px-1.5 py-0.5 rounded text-[11px]">
            <ShieldCheck className="h-3 w-3 text-amber-300" /> भारत सरकार | Government of India
          </span>
          <span className="hidden md:inline text-primary-foreground/70">•</span>
          <span className="hidden md:inline text-primary-foreground/80">राष्ट्रीय नागरिक सेवा पोर्टल</span>
        </div>

        {/* Accessibility Toolbar Controls */}
        <div className="flex items-center gap-1.5 ml-auto">
          {/* Date Indicator */}
          <span className="hidden sm:inline text-primary-foreground/70 text-[11px] mr-2">{currentDate}</span>

          {/* Text Size Resizer */}
          <div className="flex items-center bg-black/20 rounded p-0.5 text-[11px]">
            <span className="text-primary-foreground/70 px-1 text-[10px] hidden sm:inline">Text Size:</span>
            <button
              onClick={() => onFontScaleChange("sm")}
              className={cn("px-1.5 py-0.5 rounded transition hover:bg-white/20 font-bold", fontScale === "sm" && "bg-white/30 text-white")}
              title="Decrease Font Size (A-)"
              aria-label="Decrease Font Size"
            >
              A-
            </button>
            <button
              onClick={() => onFontScaleChange("base")}
              className={cn("px-1.5 py-0.5 rounded transition hover:bg-white/20 font-bold", fontScale === "base" && "bg-white/30 text-white")}
              title="Standard Font Size (A)"
              aria-label="Standard Font Size"
            >
              A
            </button>
            <button
              onClick={() => onFontScaleChange("lg")}
              className={cn("px-1.5 py-0.5 rounded transition hover:bg-white/20 font-bold", fontScale === "lg" && "bg-white/30 text-white")}
              title="Increase Font Size (A+)"
              aria-label="Increase Font Size"
            >
              A+
            </button>
            <button
              onClick={() => onFontScaleChange("xl")}
              className={cn("px-1.5 py-0.5 rounded transition hover:bg-white/20 font-bold", fontScale === "xl" && "bg-white/30 text-white")}
              title="Extra Large Font Size (A++)"
              aria-label="Extra Large Font Size"
            >
              A++
            </button>
          </div>

          {/* High Contrast Toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onHighContrastToggle}
            className={cn("h-7 px-2 text-[11px] gap-1 hover:bg-white/20 text-primary-foreground", highContrast && "bg-amber-400 text-black font-bold")}
            title="Toggle High Contrast Mode"
            aria-label="Toggle High Contrast"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Contrast</span>
          </Button>

          {/* Light/Dark Mode */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onThemeToggle}
            className="h-7 w-7 text-primary-foreground hover:bg-white/20"
            title="Toggle Theme Mode"
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </Button>
        </div>
      </div>

      {/* Main Government Banner & Navigation */}
      <div className="px-4 py-2 flex items-center justify-between gap-4">
        {/* Left Branding & Sidebar Collapse Controls */}
        <div className="flex items-center gap-3">
          {/* Mobile Drawer Button */}
          <Button variant="ghost" size="icon" className="md:hidden" onClick={onSidebarToggle} aria-label="Toggle menu">
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>

          {/* Desktop Sidebar Minimize/Expand Button */}
          {onSidebarMinimizeToggle && (
            <Button
              variant="outline"
              size="sm"
              onClick={onSidebarMinimizeToggle}
              className="hidden md:flex items-center gap-1.5 h-8 px-2 text-xs font-medium text-foreground hover:bg-accent"
              title={sidebarMinimized ? "Expand Recent Queries Sidebar" : "Minimize Sidebar for Wide View"}
            >
              {sidebarMinimized ? <PanelLeftOpen className="h-4 w-4 text-primary" /> : <PanelLeftClose className="h-4 w-4 text-primary" />}
              <span className="text-[11px] font-semibold">{sidebarMinimized ? "Expand Sidebar" : "Minimize Sidebar"}</span>
            </Button>
          )}

          {/* National Emblem Insignia SVG */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-primary shrink-0 shadow-inner">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-amber-600 dark:text-amber-400">
                <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="12" cy="12" r="3" fill="currentColor" />
                <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold tracking-tight text-base sm:text-lg leading-none text-foreground">
                  संवाद AI <span className="text-xs font-normal text-muted-foreground ml-1">Samvaad AI</span>
                </h1>
                <span className="bg-emerald-600 text-white text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wide">
                  Official Portal
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 font-medium">
                Government Scheme Eligibility Assistant • सरकारी योजना पात्रता सहायक
              </p>
            </div>
          </div>
        </div>

        {/* Right Section: Language Switcher Dropdown */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-muted/60 border rounded-lg px-2 py-1">
            <span className="text-xs font-semibold text-muted-foreground hidden sm:inline">भाषा / Language:</span>
            <Select value={lang} onValueChange={(v) => onLangChange(v as LangCode)}>
              <SelectTrigger className="h-7 border-none bg-transparent shadow-none focus:ring-0 text-xs font-bold text-foreground gap-1 px-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {LANGUAGES.map((l) => (
                  <SelectItem key={l.code} value={l.code} className="text-xs font-medium cursor-pointer">
                    <span className="font-semibold">{l.native}</span> <span className="text-muted-foreground ml-1">({l.label})</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </header>
  );
}
