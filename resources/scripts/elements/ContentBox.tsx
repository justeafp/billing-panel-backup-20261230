import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import tw from 'twin.macro';

import FlashMessageRender from '@/elements/FlashMessageRender';
import SpinnerOverlay from '@/elements/SpinnerOverlay';
import { useTranslation } from 'react-i18next';

type Props = Readonly<
    DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement> & {
        title?: string;
        borderColor?: string;
        showFlashes?: string | boolean;
        showLoadingOverlay?: boolean;
    }
>;

const ContentBox = ({ title, borderColor, showFlashes, showLoadingOverlay, children, ...props }: Props) => {
    const { t, i18n } = useTranslation();
    const heading = title && i18n.exists(title) ? t(title) : title;

    return (
        <div {...props}>
            {heading && (
                <h2 css={tw`text-neutral-100 mb-3 px-1 text-lg font-header font-semibold tracking-tight`}>{heading}</h2>
            )}
            {showFlashes && (
                <FlashMessageRender byKey={typeof showFlashes === 'string' ? showFlashes : undefined} css={tw`mb-4`} />
            )}
            <div
                className={'glass'}
                css={[tw`p-4 rounded-xl transition-shadow duration-300`, !!borderColor && tw`border-t-4`]}
            >
                <SpinnerOverlay visible={showLoadingOverlay || false} />
                {children}
            </div>
        </div>
    );
};

export default ContentBox;
