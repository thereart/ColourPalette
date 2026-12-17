// The site's declared palette: the brand colours its theme sets as CSS variables on :root
// (--color-primary, --color-secondary, --brand-accent, --color-location-primary, --wp--preset--color--primary, ...),
// in the order the theme declares them. This is what a brand board shows, which usage on one page can't.

import { literalHex } from './colour.mjs';

// Brand words in a variable name...
const BRAND = /primary|secondary|tertiary|quaternary|quinary|senary|accent|brand|highlight|theme-colou?r/i;
// ...unless the name says it's a role colour (text, backgrounds, borders) or a computed variant.
const NOT_BRAND = /text|font|(^|-)bg(-|$)|background|surface|border|shadow|overlay|divider|hover|active|focus|disabled|subtle|emphasis|-rgb$/i;
// Plain neutrals are never brand colours, whatever their names.
const NEUTRAL_NAME = /^--(black|white|gr[ae]y)(-|$)/i;
// Third-party libraries set their own defaults on :root (e.g. Swiper's --swiper-theme-color); they're not the theme's.
const LIBRARY = /^--(swiper|fa|tw|plyr|toastify|glide|slick|splide|tns|fancybox|pswp|lg|mfp|mdc|select2|flatpickr|wp-admin|wc|woocommerce|cky|cmplz|moove|ez-toc|elementor-preview)-/i;
// Lighter/darker versions of a brand colour (--color-primary-light, --color-tertiary-dark, --brand-500): shades, not base colours.
const SHADE = /-(lightest|lighter|light|darkest|darker|dark|tint|shade|pale|deep|\d{2,3})$/i;

// declared: [{ name, value }] in declaration order. colours: the usage list, for how much of the page each covers.
export function declaredPalette(declared = [], colours = []) {
	const used = new Map(colours.map((c) => [c.hex, c]));
	const out = [];
	for (const { name, value } of declared) {
		if (!BRAND.test(name) || NOT_BRAND.test(name) || NEUTRAL_NAME.test(name) || LIBRARY.test(name)) continue;
		const hex = literalHex(value); // pointers like var(--color-primary) are aliases, not new colours
		if (!hex) continue;
		const same = out.find((o) => o.hex === hex);
		if (same) { same.names.push(name); continue; }
		const c = used.get(hex);
		const shadeOf = SHADE.test(name) ? name.replace(SHADE, '') : null;
		out.push({ hex, name, names: [name], shadeOf, coverage: c?.coverage ?? null, count: c?.count ?? 0, onPage: !!c, label: c?.label, asBackground: c?.asBackground, reasons: c?.reasons });
	}
	// Base colours first (in the theme's order), then the shades, each still in order.
	return [...out.filter((c) => !c.shadeOf), ...out.filter((c) => c.shadeOf)];
}
