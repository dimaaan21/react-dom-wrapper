import { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';

import type { CSSProperties, ForwardedRef, ReactNode } from 'react';

export interface DomWrapperProps<T = any> {
  init: (container: HTMLElement) => T;
  update?: (instance: T) => void;
  destroy?: (instance: T) => void;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export interface DomWrapperRef<T> {
  getInstance: () => T | null;
  getContainer: () => HTMLElement | null;
}

function DomWrapperComponent<T>(
  props: DomWrapperProps<T>,
  ref: ForwardedRef<DomWrapperRef<T>>,
) {
  const { init, update, destroy, className = '', style, children } = props;

  const containerRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<T | null>(null);

  useImperativeHandle(ref, () => ({
    getInstance: () => instanceRef.current,
    getContainer: () => containerRef.current,
  }));

  // Инициализация
  useEffect(() => {
    if (!containerRef.current) return;

    instanceRef.current = init(containerRef.current);

    return () => {
      if (instanceRef.current && destroy) {
        destroy(instanceRef.current);
      }
      instanceRef.current = null;
    };
  }, []);

  // Обновление при каждом рендере (update стабилен и не меняется)
  useEffect(() => {
    if (instanceRef.current && update) {
      update(instanceRef.current);
    }
  });

  return (
    <div ref={containerRef} className={className} style={style}>
      {children}
    </div>
  );
}

export const DomWrapper = forwardRef(DomWrapperComponent) as <T>(
  props: DomWrapperProps<T> & { ref?: ForwardedRef<DomWrapperRef<T>> },
) => ReturnType<typeof DomWrapperComponent>;
