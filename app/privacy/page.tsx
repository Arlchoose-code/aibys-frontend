import { Sparkles } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Privacy Policy — Aibys",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="border-b border-[var(--border)]">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-2">
          <Link href="/chat" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[var(--foreground)] flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-[var(--background)]" />
            </div>
            <span className="font-semibold text-sm text-[var(--foreground)]">Aibys</span>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 prose prose-sm">
        <h1 className="text-2xl font-bold mb-2">Privacy Policy</h1>
        <p className="text-xs text-[var(--muted)] mb-6">Terakhir diupdate: 24 April 2026</p>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">1. Data yang Kami Kumpulkan</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed mb-2">
            Kami mengumpulkan informasi berikut:
          </p>
          <ul className="list-disc pl-5 text-sm text-[var(--foreground)] leading-relaxed">
            <li>Nama dan email saat kamu membuat akun</li>
            <li>Konten chat dan file yang kamu upload</li>
            <li>Metadata teknis (IP address, browser, timestamp)</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">2. Penggunaan Data</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed mb-2">
            Data kamu digunakan untuk:
          </p>
          <ul className="list-disc pl-5 text-sm text-[var(--foreground)] leading-relaxed">
            <li>Menyediakan dan meningkatkan layanan</li>
            <li>Memproses permintaan AI kamu</li>
            <li>Autentikasi dan keamanan akun</li>
            <li>Komunikasi terkait layanan (notifikasi penting)</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">3. Penyimpanan Data</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            Data disimpan di server kami dengan enkripsi. File yang kamu upload disimpan hingga kamu
            menghapusnya atau menghapus akun. Kami tidak menjual data kamu ke pihak ketiga.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">4. Pemrosesan AI</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            Konten chat kamu diproses oleh model AI untuk menghasilkan respons. Kami tidak
            menggunakan percakapan kamu untuk melatih model AI tanpa izin eksplisit.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">5. Cookies</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            Kami menggunakan cookies untuk autentikasi (token session) dan menyimpan preferensi
            (tema, time zone). Tidak ada cookies tracking pihak ketiga.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">6. Hak Kamu</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed mb-2">
            Kamu berhak:
          </p>
          <ul className="list-disc pl-5 text-sm text-[var(--foreground)] leading-relaxed">
            <li>Mengakses data pribadi kamu</li>
            <li>Memperbaiki data yang tidak akurat</li>
            <li>Menghapus akun dan semua data terkait</li>
            <li>Export chat history kamu</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">7. Keamanan</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            Kami menerapkan standar industri untuk melindungi data kamu, termasuk enkripsi password
            (bcrypt), HTTPS, dan rate limiting. Namun, tidak ada sistem yang 100% aman.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">8. Anak di Bawah Umur</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            Aibys tidak ditujukan untuk anak di bawah 13 tahun. Kami tidak secara sengaja
            mengumpulkan data dari anak di bawah umur.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">9. Perubahan Kebijakan</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            Kebijakan ini dapat berubah. Perubahan besar akan diinformasikan via email atau notifikasi
            dalam aplikasi.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">10. Kontak</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            Pertanyaan tentang privasi bisa dikirim ke privacy@aibys.ai
          </p>
        </section>
      </main>
    </div>
  );
}