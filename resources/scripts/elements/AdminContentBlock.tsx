import type { ReactNode } from 'react';
import { useEffect } from 'react';
import tw from 'twin.macro';
import FlashMessageRender from '@/elements/FlashMessageRender';
import { useTranslation } from 'react-i18next';

const AdminContentBlock: React.FC<{
    children: ReactNode;
    title?: string;
    showFlashKey?: string;
}> = ({ children, title, showFlashKey }) => {
    const { t, i18n } = useTranslation();
    const pageTitle = title && i18n.exists(title) ? t(title) : title;

    useEffect(() => {
        if (!pageTitle) return;
        document.title = `Admin | ${pageTitle}`;
    }, [pageTitle]);

    return (
        <>
            {showFlashKey && <FlashMessageRender byKey={showFlashKey} css={tw`mb-4`} />}
            {children}
            <p css={tw`text-center text-neutral-500 text-xs mt-4 mb-8`}>
                &copy; {new Date().getFullYear()}&nbsp;
                <a
                    rel={'noopener nofollow noreferrer'}
                    href={'https://rensth.ai.id'}
                    target={'_blank'}
                    css={tw`no-underline text-neutral-500 hover:text-neutral-300`}
                >
                    Rensth.com
                </a>
            </p>
        </>
    );
};

export default AdminContentBlock;
