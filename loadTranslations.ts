export default async function loadTranslations(locale: string) {
  return locale === "ps-AF" ? (await import("./public/_gt/ps-AF.json")).default : {};
}
