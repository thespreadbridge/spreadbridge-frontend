import path from 'node:path';
import { fileURLToPath } from 'node:url';
const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const betaHost = { type: 'host', value: 'beta\\.thespreadbridge\\.com' };
export default {
  outputFileTracingRoot: projectRoot,
  outputFileTracingIncludes: { '/manuals/*': ['./src/content/manual-assets/**/*'] },
  turbopack: { root: projectRoot },
  trailingSlash: true, poweredByHeader: false,
  images: { unoptimized: true },
  redirects() {
    // Continue navigation on the main site, where the Google callback and session cookies live.
    return [{
      source: '/:section(api-consent|blog|download|guide|login|manuals|notices|payments|pricing|privacy|race|risk|terms)/:rest*',
      has: [betaHost],
      destination: 'https://thespreadbridge.com/:section/:rest*',
      permanent: false,
    }];
  },
  rewrites() {
    return { beforeFiles: [{ source: '/', has: [betaHost], destination: '/beta/' }] };
  },
  logging: { incomingRequests: { ignore: [/\/api\/session\/google\//, /\/payments\/billing\/callback\//, /^\/\?.*(?:code|state)=/] } },
};
