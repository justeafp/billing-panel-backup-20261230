import AdminContentBlock from '@/elements/AdminContentBlock';
import Spinner from '@/elements/Spinner';
import { useUpdates } from '@/api/routes/admin/updates';
import { MegaphoneIcon } from '@heroicons/react/24/outline';

const stripDate = (title: string) => title.replace(/^\d{4}-\d{2}-\d{2}\s*[-–]\s*/, '');

export default () => {
    const { data, error } = useUpdates();

    return (
        <AdminContentBlock title={'Updates'}>
            <div className={'mb-6 flex flex-wrap items-end justify-between gap-3'}>
                <div>
                    <span className={'r-eyebrow'}>Changelog</span>
                    <h1 className={'mt-2 font-header text-2xl font-semibold tracking-tight text-neutral-50'}>
                        Panel updates
                    </h1>
                    <p className={'mt-1 text-sm text-neutral-500'}>
                        Change history for this panel, read from <code className={'text-neutral-400'}>CHANGELOG.md</code>.
                    </p>
                </div>
                <code
                    className={
                        'rounded-lg border border-white/5 bg-black/30 px-3 py-1.5 font-mono text-[11px] text-neutral-400'
                    }
                >
                    php artisan rensth:notify-update
                </code>
            </div>

            {!data && !error ? (
                <Spinner centered />
            ) : error ? (
                <div className={'glass rounded-2xl p-6 text-sm text-red-300'}>
                    The update list could not be loaded.
                </div>
            ) : data && data.length === 0 ? (
                <div className={'glass rounded-2xl p-6 text-sm text-neutral-400'}>No updates recorded yet.</div>
            ) : (
                <div className={'relative flex flex-col gap-4'}>
                    {data!.map((entry, index) => (
                        <article
                            key={`${entry.title}-${index}`}
                            className={'glass relative rounded-2xl p-5 transition-shadow duration-300'}
                        >
                            <header className={'flex flex-wrap items-center gap-3'}>
                                <span
                                    className={
                                        'inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-theme-primary/20 bg-theme-primary/10 text-theme-primary'
                                    }
                                >
                                    <MegaphoneIcon className={'h-4 w-4'} />
                                </span>
                                <div className={'min-w-0 flex-1'}>
                                    <div className={'flex flex-wrap items-center gap-2'}>
                                        <h2 className={'font-header text-base font-semibold tracking-tight text-neutral-100'}>
                                            {stripDate(entry.title)}
                                        </h2>
                                        {index === 0 && (
                                            <span
                                                className={
                                                    'rounded-full border border-theme-primary/25 bg-theme-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-theme-primary'
                                                }
                                            >
                                                Latest
                                            </span>
                                        )}
                                    </div>
                                    {entry.date && (
                                        <p className={'mt-0.5 font-mono text-[11px] text-neutral-500'}>
                                            {entry.date}
                                        </p>
                                    )}
                                </div>
                            </header>

                            {entry.items.length > 0 && (
                                <ul className={'mt-4 flex flex-col gap-2 text-sm leading-relaxed text-neutral-400'}>
                                    {entry.items.map((item, itemIndex) => (
                                        <li key={itemIndex} className={'relative pl-5'}>
                                            <span
                                                className={
                                                    'absolute left-0 top-[0.6em] h-1 w-1 rounded-full bg-theme-primary/80'
                                                }
                                            />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </AdminContentBlock>
    );
};
