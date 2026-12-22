/** Mesmo formato do português, com qualquer texto: faz o compilador acusar chave faltando no inglês. */
export type SameShape<T> = { [K in keyof T]: T[K] extends string ? string : SameShape<T[K]> };
