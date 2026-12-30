import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import PageContentBlock from '@/elements/PageContentBlock';

export interface LegalSection {
    id: string;
    title: string;
    body: ReactNode;
}

interface Props {
    title: string;
    subtitle: string;
    intro: ReactNode;
    sections: LegalSection[];
    sibling?: { to: string; label: string };
}

const LAST_UPDATED = 'December 30, 2026';

const P = ({ children }: { children: ReactNode }) => (
    <p className={'text-sm leading-relaxed text-neutral-400 [&+&]:mt-3'}>{children}</p>
);

const List = ({ items }: { items: ReactNode[] }) => (
    <ul className={'mt-3 flex flex-col gap-2 text-sm leading-relaxed text-neutral-400'}>
        {items.map((item, index) => (
            <li key={index} className={'relative pl-5'}>
                <span
                    className={
                        'absolute left-0 top-[0.55em] h-1 w-1 rounded-full bg-theme-primary/80'
                    }
                />
                {item}
            </li>
        ))}
    </ul>
);

const Strong = ({ children }: { children: ReactNode }) => (
    <strong className={'font-medium text-neutral-200'}>{children}</strong>
);

export { P, List, Strong };

export default ({ title, subtitle, intro, sections, sibling }: Props) => (
    <PageContentBlock title={title} header description={subtitle}>
        <div className={'mx-auto mt-8 max-w-3xl'}>
            <div className={'glass rounded-2xl p-6 sm:p-10'}>
                <div className={'flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-6'}>
                    <span className={'r-eyebrow'}>Legal document</span>
                    <span className={'text-xs text-neutral-500'}>Last updated {LAST_UPDATED}</span>
                </div>

                <div className={'pt-6'}>{intro}</div>

                <nav className={'mt-8 grid gap-1 rounded-xl border border-white/5 bg-white/[0.02] p-4 sm:grid-cols-2'}>
                    {sections.map((section, index) => (
                        <a
                            key={section.id}
                            href={`#${section.id}`}
                            className={
                                'flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-neutral-400 transition-colors duration-150 hover:bg-white/5 hover:text-neutral-100'
                            }
                        >
                            <span className={'font-mono text-[10px] text-neutral-600'}>
                                {String(index + 1).padStart(2, '0')}
                            </span>
                            {section.title}
                        </a>
                    ))}
                </nav>

                <div className={'mt-10 flex flex-col gap-10'}>
                    {sections.map((section, index) => (
                        <section key={section.id} id={section.id} className={'scroll-mt-24'}>
                            <h2
                                className={
                                    'mb-3 flex items-baseline gap-3 font-header text-base font-semibold tracking-tight text-neutral-100'
                                }
                            >
                                <span className={'font-mono text-xs font-normal text-neutral-600'}>
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                                {section.title}
                            </h2>
                            <div>{section.body}</div>
                        </section>
                    ))}
                </div>

                <div
                    className={
                        'mt-10 border-t border-white/5 pt-6 text-xs text-neutral-500 flex flex-wrap items-center gap-x-4 gap-y-2'
                    }
                >
                    <span>Related:</span>
                    {sibling && (
                        <Link to={sibling.to} className={'text-neutral-400 hover:text-theme-primary duration-200'}>
                            {sibling.label}
                        </Link>
                    )}
                    <a
                        href={'https://rensth.ai.id'}
                        target={'_blank'}
                        rel={'noreferrer'}
                        className={'text-neutral-400 hover:text-theme-primary duration-200'}
                    >
                        rensth.ai.id
                    </a>
                </div>
            </div>
        </div>
    </PageContentBlock>
);
