const en = {
    "nav.work": "Work",
    "nav.experience": "Experience",
    "nav.about": "About",
    "nav.contact": "Contact",
    "meta.title": "Oscar Valdés · Frontend developer",
    "meta.description": "Portfolio of Oscar Valdés, a frontend developer who builds interactive things.",
    "lang.label": "Language",
    "play.title": "You can play!",
    "hero.role": "Frontend developer · Zapopan,\u00A0Mexico", // No break space
    "hero.title": "I design and build interactive",
    "hero.titleEnd": "things.",
    "hero.intro": "I am a computer scientist passionate about creating seamless experiences, accessibility and beautiful, memorable and functional interfaces.",
    "hero.play": "Play Minesweeper",
    "hero.cv": "Download CV",
    "hero.photoAlt": "Man in formal-casual attire.",
};

const es: Record<keyof typeof en, string> = {
    "nav.work": "Proyectos",
    "nav.experience": "Experiencia",
    "nav.about": "Sobre mí",
    "nav.contact": "Contacto",
    "meta.title": "Oscar Valdés · Desarrollador frontend",
    "meta.description": "Portafolio de Oscar Valdés, un desarrollador frontend que construye cosas interactivas.",
    "lang.label": "Idioma",
    "play.title": "¡Puedes jugar!",
    "hero.role": "Desarrollador frontend · Zapopan,\u00A0México", // No break space
    "hero.title": "Diseño y construyo cosas",
    "hero.titleEnd": "interactivas.",
    "hero.intro": "Soy ingeniero en tecnologías computacionales, apasionado por crear experiencias fluidas, la accesibilidad y las interfaces bellas, memorables  y funcionales.",
    "hero.play": "Juega al Buscaminas",
    "hero.cv": "Descargar CV",
    "hero.photoAlt": "Hombre con vestimenta formal-casual.",
};

const ui = { en, es };

export type Lang = keyof typeof ui; // "en" | "es"

export function useTranslations(lang: Lang) {
    return (key: keyof typeof en) => ui[lang][key];
}

export function pathWithoutLocale(pathname: string): string {
    if (pathname === "/es" || pathname === "/es/") return "/";
    if (pathname.startsWith("/es/")) return pathname.slice(3); // "/es/x/" → "/x/"
    return pathname;
}
