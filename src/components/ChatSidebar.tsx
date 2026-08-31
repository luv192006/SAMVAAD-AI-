import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Plus,
  MessageSquare,
  Upload,
  Trash2,
  FileText,
  Loader2,
  Building2,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  UserCircle2,
  Pencil,
  Check,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Conversation = { id: string; title: string; updated_at: string };
type Doc = { id: string; title: string; status: string; source_type: string };
type UserProfile = { ageGroup: string; profession: string };

const PROFILE_KEY = "samvaad-profile";

const AGE_GROUPS = [
  { id: "below-18", label: "Below 18 (Student / Minor)" },
  { id: "18-25", label: "18 – 25 (Youth / Student)" },
  { id: "26-40", label: "26 – 40 (Adult / Worker)" },
  { id: "41-60", label: "41 – 60 (Mid-career / Farmer)" },
  { id: "60-plus", label: "60+ (Senior Citizen)" },
];

const PROFESSIONS = [
  { id: "farmer", label: "🌾 Farmer / Agriculture Worker" },
  { id: "student", label: "🎓 Student / Job Seeker" },
  { id: "small-business", label: "💼 Small Business / Artisan" },
  { id: "employed", label: "👨‍💼 Salaried / Worker" },
  { id: "unemployed", label: "🏠 Unemployed / Homemaker" },
];

function loadProfileFromStorage(): UserProfile {
  if (typeof window === "undefined") return { ageGroup: "18-25", profession: "student" };
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : { ageGroup: "18-25", profession: "student" };
  } catch {
    return { ageGroup: "18-25", profession: "student" };
  }
}

