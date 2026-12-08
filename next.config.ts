import { withGTConfig } from "gt-next/config";
import type { NextConfig } from "next";
import { localeCookieName } from "./src/lib/locale";

const nextConfig: NextConfig = {
  /* config options here */
};

export default withGTConfig(nextConfig, { headersAndCookies: { localeCookieName } });
