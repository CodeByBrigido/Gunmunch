/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';

/**
 * `vite build --mode single` produces ONE self-contained HTML file
 * (JS and CSS inlined) in dist-single/. It opens straight from a phone's
 * file viewer or as a Claude artifact, with no server. This is how we test
 * on phones while the repository is private.
 */
function inlineIntoHtml(): Plugin {
  return {
    name: 'gunmunch-inline-single-file',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const html = Object.values(bundle).find(
        (f) => f.type === 'asset' && f.fileName.endsWith('.html'),
      );
      if (!html || html.type !== 'asset') return;
      let source = String(html.source);
      for (const [name, file] of Object.entries(bundle)) {
        const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (file.type === 'chunk' && file.isEntry) {
          const tag = new RegExp(`<script[^>]*src="[^"]*${escaped}"[^>]*></script>`);
          // Keep the script at the end of <body> so the DOM exists when it runs.
          source = source.replace(tag, '');
          const code = file.code.replace(/<\/script/gi, '<\\/script');
          source = source.replace('</body>', `<script type="module">${code}</script>\n</body>`);
          delete bundle[name];
        } else if (file.type === 'asset' && name.endsWith('.css')) {
          const tag = new RegExp(`<link[^>]*href="[^"]*${escaped}"[^>]*>`);
          source = source.replace(tag, `<style>${String(file.source)}</style>`);
          delete bundle[name];
        }
      }
      html.source = source;
    },
  };
}

export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return {
    // Relative base works on any static host, from a sub-path, and inside a native wrapper.
    base: './',
    plugins: single ? [inlineIntoHtml()] : [],
    build: {
      outDir: single ? 'dist-single' : 'dist',
      emptyOutDir: true,
      target: 'es2022',
      assetsInlineLimit: single ? Number.MAX_SAFE_INTEGER : 4096,
      cssCodeSplit: !single,
      modulePreload: single ? false : { polyfill: true },
      // Capacitor plugins load their (unused on the web) fallbacks lazily: keep the single file truly single.
      rollupOptions: single ? { output: { codeSplitting: false } } : {},
    },
    test: {
      include: ['tests/**/*.test.ts'],
      environment: 'node',
    },
  };
});
