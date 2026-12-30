import { useEffect, useRef } from 'react';
import { ServerContext } from '@/state/server';
import { SocketEvent } from '@server/events';
import useWebsocketEvent from '@/plugins/useWebsocketEvent';
import { Line } from 'react-chartjs-2';
import { useChart, useChartTickLabel } from '@server/console/chart';
import { hexToRgba } from '@/lib/helpers';
import { bytesToString } from '@/lib/formatters';
import { CloudArrowDownIcon, CloudArrowUpIcon } from '@heroicons/react/20/solid';
import { theme } from 'twin.macro';
import ChartBlock from '@server/console/ChartBlock';
import Tooltip from '@/elements/tooltip/Tooltip';
import { resolveColor } from '@/lib/theme';
import { useTranslation } from 'react-i18next';

export default () => {
    const { t } = useTranslation();
    // Chart.js paints to a canvas, which can't resolve CSS variables.
    const primary = resolveColor('primary');
    const status = ServerContext.useStoreState(state => state.status.value);
    const limits = ServerContext.useStoreState(state => state.server.data!.limits);
    const previous = useRef<Record<'tx' | 'rx', number>>({ tx: -1, rx: -1 });

    const cpu = useChartTickLabel(t('CPU'), limits.cpu, '%', 0);
    const memory = useChartTickLabel(t('Memory'), limits.memory, 'MiB');
    const network = useChart(t('Network'), {
        sets: 2,
        options: {
            scales: {
                y: {
                    ticks: {
                        callback(value) {
                            return bytesToString(typeof value === 'string' ? parseInt(value, 10) : value);
                        },
                    },
                },
            },
        },
        callback(opts, index) {
            return {
                ...opts,
                label: !index ? t('Network In') : t('Network Out'),
                borderColor: !index ? theme('colors.cyan.400') : primary,
                backgroundColor: hexToRgba(!index ? theme('colors.cyan.700') : primary, 0.5),
            };
        },
    });

    useEffect(() => {
        if (status === 'offline') {
            cpu.clear();
            memory.clear();
            network.clear();
        }
    }, [status]);

    useWebsocketEvent(SocketEvent.STATS, (data: string) => {
        let values: any;
        try {
            values = JSON.parse(data);
        } catch (e) {
            return;
        }
        cpu.push(values.cpu_absolute);
        memory.push(Math.floor(values.memory_bytes / 1024 / 1024));
        network.push([
            previous.current.tx < 0 ? 0 : Math.max(0, values.network.tx_bytes - previous.current.tx),
            previous.current.rx < 0 ? 0 : Math.max(0, values.network.rx_bytes - previous.current.rx),
        ]);

        previous.current = { tx: values.network.tx_bytes, rx: values.network.rx_bytes };
    });

    return (
        <>
            <ChartBlock title={t('CPU')}>
                <Line {...cpu.props} />
            </ChartBlock>
            <ChartBlock title={t('Memory')}>
                <Line {...memory.props} />
            </ChartBlock>
            <ChartBlock
                title={t('Network')}
                legend={
                    <>
                        <Tooltip arrow content={t('Inbound')}>
                            <CloudArrowDownIcon className={'mr-2 h-4 w-4 text-green-400'} />
                        </Tooltip>
                        <Tooltip arrow content={t('Outbound')}>
                            <CloudArrowUpIcon className={'h-4 w-4 text-cyan-400'} />
                        </Tooltip>
                    </>
                }
            >
                <Line {...network.props} />
            </ChartBlock>
        </>
    );
};
