import { Filter } from 'pck-general-components';

export type TotalCountHeaderLike = {
    has: (name: string) => boolean;
    get: (name: string) => string | null;
};

/** Feeds `gc-mat-table.bind()` with in-memory rows + server-style `TotalCount` header. */
export function wrapClientPagedBody<T>(allRows: T[] | null | undefined, filter: Filter): { body: T[]; headers: TotalCountHeaderLike } {
    const rows = Array.isArray(allRows) ? allRows : [];
    const total = rows.length;
    const page = filter.page || 1;
    const perPage = filter.perPage || 10;
    const start = (page - 1) * perPage;
    const body = rows.slice(start, start + perPage);
    return {
        body,
        headers: {
            has: (name: string) => name === 'TotalCount',
            get: (name: string) => (name === 'TotalCount' ? String(total) : null),
        },
    };
}
