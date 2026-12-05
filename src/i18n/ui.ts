const en = {
    "nav.work": "Work",
    "nav.experience": "Experience",
    "nav.about": "About",
    "nav.contact": "Contact",
    "meta.title": "Oscar Valdés · Frontend developer",
    "meta.description": "Portfolio of Oscar Valdés, a frontend developer who builds interactive things.",
};

const es: Record<keyof typeof en, string> = {
    "nav.work": "Proyectos",
    "nav.experience": "Experiencia",
    "nav.about": "Sobre mí",
    "nav.contact": "Contacto",
    "meta.title": "Oscar Valdés · Desarrollador frontend",
    "meta.description": "Portafolio de Oscar Valdés, un desarrollador frontend que construye cosas interactivas.",
};

const ui = { en, es };

export type Lang = keyof typeof ui; // "en" | "es"

export function useTranslations(lang: Lang) {
    return (key: keyof typeof en) => ui[lang][key];
}
