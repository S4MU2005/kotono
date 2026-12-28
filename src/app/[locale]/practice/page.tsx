import "@fontsource-variable/noto-sans-sc";
import { getUiLocale } from "@/server/i18n/locale";
import { Studio } from "@/components/practice/studio";

export default async function PracticePage() {
  return <Studio locale={await getUiLocale()} />;
}
