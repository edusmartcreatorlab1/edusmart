"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "./utils/supabase/client";
import { Poppins } from "next/font/google";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const freeProducts = [
  {
    title: "Capybara Coloring Book",
    description: "Aktivitas mewarnai cozy capybara.",
    category: "GRATIS",
    image:
      "https://drive.google.com/file/d/15oD_WW6pN9SqGocuVSwkxzDsE1kfUdSI/view?usp=drive_link",
    action: "Lihat Sampel",
    sampleLink:
      "https://drive.google.com/file/d/1ySXfXlNTTNcJlHzRm7TMfTqxMuN3mr7r/view?usp=drive_link",
  },
  {
    title: "Coloring Book Sea Animals",
    description: "Aktivitas mewarnai hewan laut.",
    category: "GRATIS",
    image:
      "https://drive.google.com/file/d/1DRMJhnS36nVW3QVxX768cw_RW3aiDuw7/view?usp=drive_link",
    action: "Lihat Sampel",
    sampleLink:
      "https://drive.google.com/file/d/1WcSgP6lsn9QIJolCaxHA6UK4JigB9Te4/view?usp=drive_link",
  },
  {
    title: "Worksheet Tracing",
    description: "Buku berbagai aktivitas untuk anak.",
    category: "GRATIS",
    image:
      "https://drive.google.com/file/d/1x9NYcJPyjgRTH4YjQvAR-G2j55_jZMMC/view?usp=drive_link",
    action: "Lihat Sampel",
    sampleLink:
      "https://drive.google.com/file/d/1X9i8ELGn-QfMWshtgMU9pa4QyGuUg5pc/view?usp=drive_link",
  },
  {
    title: "Worksheet Aktivitas Matching",
    description: "Aktivitas mencocokkan gambar untuk anak.",
    category: "GRATIS",
    image:
      "https://drive.google.com/file/d/1QRtJyDT5G9w5CFCFUIjL43kDHCIK5ZFi/view?usp=drive_link",
    action: "Lihat Sampel",
    sampleLink:
      "https://drive.google.com/file/d/1RQnnoVc7aLbajODw8oVP7i_hqXWBwl9S/view?usp=drive_link",
  },
  {
    title: "Drake dan Ksatria Kecil",
    description: "Video dongeng animasi untuk anak.",
    category: "GRATIS",
    image:
      "https://drive.google.com/file/d/1htzUZJtfDjTJOsLO3hfcSNvCmqnb3576/view?usp=drive_link",
    action: "Lihat Sampel",
    sampleLink:
      "https://drive.google.com/file/d/1C89c-bAUVoG0D5-xxnSVi-8Yx9gI7Msg/view?usp=sharing",
  },
  {
    title: "Kelinci Kecil Takut Gelap",
    description: "Aktivitas mewarnai cozy capybara.",
    category: "GRATIS",
    image:
      "https://drive.google.com/file/d/1nMbNg4v2Hi1OjDzyp1UHsgtuxLopO6E8/view?usp=drive_link",
    action: "Lihat Sampel",
    sampleLink:
      "https://drive.google.com/file/d/160CCq-p4Hft6iAgrchJnjrAuKAVWdUUQ/view?usp=drive_link",
  },
  {
    title: "Kisah Nabi Yusuf",
    description: "Buku cerita kisah nabi yusuf.",
    category: "GRATIS",
    image:
      "https://drive.google.com/file/d/1GFBA1kWNMZpWWyuouRCw93KHOIhevx7o/view?usp=drive_link",
    action: "Lihat Sampel",
    sampleLink: "https://gemini.google.com/share/ebfd06fa6a80",
  },
  {
    title: "Game Edukasi Matematika",
    description: "Game Interaktif untuk anak.",
    category: "GRATIS",
    image:
      "https://drive.google.com/file/d/1qeVerTeCYLkP6SbWvR6CP3VeEbH0_-Ta/view?usp=drive_link",
    action: "Lihat Sampel",
    sampleLink:
      "https://sites.google.com/view/game-edukasi-2/petualangan-matematika-ceria",
  },
];

