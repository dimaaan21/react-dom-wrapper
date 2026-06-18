import { LatLng, Map } from 'leaflet';
import { useCallback, useMemo, useRef, useState } from 'react';

import './App.css';

import { ChartjsWrapper } from './feature/chartjs';
import { LeafletWrapper } from './feature/leaflet';
import { MapboxWrapper } from './feature/mapbox';

import type { DomWrapperRef } from './shared/dom-wrapper';

export const App = () => {
  const leafletRef = useRef<DomWrapperRef<Map>>(null);
  const mapboxRef = useRef<DomWrapperRef<mapboxgl.Map>>(null);

  const [chartData, setChartData] = useState({
    labels: ['January', 'February', 'March', 'April', 'May'],
    datasets: [
      {
        label: 'Sales',
        data: [65, 59, 80, 81, 56],
        borderColor: 'rgb(75, 192, 192)',
        tension: 0.1,
      },
    ],
  });

  const chartConfig = useMemo(
    () => ({
      type: 'line' as const,
      data: chartData,
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { position: 'top' as const },
          title: { display: true, text: 'Monthly Sales' },
        },
      },
    }),
    [chartData],
  );

  const onChartUpdateClick = useCallback(() => {
    console.log('App: Updating chart data');
    setChartData((prev) => ({
      ...prev,
      datasets: [
        {
          ...prev.datasets[0],
          data: prev.datasets[0].data.map(() =>
            Math.floor(Math.random() * 100),
          ),
        },
      ],
    }));
  }, []);

  const onLeafletClick = useCallback((latlng: LatLng) => {
    const instance = leafletRef.current?.getInstance();
    if (instance) {
      instance.setView(latlng, 13);
    }
  }, []);

  const onLeafletMoveEnd = useCallback(
    (center: [number, number], zoom: number) => {
      console.log('New center:', center, 'Zoom:', zoom);
    },
    [],
  );

  const onMapboxClick = useCallback((lnglat: [number, number]) => {
    console.log('Clicked:', lnglat);
  }, []);

  const onMapboxFlyTo = useCallback(() => {
    const map = mapboxRef.current?.getInstance();
    if (map) {
      map.flyTo({
        center: [37.618423, 55.751244],
        zoom: 13,
      });
    }
  }, []);

  const onMapboxMove = useCallback((center: [number, number], zoom: number) => {
    console.log('Map moved:', center, zoom);
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <h2>Chart.js</h2>
      <button onClick={onChartUpdateClick}>Randomize</button>
      <ChartjsWrapper
        config={chartConfig}
        onInit={(chart) => console.log('App: Chart initialized:', chart)}
        onUpdate={(chart) => console.log('App: Chart updated:', chart)}
        style={{ height: '400px', marginTop: '20px' }}
      />

      <h2>Leaflet</h2>
      <LeafletWrapper
        ref={leafletRef}
        center={[55.751244, 37.618423]}
        zoom={12}
        onClick={onLeafletClick}
        onMoveEnd={onLeafletMoveEnd}
        style={{ height: '400px', marginBottom: '20px' }}
      />

      <h2>Mapbox</h2>
      <button onClick={onMapboxFlyTo}>Fly to Moscow Center</button>
      <MapboxWrapper
        ref={mapboxRef}
        center={[37.618423, 55.751244]}
        zoom={11}
        onMove={onMapboxMove}
        onClick={onMapboxClick}
        containerStyle={{ marginTop: '20px' }}
      />
    </div>
  );
};
