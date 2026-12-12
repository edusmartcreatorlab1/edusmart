import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const RESERVED_SLUGS = new Set([
  "api",
  "kelola-member",
  "_next",
  "favicon.ico",
  "icon.png",
]);

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error("Konfigurasi Supabase belum lengkap.");
  }

  return createClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

function isAdmin(request: NextRequest) {
  const adminCode = process.env.ADMIN_ACCESS_CODE?.trim();
  const suppliedCode = request.headers.get("x-admin-code")?.trim();

  return Boolean(adminCode && suppliedCode && suppliedCode === adminCode);
}

function normalizeAndValidateUrl(rawUrl: string) {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { error: "Link toko wajib diisi." as const };

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== "https:") {
      return { error: "Link toko harus menggunakan HTTPS." as const };
    }
    return { url: parsed };
  } catch {
    return { error: "Format link toko tidak valid." as const };
  }
}

function validateSlug(rawSlug: string) {
  const slug = rawSlug.trim().toLowerCase();
  if (!slug) {
    return { error: "Slug wajib diisi." as const };
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return {
      error:
        "Format slug hanya boleh huruf kecil, angka, dan tanda hubung (-)." as const,
    };
  }
  if (RESERVED_SLUGS.has(slug)) {
    return {
      error: `Slug "${slug}" tidak bisa digunakan karena sudah dipakai sistem.` as const,
    };
  }
  return { slug };
}

function formatSupabaseError(error: unknown, fallback: string) {
  const err = error as { code?: string; message?: string } | null;
  if (err?.code === "23505") {
    return {
      status: 409,
      message: "Slug sudah digunakan oleh member lain. Silakan pakai slug lain.",
    };
  }
  if (err?.code === "42501") {
    return {
      status: 403,
      message:
        "Izin akses tabel Supabase untuk service_role belum diaktifkan. Jalankan GRANT ALL pada tabel members & member_stores di SQL Editor.",
    };
  }
  return { status: 500, message: fallback };
}

// Mengambil daftar member
export async function GET(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json(
      { error: "Kode akses admin salah." },
      { status: 401 },
    );
  }

  try {
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("members")
      .select(
        `
        id,
        name,
        slug,
        status,
        created_at,
        member_stores (
          id,
          platform,
          store_url
        )
      `,
      )
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ members: data ?? [] });
  } catch (error) {
    console.error("GET members error:", error);
    const formatted = formatSupabaseError(
      error,
      "Gagal mengambil data member.",
    );
    return NextResponse.json(
      { error: formatted.message },
      { status: formatted.status },
    );
  }
}

