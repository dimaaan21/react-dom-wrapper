import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { forwardRef, useRef, useCallback, useMemo } from 'react';

import { DomWrapper } from '../../shared/dom-wrapper';
import './register';

import type { CSSProperties } from 'react';
import type { DomWrapperRef } from '../../shared/dom-wrapper';

export interface MapboxWrapperProps {
  center?: [number, number];
  zoom?: number;
  style?: string;
  onMove?: (center: [number, number], zoom: number) => void;
  onClick?: (lnglat: [number, number]) => void;
  className?: string;
  containerStyle?: CSSProperties;
}

export const MapboxWrapper = forwardRef<
  DomWrapperRef<mapboxgl.Map>,
  MapboxWrapperProps
>((props, ref) => {
  const {
    center = [37.618423, 55.751244],
    zoom = 10,
    style: mapStyle = 'mapbox://styles/mapbox/streets-v11',
    onMove,
    onClick,
    className,
    containerStyle,
  } = props;

  const prevPropsRef = useRef<MapboxWrapperProps | null>(null);

  const defaultStyle = useMemo(
    () => ({ height: '400px', width: '100%', ...containerStyle }),
    [containerStyle],
  );

  const initMap = useCallback(
    (container: HTMLElement) => {
      const map = new mapboxgl.Map({
        container: container,
        style: mapStyle,
        center: center as [number, number],
        zoom: zoom,
      });

      map.addControl(new mapboxgl.NavigationControl());

      map.on('move', () => {
        const newCenter = map.getCenter();
        const newZoom = map.getZoom();
        onMove?.([newCenter.lng, newCenter.lat], newZoom);
      });

      map.on('click', (e) => {
        onClick?.([e.lngLat.lng, e.lngLat.lat]);
      });

      prevPropsRef.current = props;
      return map;
    },
    [center, zoom, mapStyle, onMove, onClick, props],
  );

  const updateMap = useCallback(
    (map: mapboxgl.Map) => {
      const prevProps = prevPropsRef.current;

      if (!prevProps) return;

      if (
        props.center &&
        (prevProps.center?.[0] !== props.center[0] ||
          prevProps.center?.[1] !== props.center[1])
      ) {
        map.setCenter(props.center as [number, number]);
      }

      if (props.zoom !== undefined && prevProps.zoom !== props.zoom) {
        map.setZoom(props.zoom);
      }

      if (props.style && prevProps.style !== props.style) {
        map.setStyle(props.style);
      }

      prevPropsRef.current = props;
    },
    [props],
  );

  const destroyMap = useCallback((map: mapboxgl.Map) => {
    map.remove();
  }, []);

  return (
    <DomWrapper
      ref={ref}
      init={initMap}
      update={updateMap}
      destroy={destroyMap}
      className={className}
      style={defaultStyle}
    />
  );
});

MapboxWrapper.displayName = 'MapboxWrapper';
