import { notFound } from "next/navigation";

/** Sem conteúdo para validar como navegação instantânea: a página só responde 404. */
export const instant = false;

/** Endereços sem página dentro de um idioma: leva ao not-found traduzido, com o layout do site. */
export default function UnknownPage() {
  notFound();
}
