import { Sparkles } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Terms of Use — Aibys",
};

export default function TermsPage() {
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
        <h1 className="text-2xl font-bold mb-2">Terms of Use</h1>
        <p className="text-xs text-[var(--muted)] mb-6">Terakhir diupdate: 24 April 2026</p>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">1. Penerimaan Ketentuan</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            Dengan mengakses atau menggunakan Aibys, kamu menyetujui syarat dan ketentuan ini.
            Jika tidak setuju, mohon jangan gunakan layanan ini.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">2. Penggunaan Layanan</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            Aibys adalah platform AI chat. Kamu bertanggung jawab atas konten yang kamu kirim.
            Dilarang menggunakan layanan untuk aktivitas ilegal, kebencian, atau melanggar hak orang lain.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">3. Konten Pengguna</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            Kamu memiliki konten yang kamu kirim. Dengan mengupload file, kamu memberikan izin
            kepada Aibys untuk memproses file tersebut semata-mata untuk keperluan layanan.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">4. Akurasi AI</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            Respons AI dapat mengandung kesalahan atau tidak akurat. Selalu verifikasi informasi
            penting dari sumber terpercaya sebelum mengambil keputusan.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">5. Akun & Keamanan</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            Kamu bertanggung jawab menjaga kerahasiaan password. Notifikasikan kami segera jika
            ada akses tidak sah ke akun kamu.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">6. Perubahan Layanan</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            Aibys berhak mengubah, menangguhkan, atau menghentikan fitur tanpa pemberitahuan
            sebelumnya. Kami akan berusaha menginformasikan perubahan besar via email.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">7. Batasan Tanggung Jawab</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            Aibys disediakan &quot;apa adanya&quot; tanpa garansi. Kami tidak bertanggung jawab atas
            kerugian yang timbul dari penggunaan layanan.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-base font-semibold mb-2">8. Kontak</h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            Pertanyaan tentang Terms of Use ini bisa dikirim ke support@aibys.ai
          </p>
        </section>
      </main>
    </div>
  );
}