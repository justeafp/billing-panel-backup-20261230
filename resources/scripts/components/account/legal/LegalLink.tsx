import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
    href?: string | null;
    className?: string;
    target?: string;
    children: ReactNode;
}

/**
 * Renders a legal document link. Internal paths (e.g. /account/billing/terms) are routed
 * client-side so the panel does not reload, while external URLs open in a new tab.
 */
export default ({ href, className, target, children }: Props) => {
    if (!href) {
        return <span className={className}>{children}</span>;
    }

    if (href.startsWith('/')) {
        return (
            <Link to={href} className={className}>
                {children}
            </Link>
        );
    }

    return (
        <a href={href} className={className} target={target ?? '_blank'} rel={'noreferrer'}>
            {children}
        </a>
    );
};