export function ChatSidebar({
  userId,
  activeId,
  onSelect,
  onNew,
  refreshKey,
  minimized = false,
  onMinimizeToggle,
}: {
  userId: string;
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  refreshKey: number;
  minimized?: boolean;
  onMinimizeToggle?: () => void;
}) {
  const [convos, setConvos] = useState<Conversation[]>([]);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [uploading, setUploading] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(loadProfileFromStorage);
  const [editingProfile, setEditingProfile] = useState(false);

  const load = async () => {
    try {
      const { data: c } = await supabase
        .from("conversations")
        .select("id,title,updated_at")
        .order("updated_at", { ascending: false });
      if (c) setConvos(c);

      const { data: d } = await supabase
        .from("documents")
        .select("id,title,status,source_type")
        .order("created_at", { ascending: false });
      if (d) setDocs(d);
    } catch {
      // Safe fallback for guest sessions
    }
  };

  useEffect(() => {
    load();
    /* eslint-disable-next-line */
  }, [refreshKey, userId]);

  const updateProfile = (newProfile: UserProfile) => {
    setProfile(newProfile);
    if (typeof window !== "undefined") {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(newProfile));
    }
    toast.success("नागरिक पात्रता प्रोफाइल अपडेट हो गई! (Profile Updated)");
  };

  const deleteConvo = async (id: string) => {
    try {
      await supabase.from("conversations").delete().eq("id", id);
    } catch {
      // Ignore fallback
    }
    if (activeId === id) onNew();
    setConvos((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase();
      const sourceType = ext === "pdf" ? "pdf" : ext === "csv" ? "csv" : null;
      if (!sourceType) {
        toast.error("केवल PDF एवं CSV फाइलें ही समर्थित हैं (Only PDF & CSV supported)");
        return;
      }
      const path = `${userId}/${Date.now()}-${file.name}`;
      const { error: upErr } = await supabase.storage.from("documents").upload(path, file);
      if (upErr) throw upErr;

      const { data: doc, error: insErr } = await supabase
        .from("documents")
        .insert({
          user_id: userId,
          title: file.name,
          source_type: sourceType,
          storage_path: path,
          status: "processing",
        })
        .select()
        .single();
      if (insErr) throw insErr;

      toast.info("सरकारी दस्तावेज का विश्लेषण जारी है...");
      load();
      await supabase.functions.invoke("ingest-document", { body: { documentId: doc.id } });
      toast.success(`"${file.name}" इंडेक्स हो गया है।`);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "फाइल अपलोड में असमर्थ");
    } finally {
      setUploading(false);
    }
  };

  // Minimized Icon-Only Sidebar View
  if (minimized) {
    return (
      <div className="flex flex-col items-center h-full bg-sidebar text-sidebar-foreground py-3 px-1 space-y-4">
        {onMinimizeToggle && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onMinimizeToggle}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            title="Expand Recent Queries Sidebar"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}

        <Button
          onClick={onNew}
          size="icon"
          className="h-9 w-9 bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs"
          title="New Consultation / नया प्रश्न"
        >
          <Plus className="h-4 w-4" />
        </Button>

        <div className="w-8 border-b border-sidebar-border" />

        {/* Profile Icon Shortcut */}
        <button
          onClick={onMinimizeToggle}
          className="h-8 w-8 rounded-lg flex items-center justify-center text-primary hover:bg-sidebar-accent"
          title="Citizen Profile Settings"
        >
          <UserCircle2 className="h-5 w-5" />
        </button>

        <div className="w-8 border-b border-sidebar-border" />

        {/* Recent Queries Icons */}
        <div className="flex-1 overflow-y-auto w-full flex flex-col items-center gap-2">
          {convos.slice(0, 8).map((c) => (
            <button
              key={c.id}
              onClick={() => onSelect(c.id)}
              className={cn(
                "h-8 w-8 rounded-lg flex items-center justify-center text-xs transition relative group",
                activeId === c.id
                  ? "bg-primary text-primary-foreground font-bold shadow-xs"
                  : "hover:bg-sidebar-accent text-muted-foreground hover:text-foreground"
              )}
              title={c.title}
            >
              <MessageSquare className="h-4 w-4" />
            </button>
          ))}
        </div>

        {/* Document Upload Icon */}
        <label
          className={cn(
            "h-8 w-8 rounded-lg flex items-center justify-center text-primary hover:bg-sidebar-accent cursor-pointer border border-dashed border-primary/40",
            uploading && "opacity-50 pointer-events-none"
          )}
          title="Upload PDF or CSV Document"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          <input
            type="file"
            accept=".pdf,.csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUpload(f);
              e.target.value = "";
            }}
          />
        </label>
      </div>
    );
  }

  const currentAgeLabel = AGE_GROUPS.find((a) => a.id === profile.ageGroup)?.label || profile.ageGroup;
  const currentProfLabel = PROFESSIONS.find((p) => p.id === profile.profession)?.label || profile.profession;

  // Full Expanded Sidebar View
  return (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
      {/* Top Header Action Bar with Minimize Toggle */}
      <div className="p-3 border-b border-sidebar-border/60 bg-sidebar/50 flex items-center justify-between gap-2">
        <Button
          onClick={onNew}
          className="flex-1 justify-start gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs font-semibold text-xs py-2"
        >
          <Plus className="h-4 w-4 text-amber-300" />
          <span>नया प्रश्न / New Query</span>
        </Button>

        {onMinimizeToggle && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onMinimizeToggle}
            className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
            title="Minimize Sidebar"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {/* Interactive Citizen Profile Manager Section */}
        <div className="bg-primary/5 border-2 border-primary/20 rounded-xl p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-extrabold text-primary uppercase tracking-wider flex items-center gap-1.5">
              <UserCircle2 className="h-4 w-4 text-primary" /> पात्रता प्रोफाइल / CITIZEN PROFILE
            </div>
            <button
              onClick={() => setEditingProfile((e) => !e)}
              className="text-[11px] text-primary hover:underline font-bold flex items-center gap-1 bg-card border border-primary/30 px-2 py-0.5 rounded shadow-2xs"
            >
              <Pencil className="h-3 w-3" /> {editingProfile ? "Done" : "Manage"}
            </button>
          </div>

          {!editingProfile ? (
            <div className="space-y-1 text-xs">
              <div className="bg-card border rounded-lg px-2.5 py-1.5 font-semibold text-foreground flex items-center justify-between">
                <span className="text-muted-foreground text-[10px] uppercase">Age Group:</span>
                <span className="truncate ml-1 font-bold text-primary">{currentAgeLabel}</span>
              </div>
              <div className="bg-card border rounded-lg px-2.5 py-1.5 font-semibold text-foreground flex items-center justify-between">
                <span className="text-muted-foreground text-[10px] uppercase">Category:</span>
                <span className="truncate ml-1 font-bold text-emerald-700 dark:text-emerald-400">{currentProfLabel}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3 pt-1 text-xs">
              <div>
                <label className="text-[10px] font-bold uppercase text-muted-foreground block mb-1">
                  1. Age Group / आयु वर्ग:
                </label>
                <select
                  value={profile.ageGroup}
                  onChange={(e) => updateProfile({ ...profile, ageGroup: e.target.value })}
                  className="w-full bg-card border border-primary/40 rounded-lg p-1.5 text-xs font-semibold text-foreground focus:ring-2 focus:ring-primary/20"
                >
                  {AGE_GROUPS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-muted-foreground block mb-1">
                  2. Occupation / व्यवसाय:
                </label>
                <select
                  value={profile.profession}
                  onChange={(e) => updateProfile({ ...profile, profession: e.target.value })}
                  className="w-full bg-card border border-primary/40 rounded-lg p-1.5 text-xs font-semibold text-foreground focus:ring-2 focus:ring-primary/20"
                >
                  {PROFESSIONS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                size="sm"
                onClick={() => setEditingProfile(false)}
                className="w-full h-7 text-xs bg-primary text-primary-foreground font-bold"
              >
                <Check className="h-3.5 w-3.5 mr-1" /> Save Profile
              </Button>
            </div>
          )}
        </div>

        {/* Recent Queries */}
        <div>
          <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider px-2 mb-1.5 flex items-center gap-1">
            <MessageSquare className="h-3 w-3 text-primary" /> हाल के प्रश्न / RECENT QUERIES
          </div>
          {convos.length === 0 && (
            <div className="text-xs text-muted-foreground px-2 py-2 italic">
              कोई पिछला संवाद नहीं (No conversations yet)
            </div>
          )}
          {convos.map((c) => (
            <div
              key={c.id}
              className={cn(
                "group flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs cursor-pointer transition font-medium",
                activeId === c.id
                  ? "bg-primary/10 text-primary font-bold shadow-2xs border border-primary/30"
                  : "hover:bg-sidebar-accent/60 text-foreground"
              )}
              onClick={() => onSelect(c.id)}
            >
              <MessageSquare className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="truncate flex-1">{c.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteConvo(c.id);
                }}
                className="opacity-0 group-hover:opacity-100 transition p-1 hover:bg-destructive/10 rounded"
                title="Delete Consultation"
              >
                <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
              </button>
            </div>
          ))}
        </div>

        {/* Official Scheme Documents (PDF/CSV) */}
        <div>
          <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider px-2 mb-1.5 flex items-center gap-1">
            <Building2 className="h-3 w-3 text-primary" /> आपके दस्तावेज़ / OFFICIAL DOCS
          </div>
          <label
            className={cn(
              "flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer hover:bg-sidebar-accent border border-dashed border-primary/40 bg-primary/5 text-primary transition",
              uploading && "opacity-50 pointer-events-none"
            )}
          >
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            <span>{uploading ? "अपलोड जारी है..." : "Upload PDF or CSV"}</span>
            <input
              type="file"
              accept=".pdf,.csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleUpload(f);
                e.target.value = "";
              }}
            />
          </label>
          {docs.length > 0 && (
            <div className="mt-2 space-y-1">
              {docs.map((d) => (
                <div key={d.id} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs bg-card border">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span className="truncate flex-1 text-[11px] font-medium">{d.title}</span>
                  {d.status === "processing" && <Loader2 className="h-3 w-3 animate-spin text-amber-500" />}
                  {d.status === "error" && <span className="text-destructive font-bold">!</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer Branding Info */}
      <div className="p-3 border-t border-sidebar-border bg-sidebar/80 text-[10px] text-muted-foreground space-y-1">
        <div className="flex items-center gap-1 font-semibold text-foreground">
          <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" /> भारत सरकार योजना सेवा
        </div>
        <p className="leading-tight text-[10px] text-muted-foreground/80">
          GIGW Guidelines Compliant • Accessibility Friendly • Direct Supabase Connectivity
        </p>
      </div>
    </div>
  );
}