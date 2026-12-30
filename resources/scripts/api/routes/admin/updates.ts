import useSWR from 'swr';
import http from '@/api/http';

export interface UpdateEntry {
    title: string;
    date: string | null;
    items: string[];
}

/**
 * Reads the panel changelog (CHANGELOG.md) through the application API.
 */
export const useUpdates = () =>
    useSWR<UpdateEntry[]>(['admin', 'updates'], async () => {
        const { data } = await http.get('/api/application/updates');

        return (data.entries ?? []) as UpdateEntry[];
    });
