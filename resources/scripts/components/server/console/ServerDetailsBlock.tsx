import classNames from 'classnames';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SocketEvent, SocketRequest } from '@server/events';
import UptimeDuration from '@server/UptimeDuration';
import StatBlock from '@server/console/StatBlock';
import { bytesToString, ip, mbToBytes } from '@/lib/formatters';
import { capitalize } from '@/lib/strings';
import { ServerContext } from '@/state/server';
import { useTranslation } from 'react-i18next';
import useWebsocketEvent from '@/plugins/useWebsocketEvent';
import {
    ClockIcon,
    ServerStackIcon,
    RectangleStackIcon,
    CpuChipIcon,
    WifiIcon,
    ArrowsRightLeftIcon,
    EyeIcon,
    EyeSlashIcon,
} from '@heroicons/react/24/outline';

type Stats = Record<'memory' | 'cpu' | 'disk' | 'uptime' | 'rx' | 'tx', number>;

function getBackgroundColor(value: number, max: number | null): string | undefined {
    const delta = !max ? 0 : value / max;

    if (delta > 0.8) {
        if (delta > 0.9) {
            return '#ef4444';
        }
        return '#f59e0b';
    }

    return undefined;
}

function Limit({ limit, children }: { limit: string | null; children: ReactNode }) {
    return (
        <>
            {children}
            <span className={'ml-1 select-none text-[70%] text-slate-300'}>/ {limit || <>&infin;</>}</span>
        </>
    );
}

/**
 * Sensitive values (like the server address) are blurred until the user clicks them.
 * Clicking reveals, selects and copies the value; clicking again hides it.
 */
function CensoredValue({ value }: { value: string }) {
    const { t } = useTranslation();
    const [revealed, setRevealed] = useState(false);
    const textRef = useRef<HTMLSpanElement>(null);

    const handleClick = () => {
        if (revealed) {
            setRevealed(false);

            return;
        }

        setRevealed(true);

        // Wait for the text to render unblurred before selecting it.
        requestAnimationFrame(() => {
            if (!textRef.current) {
                return;
            }

            const range = document.createRange();
            range.selectNodeContents(textRef.current);

            const selection = window.getSelection();
            selection?.removeAllRanges();
            selection?.addRange(range);

            navigator.clipboard?.writeText(value).catch(() => undefined);
        });
    };

    return (
        <button
            type={'button'}
            onClick={handleClick}
            className={'flex w-full min-w-0 items-center gap-1 text-left'}
            title={revealed ? t('Click to hide') : t('Click to reveal and copy')}
        >
            <span
                ref={textRef}
                className={classNames(
                    'truncate transition-all duration-200',
                    !revealed && 'select-none blur-[5px] pointer-events-none',
                )}
                aria-label={revealed ? value : t('Hidden value')}
            >
                {value}
            </span>
            {revealed ? (
                <EyeSlashIcon className={'h-3 w-3 flex-shrink-0 opacity-40'} />
            ) : (
                <EyeIcon className={'h-3 w-3 flex-shrink-0 opacity-40'} />
            )}
        </button>
    );
}

function ServerDetailsBlock({ className }: { className?: string }) {
    const { t } = useTranslation();
    const [stats, setStats] = useState<Stats>({ memory: 0, cpu: 0, disk: 0, uptime: 0, tx: 0, rx: 0 });

    const status = ServerContext.useStoreState(state => state.status.value);
    const connected = ServerContext.useStoreState(state => state.socket.connected);
    const instance = ServerContext.useStoreState(state => state.socket.instance);
    const limits = ServerContext.useStoreState(state => state.server.data!.limits);

    const textLimits = useMemo(
        () => ({
            cpu: limits?.cpu ? `${limits.cpu}%` : null,
            memory: limits?.memory ? bytesToString(mbToBytes(limits.memory)) : null,
            disk: limits?.disk ? bytesToString(mbToBytes(limits.disk)) : null,
        }),
        [limits],
    );

    const allocation = ServerContext.useStoreState(state => {
        const match = state.server.data!.allocations.find(allocation => allocation.isDefault);

        return !match ? 'n/a' : `${match.alias || ip(match.ip)}:${match.port}`;
    });

    const allocationDisplay = ServerContext.useStoreState(state => {
        const match = state.server.data!.allocations.find(allocation => allocation.isDefault);

        return match?.notes || allocation;
    });

    useEffect(() => {
        if (!connected || !instance) {
            return;
        }

        instance.send(SocketRequest.SEND_STATS);
    }, [instance, connected]);

    useWebsocketEvent(SocketEvent.STATS, data => {
        let stats: any;
        try {
            stats = JSON.parse(data);
        } catch (e) {
            return;
        }

        setStats({
            memory: stats.memory_bytes,
            cpu: stats.cpu_absolute,
            disk: stats.disk_bytes,
            tx: stats.network.tx_bytes,
            rx: stats.network.rx_bytes,
            uptime: stats.uptime || 0,
        });
    });

    return (
        <div className={classNames('grid grid-cols-12 gap-3 md:gap-4 mb-6', className)}>
            <StatBlock icon={WifiIcon} title={t('Address')} className={'col-span-12 sm:col-span-6 xl:col-span-4'}>
                <CensoredValue value={allocationDisplay} />
            </StatBlock>
            <StatBlock
                icon={ClockIcon}
                title={t('Uptime')}
                className={'col-span-12 sm:col-span-6 xl:col-span-4'}
                color={getBackgroundColor(status === 'running' ? 0 : status !== 'offline' ? 9 : 10, 10)}
            >
                {status === null ? (
                    'Offline'
                ) : stats.uptime > 0 ? (
                    <UptimeDuration uptime={stats.uptime / 1000} />
                ) : (
                    capitalize(status)
                )}
            </StatBlock>
            <StatBlock
                icon={CpuChipIcon}
                title={t('CPU Load')}
                className={'col-span-12 sm:col-span-6 xl:col-span-4'}
                color={getBackgroundColor(stats.cpu, limits.cpu)}
            >
                {status === 'offline' ? (
                    <span className={'text-slate-400'}>{t('Offline')}</span>
                ) : (
                    <Limit limit={textLimits.cpu}>{stats.cpu.toFixed(2)}%</Limit>
                )}
            </StatBlock>
            <StatBlock
                icon={RectangleStackIcon}
                title={t('Memory')}
                className={'col-span-12 sm:col-span-6 xl:col-span-4'}
                color={getBackgroundColor(stats.memory / 1024, limits.memory * 1024)}
            >
                {status === 'offline' ? (
                    <span className={'text-slate-400'}>{t('Offline')}</span>
                ) : (
                    <Limit limit={textLimits.memory}>{bytesToString(stats.memory)}</Limit>
                )}
            </StatBlock>
            <StatBlock
                icon={ServerStackIcon}
                title={t('Disk')}
                className={'col-span-12 sm:col-span-6 xl:col-span-4'}
                color={getBackgroundColor(stats.disk / 1024, limits.disk * 1024)}
            >
                <Limit limit={textLimits.disk}>{bytesToString(stats.disk)}</Limit>
            </StatBlock>
            <StatBlock icon={ArrowsRightLeftIcon} title={t('Bandwidth')} className={'col-span-12 sm:col-span-6 xl:col-span-4'}>
                <span className={'text-xs md:text-sm'}>
                    ↓ {bytesToString(stats.rx)} · ↑ {bytesToString(stats.tx)}
                </span>
            </StatBlock>
        </div>
    );
}

export default ServerDetailsBlock;
