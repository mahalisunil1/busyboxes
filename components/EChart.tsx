'use client';

import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { EChartsOption, ECElementEvent } from 'echarts';

interface EChartProps {
  option: EChartsOption;
  className?: string;
  height?: number | string;
  onChartClick?: (params: ECElementEvent) => void;
}

export const EChart: React.FC<EChartProps> = ({
  option,
  className = '',
  height = 240,
  onChartClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartInstanceRef = useRef<echarts.ECharts | null>(null);
  const onClickRef = useRef(onChartClick);

  useEffect(() => {
    onClickRef.current = onChartClick;
  }, [onChartClick]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const chart = echarts.init(el, undefined, { renderer: 'canvas' });
    chartInstanceRef.current = chart;

    const handleClick = (params: ECElementEvent) => {
      onClickRef.current?.(params);
    };
    chart.on('click', handleClick);

    const resizeObserver = new ResizeObserver(() => {
      chart.resize();
    });
    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
      chart.off('click', handleClick);
      chart.dispose();
      chartInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const chart = chartInstanceRef.current;
    if (!chart) return;
    chart.setOption(option, { notMerge: true });
  }, [option]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${className}`}
      style={{ height: typeof height === 'number' ? `${height}px` : height }}
    />
  );
};