// Menambahkan member baru
export async function POST(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json(
      { error: "Kode akses admin salah." },
      { status: 401 },
    );
  }

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const slugCheck = validateSlug(String(body.slug || ""));
    const urlCheck = normalizeAndValidateUrl(String(body.store_url || ""));

    if (!name) {
      return NextResponse.json(
        { error: "Nama member wajib diisi." },
        { status: 400 },
      );
    }

    if ("error" in slugCheck) {
      return NextResponse.json({ error: slugCheck.error }, { status: 400 });
    }

    if ("error" in urlCheck) {
      return NextResponse.json({ error: urlCheck.error }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();

    const { data: member, error: memberError } = await supabase
      .from("members")
      .insert({
        name,
        slug: slugCheck.slug,
        status: "active",
      })
      .select("id, name, slug, status")
      .single();

    if (memberError) throw memberError;

    const { error: storeError } = await supabase.from("member_stores").insert({
      member_id: member.id,
      platform: urlCheck.url.hostname,
      store_url: urlCheck.url.toString(),
    });

    if (storeError) {
      await supabase.from("members").delete().eq("id", member.id);
      throw storeError;
    }

    return NextResponse.json(
      { message: "Member berhasil ditambahkan.", member },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST member error:", error);
    const formatted = formatSupabaseError(
      error,
      "Gagal menyimpan member. Periksa apakah slug sudah digunakan.",
    );
    return NextResponse.json(
      { error: formatted.message },
      { status: formatted.status },
    );
  }
}

// Mengubah data member / status / link toko
export async function PATCH(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json(
      { error: "Kode akses admin salah." },
      { status: 401 },
    );
  }

  try {
    const body = await request.json();
    const id = String(body.id || "").trim();

    if (!id) {
      return NextResponse.json(
        { error: "ID member wajib disertakan." },
        { status: 400 },
      );
    }

    const memberUpdates: Record<string, string> = {};

    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (!name) {
        return NextResponse.json(
          { error: "Nama member tidak boleh kosong." },
          { status: 400 },
        );
      }
      memberUpdates.name = name;
    }

    if (body.slug !== undefined) {
      const slugCheck = validateSlug(String(body.slug));
      if ("error" in slugCheck) {
        return NextResponse.json({ error: slugCheck.error }, { status: 400 });
      }
      memberUpdates.slug = slugCheck.slug;
    }

    if (body.status !== undefined) {
      const status = String(body.status).trim().toLowerCase();
      if (status !== "active" && status !== "inactive") {
        return NextResponse.json(
          { error: "Status harus active atau inactive." },
          { status: 400 },
        );
      }
      memberUpdates.status = status;
    }

    let parsedStoreUrl: URL | undefined;
    if (body.store_url !== undefined) {
      const urlCheck = normalizeAndValidateUrl(String(body.store_url));
      if ("error" in urlCheck) {
        return NextResponse.json({ error: urlCheck.error }, { status: 400 });
      }
      parsedStoreUrl = urlCheck.url;
    }

    const supabase = getSupabaseAdmin();

    if (Object.keys(memberUpdates).length > 0) {
      const { error: updateMemberError } = await supabase
        .from("members")
        .update(memberUpdates)
        .eq("id", id);

      if (updateMemberError) throw updateMemberError;
    }

    if (parsedStoreUrl) {
      const { data: existingStores, error: fetchStoreError } = await supabase
        .from("member_stores")
        .select("id")
        .eq("member_id", id)
        .limit(1);

      if (fetchStoreError) throw fetchStoreError;

      if (existingStores && existingStores.length > 0) {
        const { error: updateStoreError } = await supabase
          .from("member_stores")
          .update({
            platform: parsedStoreUrl.hostname,
            store_url: parsedStoreUrl.toString(),
          })
          .eq("id", existingStores[0].id);

        if (updateStoreError) throw updateStoreError;
      } else {
        const { error: insertStoreError } = await supabase
          .from("member_stores")
          .insert({
            member_id: id,
            platform: parsedStoreUrl.hostname,
            store_url: parsedStoreUrl.toString(),
          });

        if (insertStoreError) throw insertStoreError;
      }
    }

    return NextResponse.json({ message: "Data member berhasil diperbarui." });
  } catch (error) {
    console.error("PATCH member error:", error);
    const formatted = formatSupabaseError(
      error,
      "Gagal memperbarui data member.",
    );
    return NextResponse.json(
      { error: formatted.message },
      { status: formatted.status },
    );
  }
}

// Menghapus member
export async function DELETE(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json(
      { error: "Kode akses admin salah." },
      { status: 401 },
    );
  }

  try {
    const body = await request.json();
    const id = String(body.id || "").trim();

    if (!id) {
      return NextResponse.json(
        { error: "ID member wajib disertakan." },
        { status: 400 },
      );
    }

    const supabase = getSupabaseAdmin();

    const { error: deleteStoresError } = await supabase
      .from("member_stores")
      .delete()
      .eq("member_id", id);

    if (deleteStoresError) throw deleteStoresError;

    const { error: deleteMemberError } = await supabase
      .from("members")
      .delete()
      .eq("id", id);

    if (deleteMemberError) throw deleteMemberError;

    return NextResponse.json({ message: "Member berhasil dihapus." });
  } catch (error) {
    console.error("DELETE member error:", error);
    const formatted = formatSupabaseError(error, "Gagal menghapus member.");
    return NextResponse.json(
      { error: formatted.message },
      { status: formatted.status },
    );
  }
}
