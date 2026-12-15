import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

type RowFilter = { eq?: [column: string, value: boolean | string]; like?: [column: string, pattern: string]; notLike?: [column: string, pattern: string]; gte?: [column: string, value: string] };

/** Lê uma tabela inteira em páginas: o Supabase devolve no máximo 1000 linhas por consulta. */
export async function readAll(db: SupabaseClient, table: string, columns: string, orderBy: string[], filter: RowFilter = {}): Promise<Record<string, unknown>[]> {
  const PAGE = 1000;
  const rows: Record<string, unknown>[] = [];
  for (let from = 0; ; from += PAGE) {
    let query = db.from(table).select(columns);
    if (filter.eq) query = query.eq(...filter.eq);
    if (filter.like) query = query.like(...filter.like);
    if (filter.gte) query = query.gte(...filter.gte);
    if (filter.notLike) query = query.not(filter.notLike[0], "like", filter.notLike[1]);
    // A ordem precisa ser única, ou linhas empatadas podem repetir ou sumir entre as páginas.
    for (const column of orderBy) query = query.order(column, { ascending: true });
    const { data, error } = await query.range(from, from + PAGE - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    const page = (data ?? []) as unknown as Record<string, unknown>[];
    rows.push(...page);
    if (page.length < PAGE) return rows;
  }
}
