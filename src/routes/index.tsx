import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/hooks/useLanguage";
import { GovHeader, type FontScale } from "@/components/GovHeader";
import { ChatSidebar } from "@/components/ChatSidebar";
import { ChatPane } from "@/components/ChatPane";
import { Toaster } from "@/components/ui/sonner";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const { user, loading } = useAuth();
  const { theme, toggle } = useTheme();
  const { lang, setLang } = useLanguage();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarMinimized, setSidebarMinimized] = useState(false);
  const [fontScale, setFontScale] = useState<FontScale>("base");
  const [highContrast, setHighContrast] = useState(false);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-12 w-12 rounded-2xl flex items-center justify-center text-primary-foreground animate-pulse shadow-md" style={{ background: "var(--gradient-primary)" }}>
            <Sparkles className="h-6 w-6 text-amber-300" />
          </div>
          <p className="text-sm font-semibold text-muted-foreground animate-pulse">
            भारत सरकार योजना सहायक लोड हो रहा है...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("h-screen flex flex-col bg-background text-foreground transition-all", `font-scale-${fontScale}`, highContrast && "high-contrast")}>
      <Toaster />
      
      {/* Government of India Portal Header */}
      <GovHeader
        lang={lang}
        onLangChange={setLang}
        theme={theme}
        onThemeToggle={toggle}
        fontScale={fontScale}
        onFontScaleChange={setFontScale}
        highContrast={highContrast}
        onHighContrastToggle={() => setHighContrast((c) => !c)}
        sidebarOpen={sidebarOpen}
        onSidebarToggle={() => setSidebarOpen((o) => !o)}
        sidebarMinimized={sidebarMinimized}
        onSidebarMinimizeToggle={() => setSidebarMinimized((m) => !m)}
      />

      {/* Main Content Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        <aside
          className={cn(
            "shrink-0 border-r md:block transition-all duration-300 z-20 bg-sidebar",
            sidebarMinimized ? "w-16" : "w-72",
            sidebarOpen ? "absolute inset-y-0 left-0 w-72 shadow-2xl md:relative md:shadow-none" : "hidden md:block"
          )}
        >
          <ChatSidebar
            userId={user.id}
            activeId={activeId}
            refreshKey={refreshKey}
            minimized={sidebarMinimized}
            onMinimizeToggle={() => setSidebarMinimized((m) => !m)}
            onSelect={(id) => {
              setActiveId(id);
              setSidebarOpen(false);
            }}
            onNew={() => {
              setActiveId(null);
              setSidebarOpen(false);
            }}
          />
        </aside>

        <main className="flex-1 overflow-hidden flex flex-col bg-background">
          <ChatPane
            userId={user.id}
            conversationId={activeId}
            lang={lang}
            sidebarMinimized={sidebarMinimized}
            onToggleSidebar={() => setSidebarMinimized((m) => !m)}
            onConversationCreated={(id) => {
              setActiveId(id);
              setRefreshKey((k) => k + 1);
            }}
          />
        </main>
      </div>
    </div>
  );
}
