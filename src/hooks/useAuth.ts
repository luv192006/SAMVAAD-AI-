import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

const GUEST_ID_KEY = "samvaad-guest-user-id";

function getOrCreateGuestId(): string {
  if (typeof window === "undefined") return "guest-default-user";
  let gid = localStorage.getItem(GUEST_ID_KEY);
  if (!gid) {
    gid = `guest-${crypto.randomUUID()}`;
    localStorage.setItem(GUEST_ID_KEY, gid);
  }
  return gid;
}

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | { id: string; email?: string; isGuest?: boolean } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (s?.user) {
        setUser(s.user);
      } else {
        setUser({ id: getOrCreateGuestId(), email: "guest@nic.in", isGuest: true });
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user) {
        setUser(data.session.user);
      } else {
        // Automatically attempt anonymous sign in if enabled, fallback to guest UUID
        supabase.auth
          .signInAnonymously()
          .then(({ data: anonData }) => {
            if (anonData?.user) {
              setUser(anonData.user);
            } else {
              setUser({ id: getOrCreateGuestId(), email: "citizen@gov.in", isGuest: true });
            }
          })
          .catch(() => {
            setUser({ id: getOrCreateGuestId(), email: "citizen@gov.in", isGuest: true });
          })
          .finally(() => {
            setLoading(false);
          });
        return;
      }
      setLoading(false);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  return { session, user, loading };
}