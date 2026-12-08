
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { NextFederationPlugin } = require('@module-federation/nextjs-mf');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  webpack(config) {
    config.plugins.push(
      new NextFederationPlugin({
        name: 'pedido',
        filename: 'static/chunks/remoteEntry.js',

        exposes: {
          './Pedido': './src/components/Pedido.jsx',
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