const benefits = [
  {
    icon: "🏡",
    title: "Bisa dari Rumah",
    description:
      "Jalankan aktivitas bisnis secara online tanpa harus meninggalkan rumah.",
  },
  {
    icon: "📦",
    title: "Tanpa Stok Barang",
    description:
      "Produk tersedia dalam bentuk digital sehingga tidak perlu menyimpan barang fisik.",
  },
  {
    icon: "📱",
    title: "Fleksibel",
    description:
      "Promosikan produk melalui smartphone, media sosial, dan platform digital.",
  },
  {
    icon: "🌱",
    title: "Ramah Pemula",
    description:
      "Belajar secara bertahap dengan materi dan produk yang sudah disiapkan.",
  },
];

const digitalProducts = [
  { icon: "📚", title: "Worksheet Anak" },
  { icon: "✏️", title: "Storybook Digital" },
  { icon: "🧩", title: "Game Edukasi Interaktif" },
  { icon: "🃏", title: "Flashcard & Busy Book" },
  { icon: "🎨", title: "Media Pembelajaran" },
  { icon: "🖥️", title: "Cara Promosi" },
];

const steps = [
  {
    number: "01",
    title: "Kenali Produk Digital",
    description: "Pelajari apa itu produk digital dan peluang pemasarannya.",
  },
  {
    number: "02",
    title: "Coba Sampel Gratis",
    description:
      "Kenali kualitas produk melalui contoh yang tersedia secara gratis.",
  },
  {
    number: "03",
    title: "Pelajari Cara Memasarkan",
    description:
      "Pahami cara memperkenalkan produk melalui media sosial dan internet.",
  },
  {
    number: "04",
    title: "Mulai dari Langkah Kecil",
    description:
      "Gunakan materi dan produk yang tersedia untuk mulai belajar memasarkan.",
  },
];

const faqs = [
  {
    question: "Apa itu produk digital?",
    answer:
      "Produk digital adalah produk yang dibuat dan didistribusikan dalam bentuk file atau akses digital. Contohnya ebook, worksheet, game edukasi, template, dan media pembelajaran.",
  },
  {
    question: "Apakah bisnis produk digital bisa dilakukan dari rumah?",
    answer:
      "Bisa. Pemasaran produk digital dapat dilakukan secara online menggunakan laptop atau smartphone dan koneksi internet.",
  },
  {
    question: "Apakah saya harus membuat produk sendiri?",
    answer:
      "Tidak harus. Ada pilihan produk yang sudah disiapkan untuk dipelajari dan dipasarkan sesuai ketentuan lisensi masing-masing produk.",
  },
  {
    question: "Apakah tersedia produk gratis?",
    answer:
      "Ya. Tersedia beberapa sampel gratis yang bisa dicoba agar kamu dapat mengenal bentuk dan kualitas produk digital sebelum memulai.",
  },
  {
    question: "Saya masih pemula dan gaptek, apakah bisa ikut?",
    answer:
      "Bisa belajar secara bertahap. Mulailah dari mengenal produk, mencoba sampel, lalu pelajari cara memasarkan dengan panduan yang tersedia.",
  },
  {
    question: "Apakah penghasilan dari produk digital dijamin?",
    answer:
      "Tidak. Hasil penjualan bergantung pada usaha, strategi pemasaran, konsistensi, kebutuhan pasar, dan faktor lainnya.",
  },
];

