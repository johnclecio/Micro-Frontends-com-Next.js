
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { NextFederationPlugin } = require('@module-federation/nextjs-mf');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  webpack(config) {
    config.plugins.push(
      new NextFederationPlugin({
        name: 'container',
        filename: 'static/chunks/remoteEntry.js',

        remotes: {
          cardapio:
            'cardapio@http://localhost:3001/_next/static/chunks/remoteEntry.js',
          pedido:
            'pedido@http://localhost:3002/_next/static/chunks/remoteEntry.js',
        },

        shared: {
          'react/': {
              singleton: true,
              requiredVersion: false,
            },

            'react/jsx-runtime': {
              singleton: true,
              requiredVersion: false,
            },

            'react/jsx-dev-runtime': {
              singleton: true,
              requiredVersion: false,
            },

            'react-dom/': {
              singleton: true,
              requiredVersion: false,
            },
        },
      })
    );

    return config;
  },
};

export default nextConfig;
