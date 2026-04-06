const isDev = process.env.NODE_ENV === "development";

const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || (isDev ? ".next-dev" : ".next"),
  experimental: {
    typedRoutes: true
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = false;
    }

    return config;
  }
};

export default nextConfig;
