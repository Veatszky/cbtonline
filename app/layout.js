// Layout minimal agar Next.js (App Router) valid. Tampilan aplikasi sebenarnya
// ada di public/index.html dan dilayani lewat rewrite di next.config.js.
export const metadata = { title: 'CBT Online' };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
