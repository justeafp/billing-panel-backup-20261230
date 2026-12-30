import type { ReactNode } from 'react';
import { useEffect } from 'react';
import tw from 'twin.macro';
import ContentContainer from '@/elements/ContentContainer';
import FlashMessageRender from '@/elements/FlashMessageRender';
import { useTranslation } from 'react-i18next';

export interface PageContentBlockProps {
    children?: ReactNode;

    title?: string;
    header?: boolean;
    description?: string;
    className?: string;
    showFlashKey?: string;
}

function PageContentBlock({ title, header, description, showFlashKey, className, children }: PageContentBlockProps) {
    const { t, i18n } = useTranslation();
    const pageTitle = title && i18n.exists(title) ? t(title) : title;
    const pageDescription = description && i18n.exists(description) ? t(description) : description;

    useEffect(() => {
        if (pageTitle) {
            document.title = pageTitle;
        }
    }, [pageTitle]);

    return (
        <>
            <ContentContainer css={tw`my-4 sm:my-10`} className={className}>
                {showFlashKey && <FlashMessageRender byKey={showFlashKey} css={tw`mb-4`} />}
                {header && (
                    <div className={'mt-2 mb-8'}>
                        <div className={'font-header text-2xl lg:text-[2rem] font-semibold tracking-tight text-neutral-50'}>
                            {pageTitle}
                        </div>
                        {pageDescription && <p className={'text-neutral-400 font-normal text-sm mt-1.5'}>{pageDescription}</p>}
                    </div>
                )}
                {children}
            </ContentContainer>

            <ContentContainer css={tw`mb-4`}>
                <p css={tw`text-center text-neutral-500 text-xs`}>
                    Powered by&nbsp;
                    <a
                        rel={'noopener nofollow noreferrer'}
                        href={'https://rensth.ai.id'}
                        target={'_blank'}
                        css={tw`no-underline text-neutral-500 hover:text-neutral-300`}
                    >
                        Rensth
                    </a>
                </p>
            </ContentContainer>
        </>
    );
}

export default PageContentBlock;
