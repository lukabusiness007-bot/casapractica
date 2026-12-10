// Change this switch to restore the archived home-services storefront.
// Catalog records, prices, requests, administration and source pages are retained.
export const carpetOnly: boolean = true;
export const carpetServiceSlug = "pranje-tepiha";
export const carpetServiceId = "11111111-1111-4111-8111-111111111111";
export const carpetPublicPaths = ["/", "/usluge", "/usluge/pranje-tepiha", "/kontakt", "/o-nama", "/privatnost", "/uslovi"] as const;
export const carpetIndexPaths = carpetPublicPaths.filter(path => path !== "/privatnost" && path !== "/uslovi");

export function isVisibleService(service: { slug: string; active: boolean }) {
  return service.active && (!carpetOnly || service.slug === carpetServiceSlug);
}

export function isHiddenPublicPath(path: string) {
  if (!carpetOnly) return false;
  return /^\/(ddd|paketi|klub|kolekcije|saveti|konsultacije)(\/|$)/.test(path) ||
    (path.startsWith("/usluge/") && path !== `/usluge/${carpetServiceSlug}`);
}

// Public intake follows the storefront; historical records remain readable.
export function isPublicRequestAllowed(input: { service_id: string; package?: unknown; commerce?: { collection_id?: string; subscription_id?: string; washing_extras?: unknown[]; additional_service_ids?: string[]; upgrade_ids?: string[]; intent?: string; tier?: string; plan_change?: unknown; cadence?: string; service_scope?: string } }) {
  const commerce = input.commerce;
  return !carpetOnly || (input.service_id === carpetServiceId && !input.package && !commerce?.collection_id && !commerce?.subscription_id && !commerce?.washing_extras?.length && !commerce?.additional_service_ids?.length && !commerce?.upgrade_ids?.length && (!commerce?.intent || commerce.intent === "service") && !commerce?.tier && !commerce?.plan_change && !commerce?.cadence && !commerce?.service_scope);
}
