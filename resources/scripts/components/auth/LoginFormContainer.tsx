import { forwardRef, useEffect, useState } from 'react';
import * as React from 'react';
import { Form } from 'formik';
import styled from 'styled-components';
import FlashMessageRender from '@/elements/FlashMessageRender';
import tw from 'twin.macro';
import { useStoreState } from '@/state/hooks';
import { useTranslation } from 'react-i18next';

type Props = React.DetailedHTMLProps<React.FormHTMLAttributes<HTMLFormElement>, HTMLFormElement> & {
    title?: string;
};

const Shell = styled.div<{ isVisible: boolean }>`
    opacity: ${({ isVisible }) => (isVisible ? 1 : 0)};
    transition: opacity 0.5s ease-in;

    ${tw`min-h-screen w-full flex`};
`;

const BrandPanel = styled.aside`
    ${tw`hidden xl:flex flex-col justify-between relative overflow-hidden w-[44%] flex-shrink-0`};
    padding: 4rem 3.5rem;
    border-right: 1px solid rgb(255 255 255 / 0.06);
    background:
        radial-gradient(40rem 28rem at 0% 0%, rgb(var(--theme-primary-rgb) / 0.16), transparent 62%),
        linear-gradient(180deg, rgb(255 255 255 / 0.02), transparent 45%);

    &::after {
        content: '';
        position: absolute;
        inset: 0;
        pointer-events: none;
        background-image:
            linear-gradient(rgb(255 255 255 / 0.045) 1px, transparent 1px),
            linear-gradient(90deg, rgb(255 255 255 / 0.045) 1px, transparent 1px);
        background-size: 44px 44px;
        -webkit-mask-image: radial-gradient(70% 60% at 40% 40%, black, transparent 100%);
        mask-image: radial-gradient(70% 60% at 40% 40%, black, transparent 100%);
    }
`;

const Feature = styled.li`
    ${tw`flex items-start gap-3 text-sm`};

    & > span:first-of-type {
        ${tw`mt-1.5 flex-shrink-0`};
        width: 6px;
        height: 6px;
        border-radius: 999px;
        background: var(--theme-primary);
        box-shadow: 0 0 10px rgb(var(--theme-primary-rgb) / 0.8);
    }
`;

const features = [
    ['Instant deploy', 'Panel and node stay online, no waiting in a queue.'],
    ['Game & bot hosting', 'Minecraft, Rust, TeamSpeak, all the way to JavaScript bots.'],
    ['DDoS protection', 'Traffic is scrubbed before it ever reaches your server.'],
];

const LoginFormContainer = forwardRef<HTMLFormElement, Props>(({ title, ...props }, ref) => {
    const { t } = useTranslation();
    const [visible, setVisible] = useState(false);
    const name = useStoreState(state => state.settings.data?.name ?? 'Rensth');

    useEffect(() => {
        const timeout = setTimeout(() => setVisible(true), 50);
        return () => clearTimeout(timeout);
    }, []);

    return (
        <Shell isVisible={visible}>
            <BrandPanel>
                <div className={'relative z-10'}>
                    <div className={'flex items-center'}>
                        <span className={'font-header text-2xl font-semibold tracking-tight text-neutral-50'}>
                            {name}
                        </span>
                        <span className={'r-wordmark-dot'} />
                    </div>
                    <p className={'mt-1 text-[11px] uppercase tracking-[0.22em] text-neutral-500'}>
                        {t('Hosting Panel')}
                    </p>
                </div>

                <div className={'relative z-10 max-w-md'}>
                    <span className={'r-eyebrow'}>{t('Built for builders')}</span>
                    <h1 className={'mt-3 font-header text-[2.35rem] leading-[1.12] font-semibold tracking-tight text-neutral-50'}>
                        {t('Run your servers and bots from one panel.')}
                    </h1>
                    <ul className={'mt-8 flex flex-col gap-4 text-neutral-400'}>
                        {features.map(([heading, body]) => (
                            <Feature key={heading}>
                                <span />
                                <span>
                                    <span className={'block text-neutral-200 font-medium'}>{t(heading)}</span>
                                    <span className={'block mt-0.5 text-[13px] leading-relaxed'}>{t(body)}</span>
                                </span>
                            </Feature>
                        ))}
                    </ul>
                </div>

                <div className={'relative z-10 text-xs text-neutral-600'}>
                    &copy; {new Date().getFullYear()} {name}. {t('All rights reserved.')}
                </div>
            </BrandPanel>

            <main className={'flex-1 flex items-center justify-center px-6 py-12 sm:px-10'}>
                <div className={'w-full max-w-[26rem]'}>
                    <div className={'xl:hidden flex items-center justify-center mb-8'}>
                        <span className={'font-header text-xl font-semibold tracking-tight text-neutral-50'}>
                            {name}
                        </span>
                        <span className={'r-wordmark-dot'} />
                    </div>
                    {title && (
                        <h2 className={'font-header text-xl font-semibold tracking-tight text-neutral-100 mb-1'}>
                            {title}
                        </h2>
                    )}
                    <p className={'text-sm text-neutral-500 mb-6'}>{t('Sign in to continue to your panel.')}</p>

                    <FlashMessageRender css={tw`mb-4`} />
                    <Form {...props} ref={ref}>
                        <div className={'w-full'}>{props.children}</div>
                    </Form>

                    <p css={tw`text-center text-neutral-500 text-xs mt-8`}>
                        {t('Need a hand?')}&nbsp;
                        <a
                            rel={'noopener nofollow noreferrer'}
                            href={'https://rensth.ai.id'}
                            target={'_blank'}
                            className={'no-underline text-neutral-400 hover:text-theme-primary duration-300'}
                        >
                            {t('Contact Rensth')}
                        </a>
                    </p>
                </div>
            </main>
        </Shell>
    );
});

LoginFormContainer.displayName = 'LoginFormContainer';

export default LoginFormContainer;
