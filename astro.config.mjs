// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
    fonts: [{
        provider: fontProviders.fontsource(),
        name: "Space Grotesk",
        cssVariable: "--font-space-grotesk",
        weights: ["500 700"],
        styles: ["normal"],
    }, {
        provider: fontProviders.fontsource(),
        name: "Inter",
        cssVariable: "--font-inter",
        weights: ["400 600"],
        styles: ["normal"],
    }, {
        provider: fontProviders.fontsource(),
        name: "JetBrains Mono",
        cssVariable: "--font-jetbrains-mono",
        weights: ["500 700"],
        styles: ["normal"],
        fallbacks: ["monospace"],
    }],
    site: "https://jhoscar22.github.io",
    i18n: {
        locales: ["en", "es"],
        defaultLocale: "en",
        routing: {
            prefixDefaultLocale: false
        },
    }
});
