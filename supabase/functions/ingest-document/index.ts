import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders, chunkText } from "../_shared/cors.ts";
import { extractText, getDocumentProxy } from "https://esm.sh/unpdf@0.12.1/pdfjs";

async function extractPdfText(bytes: Uint8Array): Promise<string> {
  const pdf = await getDocumentProxy(bytes);
  const { text } = await extractText(pdf, { mergePages: true });
  return Array.isArray(text) ? text.join("\n\n") : (text as string);
}

function csvToText(csv: string): string {
  // Simple: each row becomes a labelled line "col: value | col: value"
  const lines = csv.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length === 0) return "";
  const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
  return lines.slice(1).map((row) => {
    const cells = row.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    return headers.map((h, i) => `${h}: ${cells[i] ?? ""}`).join(" | ");
  }).join("\n");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = userData.user.id;

    const { documentId } = await req.json() as { documentId: string };
    if (!documentId) throw new Error("documentId required");

    const { data: doc, error: docErr } = await supabase
      .from("documents").select("*").eq("id", documentId).single();
    if (docErr || !doc) throw new Error("Document not found");
    if (doc.user_id !== userId) throw new Error("Forbidden");
    if (!doc.storage_path) throw new Error("No storage_path");

    // Download
    const { data: fileBlob, error: dlErr } = await admin.storage
      .from("documents").download(doc.storage_path);
    if (dlErr || !fileBlob) throw new Error(`Download failed: ${dlErr?.message}`);

    let text = "";
    if (doc.source_type === "pdf") {
      const buf = new Uint8Array(await fileBlob.arrayBuffer());
      text = await extractPdfText(buf);
    } else if (doc.source_type === "csv") {
      text = csvToText(await fileBlob.text());
    } else {
      text = await fileBlob.text();
    }

    const chunks = chunkText(text, 1000, 150);
    if (chunks.length === 0) throw new Error("No extractable text found in file");

    const rows = chunks.map((content, idx) => ({
      document_id: doc.id,
      user_id: userId,
      is_public: false,
      category: doc.category,
      chunk_index: idx,
      content,
      metadata: { title: doc.title, source_type: doc.source_type },
    }));

    const { error: insErr } = await admin.from("document_chunks").insert(rows);
    if (insErr) throw insErr;

    await admin.from("documents").update({ status: "ready" }).eq("id", doc.id);

    return new Response(JSON.stringify({ success: true, chunks: chunks.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ingest error:", e);
    const msg = e instanceof Error ? e.message : "Unknown error";
    // Try to mark document as error
    try {
      const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
      const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const admin = createClient(SUPABASE_URL, SERVICE_ROLE);
      const body = await req.clone().json().catch(() => ({}));
      if (body?.documentId) {
        await admin.from("documents").update({ status: "error", error_message: msg }).eq("id", body.documentId);
      }
    } catch { /* ignore */ }
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});