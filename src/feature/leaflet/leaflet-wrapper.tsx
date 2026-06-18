import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { forwardRef, useRef, useCallback, useMemo } from 'react';

import { DomWrapper } from '../../shared/dom-wrapper';
// import './fix-icons';

import type { CSSProperties } from 'react';
import type { DomWrapperRef } from '../../shared/dom-wrapper';

export interface LeafletWrapperProps {
  center?: [number, number];
  zoom?: number;
  onMoveEnd?: (center: [number, number], zoom: number) => void;
  onClick?: (latlng: L.LatLng) => void;
  className?: string;
  style?: CSSProperties;
}

export const LeafletWrapper = forwardRef<
  DomWrapperRef<L.Map>,
  LeafletWrapperProps
>((props, ref) => {
  const {
    center = [55.751244, 37.618423],
    zoom = 10,
    onMoveEnd,
    onClick,
    className,
    style,
  } = props;

  const prevPropsRef = useRef<LeafletWrapperProps | null>(null);

  const defaultStyle = useMemo(
    () => ({ height: '400px', width: '100%', ...style }),
    [style],
  );

  const initMap = useCallback(
    (container: HTMLElement) => {
      const map = L.map(container).setView(center, zoom);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(map);

      map.on('moveend', () => {
        const newCenter = map.getCenter();
        const newZoom = map.getZoom();
        onMoveEnd?.([newCenter.lat, newCenter.lng], newZoom);
      });

      map.on('click', (e: L.LeafletMouseEvent) => {
        onClick?.(e.latlng);
      });

      prevPropsRef.current = props;
      return map;
    },
    [center, zoom, onMoveEnd, onClick, props],
  );

  const updateMap = useCallback(
    (map: L.Map) => {
      const prevProps = prevPropsRef.current;

      if (!prevProps) return;

      if (
        props.center &&
        (prevProps.center?.[0] !== props.center[0] ||
          prevProps.center?.[1] !== props.center[1])
      ) {
        map.setView(props.center, props.zoom ?? map.getZoom());
      }

      if (props.zoom !== undefined && prevProps.zoom !== props.zoom) {
        map.setZoom(props.zoom);
      }

      prevPropsRef.current = props;
    },
    [props],
  );

  const destroyMap = useCallback((map: L.Map) => {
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

LeafletWrapper.displayName = 'LeafletWrapper';
