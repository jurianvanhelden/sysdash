/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",

  env: {
    GIT_SHA:
      process.env.GIT_SHA ??
      process.env.VERCEL_GIT_COMMIT_SHA ??
      "local",
  },
};

export default nextConfig;