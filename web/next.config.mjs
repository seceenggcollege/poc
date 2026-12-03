/** @type {import('next').NextConfig} */
const nextConfig = {
  // Fully static site: `next build` writes plain HTML/CSS to ./out.
  // Content is pulled from Sanity at build time; publishing in Sanity
  // triggers a Vercel deploy hook, which rebuilds the site.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
