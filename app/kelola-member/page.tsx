"use client";

import { useEffect, useState } from "react";

type MemberStore = {
  id: string;
  platform: string;
  store_url: string;
};

type Member = {
  id: string;
  name: string;
  slug: string;
  status: string;
  member_stores: MemberStore[];
};

type Notice = {
  type: "success" | "error";
  text: string;
} | null;

const PROMO_DOMAIN_STORAGE_KEY = "edusmart_promo_base_url";
const DEFAULT_SITE_URL = "https://edusmart-digital.vercel.app";
const ENV_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL;

function makeSlug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeBaseUrl(value: string) {
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(trimmed)) {
    return `http://${trimmed}`;
  }
  return `https://${trimmed}`;
}

function isLocalhostUrl(url: string) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(url);
}

export default function KelolaMemberPage() {
  const [adminCode, setAdminCode] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [origin, setOrigin] = useState("");
  const [promoDomainInput, setPromoDomainInput] = useState("");

  const [members, setMembers] = useState<Member[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEditedManually, setSlugEditedManually] = useState(false);
  const [storeUrl, setStoreUrl] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editStoreUrl, setEditStoreUrl] = useState("");

  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    const currentOrigin = normalizeBaseUrl(window.location.origin);
    setOrigin(currentOrigin);

    const envUrl = normalizeBaseUrl(ENV_SITE_URL);
    if (envUrl) {
      setPromoDomainInput(envUrl);
      return;
    }

    if (!isLocalhostUrl(currentOrigin)) {
      setPromoDomainInput(currentOrigin);
      return;
    }

    const saved = normalizeBaseUrl(
      window.localStorage.getItem(PROMO_DOMAIN_STORAGE_KEY) || "",
    );
    setPromoDomainInput(saved || currentOrigin);
  }, []);

  const effectiveBaseUrl = normalizeBaseUrl(promoDomainInput) || origin;
  const usingLocalhost = isLocalhostUrl(effectiveBaseUrl);
  const previewUrl = effectiveBaseUrl
    ? `${effectiveBaseUrl}/${slug || "nama-member"}`
    : `/${slug || "nama-member"}`;

  function handlePromoDomainChange(value: string) {
    setPromoDomainInput(value);
    const normalized = normalizeBaseUrl(value);
    if (normalized && !isLocalhostUrl(normalized)) {
      window.localStorage.setItem(PROMO_DOMAIN_STORAGE_KEY, normalized);
    } else if (!value.trim()) {
      window.localStorage.removeItem(PROMO_DOMAIN_STORAGE_KEY);
    }
  }

  async function parseResponse(response: Response) {
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      return await response.json();
    }
    const text = await response.text();
    throw new Error(
      text ? `Server mengembalikan respons non-JSON (${response.status}).` : "Respons server tidak valid.",
    );
  }

  async function loadMembers(code = adminCode) {
    const response = await fetch("/api/member", {
      headers: { "x-admin-code": code },
      cache: "no-store",
    });

    const result = await parseResponse(response);

    if (!response.ok) {
      throw new Error(result.error || "Gagal mengambil data member.");
    }

    setMembers(result.members || []);
  }

  async function unlockDashboard(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!adminCode.trim()) return;

    setLoading(true);
    setNotice(null);

    try {
      await loadMembers(adminCode);
      setIsUnlocked(true);
    } catch (error) {
      setNotice({
        type: "error",
        text:
          error instanceof Error ? error.message : "Kode akses tidak valid.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function addMember(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setNotice(null);

    try {
      const response = await fetch("/api/member", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-code": adminCode,
        },
        body: JSON.stringify({
          name,
          slug,
          store_url: storeUrl,
        }),
      });

      const result = await parseResponse(response);

      if (!response.ok) {
        throw new Error(result.error || "Gagal menyimpan member.");
      }

      const createdSlug = result.member?.slug || slug;
      await loadMembers();
      setName("");
      setSlug("");
      setSlugEditedManually(false);
      setStoreUrl("");
      setNotice({
        type: "success",
        text: `Member berhasil ditambahkan! Link promosi: ${effectiveBaseUrl}/${createdSlug}`,
      });
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Terjadi kesalahan.",
      });
    } finally {
      setLoading(false);
    }
  }

  function startEdit(member: Member) {
    setEditingId(member.id);
    setEditName(member.name);
    setEditSlug(member.slug);
    setEditStoreUrl(member.member_stores?.[0]?.store_url || "");
    setNotice(null);
  }

  async function saveEdit(memberId: string) {
    setBusyId(memberId);
    setNotice(null);

    try {
      const response = await fetch("/api/member", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-code": adminCode,
        },
        body: JSON.stringify({
          id: memberId,
          name: editName,
          slug: editSlug,
          store_url: editStoreUrl,
        }),
      });

      const result = await parseResponse(response);

      if (!response.ok) {
        throw new Error(result.error || "Gagal memperbarui member.");
      }

      await loadMembers();
      setEditingId(null);
      setNotice({
        type: "success",
        text: "Data member berhasil diperbarui.",
      });
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal memperbarui member.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function toggleStatus(member: Member) {
    const nextStatus = member.status === "active" ? "inactive" : "active";
    setBusyId(member.id);
    setNotice(null);

    try {
      const response = await fetch("/api/member", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-code": adminCode,
        },
        body: JSON.stringify({
          id: member.id,
          status: nextStatus,
        }),
      });

      const result = await parseResponse(response);

      if (!response.ok) {
        throw new Error(result.error || "Gagal mengubah status member.");
      }

      await loadMembers();
      setNotice({
        type: "success",
        text: `Status ${member.name} diubah menjadi ${nextStatus}.`,
      });
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal mengubah status.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function deleteMember(member: Member) {
    const confirmed = window.confirm(
      `Hapus member "${member.name}" (/${member.slug})? Link promosinya tidak akan bisa digunakan lagi.`,
    );
    if (!confirmed) return;

    setBusyId(member.id);
    setNotice(null);

    try {
      const response = await fetch("/api/member", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "x-admin-code": adminCode,
        },
        body: JSON.stringify({ id: member.id }),
      });

      const result = await parseResponse(response);

      if (!response.ok) {
        throw new Error(result.error || "Gagal menghapus member.");
      }

      await loadMembers();
      setNotice({
        type: "success",
        text: `Member "${member.name}" berhasil dihapus.`,
      });
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal menghapus member.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function copyLink(slugValue: string) {
    const fullUrl = `${effectiveBaseUrl || window.location.origin}/${slugValue}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedSlug(slugValue);
      setNotice({
        type: "success",
        text: `Link promosi ${fullUrl} berhasil disalin!`,
      });
      window.setTimeout(() => {
        setCopiedSlug((prev) => (prev === slugValue ? null : prev));
      }, 2000);
    } catch {
      setNotice({
        type: "error",
        text: `Gagal menyalin otomatis. Salin manual link ini: ${fullUrl}`,
      });
    }
  }

  if (!isUnlocked) {
    return (
      <main className="min-h-screen bg-[#FFF8F3] text-[#263F46] flex items-center justify-center p-6">
        <form
          onSubmit={unlockDashboard}
          className="w-full max-w-md bg-white border border-[#EEDCE5] rounded-3xl shadow-lg p-8"
        >
          <p className="text-xs font-bold tracking-widest text-[#C43C74] uppercase">
            Edusmart Creator
          </p>
          <h1 className="text-2xl font-extrabold text-[#263F46] mt-1">
            Kelola Member
          </h1>
          <p className="text-sm text-[#52666A] mt-2 mb-6">
            Masukkan kode akses admin untuk membuat dan mengelola link promosi
            member.
          </p>

          <input
            type="password"
            value={adminCode}
            onChange={(e) => setAdminCode(e.target.value)}
            placeholder="Kode akses admin"
            autoFocus
            className="w-full border border-[#EEDCE5] rounded-xl p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-[#C43C74]"
          />

          <button
            type="submit"
            disabled={loading || !adminCode.trim()}
            className="w-full bg-[#C43C74] hover:bg-[#A83265] text-white rounded-xl p-3 font-bold transition disabled:opacity-50"
          >
            {loading ? "Memeriksa..." : "Masuk Dashboard"}
          </button>

          {notice && (
            <p className="text-red-600 text-sm mt-4 leading-relaxed">
              {notice.text}
            </p>
          )}
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF8F3] text-[#263F46] p-5 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#C43C74] uppercase">
              Edusmart Creator
            </p>
            <h1 className="text-3xl font-extrabold text-[#263F46] mt-1">
              Kelola Member
            </h1>
            <p className="text-sm text-[#52666A] mt-1">
              Buat slug unik dan salin link landing page untuk dibagikan ke tiap
              member.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsUnlocked(false);
              setAdminCode("");
              setMembers([]);
              setNotice(null);
            }}
            className="border border-[#C43C74] text-[#C43C74] hover:bg-[#F7E7EF] rounded-xl px-4 py-2 text-sm font-semibold transition"
          >
            Keluar
          </button>
        </header>

        {notice && (
          <div
            className={`rounded-2xl px-4 py-3 text-sm font-medium border ${
              notice.type === "success"
                ? "bg-green-50 border-green-200 text-green-800"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {notice.text}
          </div>
        )}

        {/* PENGATURAN DOMAIN LINK PROMOSI */}
        <section className="bg-white border border-[#EEDCE5] rounded-3xl shadow-sm p-5 md:p-6">
          <div className="flex flex-col md:flex-row md:items-end gap-3">
            <div className="flex-1">
              <label className="block text-sm font-bold text-[#263F46] mb-1.5">
                Domain Link Promosi (Vercel / Domain Utama)
              </label>
              <input
                value={promoDomainInput}
                onChange={(e) => handlePromoDomainChange(e.target.value)}
                placeholder="https://edusmart-digital.vercel.app"
                className="w-full border border-[#EEDCE5] rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C43C74]"
              />
            </div>
            {origin && effectiveBaseUrl !== origin && (
              <button
                type="button"
                onClick={() => handlePromoDomainChange(origin)}
                className="border border-gray-300 text-[#263F46] hover:bg-gray-50 rounded-xl px-4 py-2.5 text-xs font-semibold shrink-0"
              >
                Gunakan Domain Saat Ini
              </button>
            )}
          </div>
          {usingLocalhost ? (
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mt-3">
              Saat ini masih memakai <strong>localhost</strong>. Tempel domain
              Vercel kamu di kolom atas (atau isi{" "}
              <code>NEXT_PUBLIC_SITE_URL</code> di <code>.env.local</code>) agar
              semua link member otomatis memakai domain Vercel kamu.
            </p>
          ) : (
            <p className="text-xs text-[#647477] mt-2">
              Semua link promosi dan tombol &ldquo;Salin Link&rdquo; otomatis
              menggunakan domain{" "}
              <span className="font-semibold text-[#C43C74]">
                {effectiveBaseUrl}
              </span>
              .
            </p>
          )}
        </section>

        {/* FORM TAMBAH MEMBER */}
        <section className="bg-white border border-[#EEDCE5] rounded-3xl shadow-sm p-6 md:p-8">
          <h2 className="text-xl font-extrabold text-[#263F46] mb-5">
            + Tambah Member Baru
          </h2>

          <form onSubmit={addMember} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Nama Member
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setName(nextName);
                    if (!slugEditedManually) {
                      setSlug(makeSlug(nextName));
                    }
                  }}
                  placeholder="Contoh: Bunda Ayu"
                  className="w-full border border-[#EEDCE5] rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#C43C74]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Slug Link Promosi
                </label>
                <input
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugEditedManually(true);
                    setSlug(makeSlug(e.target.value));
                  }}
                  placeholder="bunda-ayu"
                  className="w-full border border-[#EEDCE5] rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#C43C74]"
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#FFF8F3] border border-[#EEDCE5] px-4 py-3 text-xs text-[#52666A]">
              Preview link promosi:{" "}
              <span className="font-bold text-[#C43C74] break-all">
                {previewUrl}
              </span>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Link Toko Member (Lynk.id / lainnya)
              </label>
              <input
                required
                value={storeUrl}
                onChange={(e) => setStoreUrl(e.target.value)}
                placeholder="https://lynk.id/namamember"
                className="w-full border border-[#EEDCE5] rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#C43C74]"
              />
              <p className="text-xs text-[#647477] mt-1.5">
                Saat pengunjung klik &ldquo;Dapatkan Produk&rdquo; di link
                member ini, mereka langsung diarahkan ke link toko di atas.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-[#C43C74] hover:bg-[#A83265] text-white rounded-xl px-6 py-3 font-bold shadow-[0_4px_0_#962B58] transition disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : "Simpan & Buat Link Member"}
            </button>
          </form>
        </section>

        {/* DAFTAR MEMBER */}
        <section className="bg-white border border-[#EEDCE5] rounded-3xl shadow-sm p-6 md:p-8">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
            <h2 className="text-xl font-extrabold text-[#263F46]">
              Daftar Member
            </h2>
            <span className="bg-[#F7E7EF] text-[#C43C74] font-bold rounded-full px-3.5 py-1 text-xs">
              {members.length} Member
            </span>
          </div>

          {members.length === 0 ? (
            <p className="text-sm text-[#647477]">
              Belum ada member yang ditambahkan.
            </p>
          ) : (
            <div className="space-y-4">
              {members.map((member) => {
                const isEditing = editingId === member.id;
                const isBusy = busyId === member.id;
                const memberPromoUrl = `${effectiveBaseUrl}/${member.slug}`;
                const memberStoreUrl =
                  member.member_stores?.[0]?.store_url || "-";

                return (
                  <div
                    key={member.id}
                    className="border border-[#EEDCE5] rounded-2xl p-4 md:p-5 bg-[#FFFDFB]"
                  >
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="grid gap-3 md:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold mb-1">
                              Nama Member
                            </label>
                            <input
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="w-full border border-[#EEDCE5] rounded-xl p-2.5 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold mb-1">
                              Slug
                            </label>
                            <input
                              value={editSlug}
                              onChange={(e) =>
                                setEditSlug(makeSlug(e.target.value))
                              }
                              className="w-full border border-[#EEDCE5] rounded-xl p-2.5 text-sm"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Link Toko
                          </label>
                          <input
                            value={editStoreUrl}
                            onChange={(e) => setEditStoreUrl(e.target.value)}
                            className="w-full border border-[#EEDCE5] rounded-xl p-2.5 text-sm"
                          />
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => saveEdit(member.id)}
                            className="bg-[#C43C74] text-white rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-50"
                          >
                            {isBusy ? "Menyimpan..." : "Simpan Perubahan"}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setEditingId(null)}
                            className="border border-gray-300 text-gray-700 rounded-xl px-4 py-2 text-sm font-semibold"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-extrabold text-[#263F46]">
                              {member.name}
                            </h3>
                            <span
                              className={`text-xs font-semibold rounded-full px-2.5 py-0.5 ${
                                member.status === "active"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-gray-200 text-gray-600"
                              }`}
                            >
                              {member.status}
                            </span>
                          </div>
                          <p className="text-sm text-[#C43C74] font-semibold break-all">
                            {memberPromoUrl}
                          </p>
                          <p className="text-xs text-[#647477] break-all">
                            Tujuan toko: {memberStoreUrl}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => copyLink(member.slug)}
                            className="bg-[#C43C74] hover:bg-[#A83265] text-white rounded-xl px-3.5 py-2 text-xs font-bold transition"
                          >
                            {copiedSlug === member.slug
                              ? "Tersalin!"
                              : "Salin Link"}
                          </button>
                          <a
                            href={memberPromoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="border border-[#C43C74] text-[#C43C74] hover:bg-[#F7E7EF] rounded-xl px-3.5 py-2 text-xs font-bold transition"
                          >
                            Buka
                          </a>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => startEdit(member)}
                            className="border border-gray-300 text-[#263F46] hover:bg-gray-50 rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-50"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => toggleStatus(member)}
                            className="border border-gray-300 text-[#263F46] hover:bg-gray-50 rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-50"
                          >
                            {member.status === "active"
                              ? "Nonaktifkan"
                              : "Aktifkan"}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => deleteMember(member)}
                            className="border border-red-200 text-red-600 hover:bg-red-50 rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-50"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
