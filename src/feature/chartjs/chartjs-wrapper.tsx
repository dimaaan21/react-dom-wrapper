import { Chart } from 'chart.js';
import { forwardRef, useRef, useCallback, useMemo } from 'react';
import { DomWrapper } from '../../shared/dom-wrapper';
import './register';

import type { ChartConfiguration, ChartType, DefaultDataPoint } from 'chart.js';
import type { CSSProperties } from 'react';
import type { DomWrapperRef } from '../../shared/dom-wrapper';

export interface ChartjsWrapperProps<TType extends ChartType = ChartType> {
  config: ChartConfiguration<TType, DefaultDataPoint<TType>, unknown>;
  onInit?: (chart: Chart<TType>) => void;
  onUpdate?: (chart: Chart<TType>) => void;
  className?: string;
  style?: CSSProperties;
}

export const ChartjsWrapper = forwardRef<
  DomWrapperRef<Chart>,
  ChartjsWrapperProps
>((props, ref) => {
  const { config, onInit, onUpdate, className, style } = props;

  const prevConfigRef = useRef<typeof config | null>(null);

  const defaultStyle = useMemo(
    () => ({ height: '400px', width: '100%', ...style }),
    [style],
  );

  const initChart = useCallback(
    (container: HTMLElement) => {
      const canvas = document.createElement('canvas');
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      container.appendChild(canvas);

      const ctx = canvas.getContext('2d')!;
      const chart = new Chart(ctx, config);
      (chart as any).__canvas = canvas;

      prevConfigRef.current = config;
      onInit?.(chart);

      return chart;
    },
    [config, onInit],
  );

  const updateChart = useCallback(
    (chart: Chart) => {
      const prevConfig = prevConfigRef.current;

      if (!prevConfig) return;

      const prevData = JSON.stringify(prevConfig.data);
      const currentData = JSON.stringify(config.data);

      if (prevData !== currentData) {
        chart.data = config.data;
        if (config.options) {
          chart.options = config.options;
        }
        chart.update();
        onUpdate?.(chart);
        prevConfigRef.current = config;
      }
    },
    [config, onUpdate],
  );

  const destroyChart = useCallback((chart: Chart) => {
    chart.destroy();
    const canvas = (chart as any).__canvas;
    if (canvas?.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
  }, []);

  return (
    <DomWrapper
      ref={ref}
      init={initChart}
      update={updateChart}
      destroy={destroyChart}
      className={className}
      style={defaultStyle}
    />
  );
});

ChartjsWrapper.displayName = 'ChartjsWrapper';
