import classNames from 'classnames';
import type { ReactNode } from 'react';
import CopyOnClick from '@/elements/CopyOnClick';
import Icon, { type IconType } from '@/elements/Icon';
import styles from './style.module.css';
import { colors } from '@/lib/theme';

interface StatBlockProps {
    title: string;
    copyOnClick?: string;
    color?: string | undefined;
    dark?: boolean | undefined;
    icon?: IconType | undefined;
    children: ReactNode;
    className?: string;
}

function StatBlock({ title, copyOnClick, icon, color, dark, className, children }: StatBlockProps) {
    return (
        <CopyOnClick text={copyOnClick}>
            <div className={classNames(styles.stat_block, dark ? 'glass glass-inset' : 'glass', className)}>
                <div className={classNames(styles.status_bar || 'bg-white/5')} />
                {icon && (
                    <div className={classNames(styles.icon, 'bg-black/50')}>
                        <Icon icon={icon} style={{ color: color ?? colors.primary }} />
                    </div>
                )}
                <div className={'flex min-w-0 w-full flex-col justify-center gap-1 overflow-hidden'}>
                    <p className={'truncate font-header text-[11px] leading-tight text-slate-300 md:text-xs'}>{title}</p>
                    <div className={'w-full truncate text-base font-semibold leading-tight text-slate-50'}>{children}</div>
                </div>
            </div>
        </CopyOnClick>
    );
}

export default StatBlock;
