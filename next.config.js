/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: false,
  images: {
    domains: ["localhost", "http://3.6.133.53/inxitsUAT","http://portal.inxits.com"],
    unoptimized: true
  },
  // basePath: '/inxitsUAT',
  // basePath: '/inxitsDirect',
  basePath: "",
  trailingSlash: true,
  output: 'standalone'
};