function getDriveImageUrl(url: string) {
  if (!url) return "";

  const match = url.match(/\/d\/([^/]+)/);

  // Jika link berasal dari Google Drive, ubah menjadi URL thumbnail.
  // Jika berupa path lokal atau URL gambar biasa, gunakan apa adanya.
  if (!match) return url;

  return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1000`;
}

function normalizeExternalUrl(url?: string | null) {
  const trimmed = (url ?? "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export default function Home() {
  const params = useParams<{ member?: string | string[] }>();
  const rawMember = Array.isArray(params?.member)
    ? params.member[0]
    : params?.member;
  const slug = rawMember
    ? decodeURIComponent(rawMember).trim().toLowerCase()
    : "";

  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [storeUrl, setStoreUrl] = useState("");
  const [storeStatus, setStoreStatus] = useState<
    "idle" | "loading" | "ready" | "missing"
  >("idle");

  useEffect(() => {
    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch (err) {
      console.error("Konfigurasi Supabase belum lengkap:", err);
      setStoreUrl("");
      setStoreStatus("missing");
      return;
    }

    let cancelled = false;
    setStoreStatus("loading");

    async function loadStore() {
      const baseQuery = supabase
        .from("member_stores")
        .select("store_url, members!inner(slug, status)")
        .eq("members.status", "active");

      const { data, error } = slug
        ? await baseQuery.ilike("members.slug", slug).limit(1).maybeSingle()
        : await baseQuery
            .order("created_at", { ascending: true })
            .limit(1)
            .maybeSingle();

      if (cancelled) return;

      if (error) {
        console.error("Gagal mengambil link toko:", error.message);
        setStoreUrl("");
        setStoreStatus("missing");
        return;
      }

      const resolvedUrl = normalizeExternalUrl(data?.store_url);
      setStoreUrl(resolvedUrl);
      setStoreStatus(resolvedUrl ? "ready" : "missing");
    }

    loadStore();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  return (
    <main
      className={`${poppins.className} min-h-screen bg-[#FFF8F3] text-[#263F46]`}
    >
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-[#EEDCE5] bg-[#FFF8F3]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">
          <a
            href="#beranda"
            className="text-xl font-extrabold tracking-tight text-[#263F46]"
          >
            Edusmart<span className="text-[#C43C74]">Creator.</span>
          </a>
          <nav className="hidden items-center gap-7 text-sm font-semibold md:flex">
            <a href="#tentang" className="hover:text-[#C43C74]">
              Tentang
            </a>
            <a href="#manfaat" className="hover:text-[#C43C74]">
              Manfaat
            </a>
            <a href="#gratis" className="hover:text-[#C43C74]">
              Produk Gratis
            </a>
            <a href="#paket" className="hover:text-[#C43C74]">
              Dapatkan Produk
            </a>
          </nav>
          <a
            href="#gratis"
            className="rounded-full bg-[#C43C74] px-5 py-3 text-sm font-bold text-white shadow-[0_4px_0_#962B58] transition hover:-translate-y-0.5"
          >
            Coba Gratis
          </a>
        </div>
      </header>

      {/* HERO - TANPA GAMBAR DI SISI KANAN */}
      <section
        id="beranda"
        className="relative overflow-hidden px-5 py-24 text-center md:py-32"
      >
        <div className="absolute -left-20 top-16 h-48 w-48 rounded-full bg-[#D8A7C7]/30 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-56 w-56 rounded-full bg-[#667BC6]/20 blur-3xl" />
        <div className="relative mx-auto max-w-4xl">
          <span className="inline-flex rounded-full border border-[#D8A7C7] bg-white px-5 py-2 text-xs font-bold tracking-wider text-[#C43C74]">
            KENALI PELUANG BISNIS DIGITAL
          </span>
          <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight md:text-6xl lg:text-7xl">
            Ingin Punya Bisnis
            <br />
            dari Rumah?
            <br />
            <span className="text-[#C43C74]">Kenali Produk Digital!</span>
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-[#52666A] md:text-lg">
            Pelajari peluang bisnis produk digital, kenali berbagai jenis
            produknya, dan temukan cara memulainya. Semua bisa dipelajari secara
            bertahap, bahkan jika kamu seorang pemula.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
            <a
              href="#tentang"
              className="rounded-full bg-[#C43C74] px-8 py-4 font-bold text-white shadow-[0_5px_0_#962B58] transition hover:-translate-y-1"
            >
              Kenali Produk Digital
            </a>
            <a
              href="#gratis"
              className="rounded-full border-2 border-[#DA7297] bg-white px-8 py-4 font-bold text-[#C43C74] transition hover:bg-[#F7E7EF]"
            >
              Coba Produk Gratis
            </a>
          </div>
          <div className="mt-12 flex flex-wrap justify-center gap-5 text-sm font-semibold text-[#52666A]">
            <span>✓ Bisa dari rumah</span>
            <span>✓ Tanpa stok fisik</span>
            <span>✓ Ramah pemula</span>
          </div>
        </div>
      </section>

      {/* PENGERTIAN PRODUK DIGITAL */}
      <section id="tentang" className="bg-white px-5 py-20 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-2 md:items-center">
          <div>
            <span className="text-sm font-bold uppercase tracking-widest text-[#C43C74]">
              Kenali Lebih Dekat
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight md:text-5xl">
              Sebenarnya, Apa Itu Produk Digital?
            </h2>
            <p className="mt-6 leading-8 text-[#52666A]">
              Produk digital adalah produk yang dibuat dan digunakan dalam
              bentuk digital. Tidak seperti produk fisik, produk ini dapat
              diakses melalui perangkat seperti smartphone, laptop, atau
              komputer.
            </p>
            <p className="mt-4 leading-8 text-[#52666A]">
              Bentuknya beragam, mulai dari kebutuhan pendidikan, pekerjaan,
              kreativitas, hingga kebutuhan sehari-hari.
            </p>
            <p className="mt-4 font-semibold text-[#C43C74]">
              Inilah salah satu peluang yang bisa kamu pelajari untuk membangun
              aktivitas bisnis secara online.
            </p>
          </div>
          <div className="rounded-[32px] bg-[#F7E7EF] p-7 md:p-10">
            <h3 className="mb-7 text-xl font-extrabold">
              Contoh Produk Digital
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {digitalProducts.map((product) => (
                <div
                  key={product.title}
                  className="rounded-2xl bg-white p-5 shadow-sm transition hover:-translate-y-1"
                >
                  <div className="text-3xl">{product.icon}</div>
                  <p className="mt-3 text-sm font-bold">{product.title}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* MANFAAT */}
      <section id="manfaat" className="px-5 py-20 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-[#C43C74]">
              Mengapa Produk Digital?
            </span>
            <h2 className="mt-4 text-3xl font-extrabold md:text-5xl">
              Peluang yang Bisa Dimulai dari Rumah
            </h2>
            <p className="mt-5 leading-8 text-[#52666A]">
              Tidak harus memiliki toko atau gudang. Kamu bisa belajar membangun
              bisnis digital secara bertahap.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit, index) => (
              <div
                key={benefit.title}
                className="rounded-3xl border border-[#F0E4E8] bg-white p-7 shadow-sm transition hover:-translate-y-2 hover:shadow-lg"
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl ${index % 2 === 0 ? "bg-[#F7E7EF]" : "bg-[#FDFFD2]"}`}
                >
                  {benefit.icon}
                </div>
                <h3 className="mt-6 text-lg font-extrabold">{benefit.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#647477]">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PELUANG IRT */}
      <section className="bg-[#C43C74] px-5 py-20 text-white md:py-24">
        <div className="mx-auto max-w-5xl text-center">
          <span className="rounded-full bg-white/15 px-5 py-2 text-xs font-bold tracking-widest">
            UNTUK IRT DAN PEMULA
          </span>
          <h2 className="mt-7 text-3xl font-extrabold leading-tight md:text-5xl">
            Ingin Produktif dan Punya Aktivitas Bisnis dari Rumah?
          </h2>
          <p className="mx-auto mt-6 max-w-3xl leading-8 text-white/90">
            Banyak orang ingin memulai bisnis, tetapi bingung harus menjual apa,
            bagaimana membuat produk, dan dari mana memulainya. Produk digital
            bisa menjadi salah satu pilihan untuk dipelajari.
          </p>
          <div className="mt-12 grid gap-4 text-left sm:grid-cols-2">
            {[
              ["01", "Belum punya produk?", "Produk digital sudah disiapkan."],
              [
                "02",
                "Tidak tahu harus mulai dari mana?",
                "Tersedia materi dan panduan belajar.",
              ],
              [
                "03",
                "Belum yakin dengan produknya?",
                "Ada sampel gratis untuk dicoba.",
              ],
              [
                "04",
                "Belum berpengalaman berjualan?",
                "Pelajari dasar pemasaran secara bertahap.",
              ],
            ].map(([number, title, description]) => (
              <div key={number} className="rounded-2xl bg-white/10 p-6">
                <span className="text-sm font-extrabold text-[#FDFFD2]">
                  {number}
                </span>
                <h3 className="mt-2 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  {description}
                </p>
              </div>
            ))}
          </div>
          <a
            href="#gratis"
            className="mt-10 inline-flex rounded-full bg-[#FDFFD2] px-8 py-4 font-extrabold text-[#263F46] shadow-[0_5px_0_#D8A7C7] transition hover:-translate-y-1"
          >
            Lihat Contoh Produk Gratis
          </a>
        </div>
      </section>

      {/* PRODUK GRATIS */}
      <section
        id="gratis"
        className="bg-[#667BC6] px-5 py-20 text-white md:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-12">
            <span className="rounded-full bg-white/20 px-5 py-2 text-xs font-bold tracking-widest">
              GRATIS UNTUK DICOBA
            </span>
            <h2 className="mt-6 text-3xl font-extrabold md:text-5xl">
              Kenali Produknya Sebelum Memulai
            </h2>
            <p className="mt-4 max-w-2xl leading-7 text-white/85">
              Coba beberapa contoh produk digital berikut. Kenali bentuk,
              kegunaan, dan pengalaman menggunakannya secara langsung.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {freeProducts.map((product, index) => (
              <article
                key={`${product.title}-${index}`}
                className="group flex min-w-0 flex-col overflow-hidden rounded-2xl bg-white p-2.5 text-[#263F46] shadow-md transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-3"
              >
                {/* COVER PRODUK */}
                <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-[#F7E7EF]">
                  {product.image ? (
                    <img
                      src={getDriveImageUrl(product.image)}
                      alt={product.title}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F7E7EF] to-[#D8A7C7] px-4 text-center">
                      <span className="text-sm font-bold text-[#96335F]">
                        Cover belum tersedia
                      </span>
                    </div>
                  )}

                  <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-extrabold tracking-wider text-[#96335F]">
                    {product.category}
                  </span>
                </div>

                {/* INFORMASI RINGKAS DI BAWAH COVER */}
                <div className="shrink-0 pt-2">
                  <h3 className="line-clamp-1 text-xs font-extrabold leading-snug sm:text-sm">
                    {product.title}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-[10px] leading-4 text-[#647477] sm:text-xs">
                    {product.description}
                  </p>
                  <a
                    href={product.sampleLink || "#gratis"}
                    target={product.sampleLink ? "_blank" : undefined}
                    rel={product.sampleLink ? "noopener noreferrer" : undefined}
                    onClick={(event) => {
                      if (
                        !product.sampleLink ||
                        product.sampleLink.includes("ID_FILE")
                      ) {
                        event.preventDefault();
                      }
                    }}
                    aria-disabled={
                      !product.sampleLink ||
                      product.sampleLink.includes("ID_FILE")
                    }
                    className={`mt-2 block rounded-full px-2 py-2 text-center text-[10px] font-bold text-white transition sm:text-xs ${
                      !product.sampleLink ||
                      product.sampleLink.includes("ID_FILE")
                        ? "cursor-not-allowed bg-gray-400"
                        : "bg-[#E85D75] hover:bg-[#C43C74]"
                    }`}
                  >
                    {product.sampleLink &&
                    !product.sampleLink.includes("ID_FILE")
                      ? product.action
                      : "Sampel Belum Tersedia"}
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUK SUDAH DISEDIAKAN */}
      <section className="px-5 py-20 md:py-24">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-gradient-to-br from-[#263F46] via-[#49364E] to-[#667BC6] p-8 text-white shadow-xl md:p-14">
          <div className="mx-auto max-w-3xl text-center">
            <span className="rounded-full bg-[#FDFFD2] px-5 py-2 text-xs font-extrabold tracking-wider text-[#263F46]">
              PRODUK SUDAH DISIAPKAN
            </span>
            <h2 className="mt-7 text-3xl font-extrabold leading-tight md:text-5xl">
              Tidak Harus Membuat Semuanya dari Nol
            </h2>
            <p className="mt-6 leading-8 text-white/80">
              Salah satu tantangan memulai bisnis adalah menyiapkan produk. Di
              sini kamu bisa mengenal berbagai pilihan produk digital yang sudah
              disediakan untuk dipelajari, digunakan, dan dipasarkan sesuai
              ketentuan lisensinya.
            </p>
            <div className="mt-10 grid grid-cols-2 gap-4 text-left md:grid-cols-3">
              {digitalProducts.map((product) => (
                <div
                  key={product.title}
                  className="rounded-2xl border border-white/15 bg-white/10 p-5"
                >
                  <span className="text-3xl">{product.icon}</span>
                  <p className="mt-3 text-sm font-bold">{product.title}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 text-sm text-white/70">
              Tersedia beragam pilihan produk dan materi pendukung.
            </p>
          </div>
        </div>
      </section>

      {/* SATU CTA UTAMA - TANPA PILIHAN PAKET DAN HARGA */}
      <section id="paket" className="bg-[#FFF1E7] px-5 py-20 md:py-24">
        <div className="mx-auto max-w-4xl rounded-[32px] border-2 border-[#DA7297] bg-white px-6 py-12 text-center shadow-[0_12px_35px_rgba(38,63,70,0.08)] md:px-14">
          <span className="inline-flex rounded-full bg-[#F7E7EF] px-5 py-2 text-xs font-extrabold tracking-widest text-[#A83365]">
            PRODUK DIGITAL SIAP DIPILIH
          </span>
          <h2 className="mt-6 text-3xl font-extrabold leading-tight md:text-5xl">
            Untuk Mendapatkan Produk yang Kamu Inginkan,
            <span className="text-[#C43C74]"> Cek Sekarang!</span>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl leading-8 text-[#52666A]">
            Temukan berbagai produk digital, materi edukasi, dan tools yang
            sudah disiapkan. Coba contoh gratisnya, lalu pilih produk yang
            sesuai dengan kebutuhanmu.
          </p>
          <a
            href={storeUrl || "#hubungi"}
            target={storeUrl ? "_blank" : undefined}
            rel={storeUrl ? "noopener noreferrer" : undefined}
            aria-disabled={storeStatus === "loading"}
            className="mt-9 inline-flex w-full items-center justify-center rounded-full bg-[#C43C74] px-7 py-4 font-extrabold text-white shadow-[0_5px_0_#962B58] transition hover:-translate-y-1 sm:w-auto sm:min-w-[320px]"
          >
            {storeStatus === "loading"
              ? "Memuat Link Produk..."
              : "Dapatkan Produk Sekarang →"}
          </a>
          <p className="mt-4 text-xs leading-6 text-[#7A898A]">
            {storeStatus === "missing"
              ? "Link toko belum tersedia di database."
              : "Klik tombol untuk melihat pilihan produk digital yang tersedia."}
          </p>
        </div>
      </section>

      {/* CARA MEMULAI */}
      <section id="cara-mulai" className="bg-[#F7E7EF] px-5 py-20 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-[#C43C74]">
              Mulai dari Sederhana
            </span>
            <h2 className="mt-4 text-3xl font-extrabold md:text-5xl">
              Bagaimana Cara Memulainya?
            </h2>
            <p className="mt-5 leading-7 text-[#52666A]">
              Tidak perlu terburu-buru. Kenali dulu peluangnya, kemudian
              pelajari setiap langkahnya.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-3xl bg-white p-7 shadow-sm"
              >
                <span className="text-4xl font-extrabold text-[#DA7297]">
                  {step.number}
                </span>
                <h3 className="mt-6 text-lg font-extrabold">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#647477]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-white px-5 py-20 md:py-24">
        <div className="mx-auto max-w-4xl">
          <div className="mb-12 text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-[#C43C74]">
              Punya Pertanyaan?
            </span>
            <h2 className="mt-4 text-3xl font-extrabold md:text-5xl">
              Hal yang Perlu Kamu Ketahui
            </h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={faq.question}
                className="overflow-hidden rounded-2xl border border-[#F0E4E8] bg-[#FFF8F3]"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-bold"
                  aria-expanded={openFaq === index}
                >
                  <span>{faq.question}</span>
                  <span className="text-xl font-bold text-[#C43C74]">
                    {openFaq === index ? "−" : "+"}
                  </span>
                </button>
                {openFaq === index && (
                  <div className="border-t border-[#F0E4E8] px-6 py-5 text-sm leading-7 text-[#647477]">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA PENUTUP */}
      <section
        id="hubungi"
        className="bg-[#DA7297] px-5 py-20 text-center text-white md:py-24"
      >
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-extrabold leading-tight md:text-5xl">
            Temukan Produk Digital yang Kamu Butuhkan!
          </h2>
          <p className="mx-auto mt-6 max-w-2xl leading-8 text-white/90">
            Jelajahi berbagai produk digital yang telah disiapkan. Coba contoh
            gratisnya, kenali manfaatnya, lalu pilih produk yang sesuai dengan
            kebutuhanmu.
          </p>
          <a
            href={storeUrl || "#paket"}
            target={storeUrl ? "_blank" : undefined}
            rel={storeUrl ? "noopener noreferrer" : undefined}
            aria-disabled={storeStatus === "loading"}
            className="mt-9 inline-flex rounded-full bg-[#FDFFD2] px-9 py-4 font-extrabold text-[#263F46] shadow-[0_5px_0_#A64D75] transition hover:-translate-y-1"
          >
            {storeStatus === "loading"
              ? "Memuat Link Produk..."
              : "Lihat Produk Sekarang →"}
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#263F46] px-5 py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">
          <div>
            <h3 className="text-xl font-extrabold">Edusmart Creator</h3>
            <p className="mt-2 text-sm text-white/65">
              Belajar mengenal peluang di dunia produk digital.
            </p>
          </div>
          <p className="text-xs text-white/60">© 2026. Hak cipta dilindungi.</p>
        </div>
      </footer>
    </main>
  );
}
