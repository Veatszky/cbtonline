/** @type {import('next').NextConfig} */
// CBT Online adalah SPA statis (index.html + css + js) yang bicara ke Google Apps Script.
// Next.js hanya dipakai sebagai "pembungkus" hosting: semua file asli ada di /public
// dan disajikan apa adanya, tanpa mengubah arsitektur/data.
const nextConfig = {
  reactStrictMode: false,
  poweredByHeader: false,
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/', destination: '/index.html' },
      ],
    };
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }],
      },
      {
        // config.js & app.js sering diperbarui: jangan di-cache lama oleh browser
        source: '/js/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' }],
      },
      {
        source: '/css/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' }],
      },
      {
        source: '/index.html',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' }],
      },
    ];
  },
};
module.exports = nextConfig;
