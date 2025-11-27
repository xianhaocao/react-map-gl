import * as React from 'react';
import {useState, useCallback, useEffect} from 'react';
import {useMap} from './use-map';

import type {LayerProps, SourceProps} from './';
import type {GeoJSONSourceSpecification, HeatmapLayerSpecification, CircleLayerSpecification} from '../types/style-spec';

export type MarkerHeatmapToggleProps = {
  /** GeoJSON data containing the points to display */
  data: any;
  /** ID for the source and layers */
  id?: string;
  /** Heatmap layer options */
  heatmapOptions?: Partial<HeatmapLayerSpecification>;
  /** Marker layer options */
  markerOptions?: Partial<CircleLayerSpecification>;
  /** Initial mode: 'heatmap' or 'markers' */
  initialMode?: 'heatmap' | 'markers';
  /** Callback when mode changes */
  onModeChange?: (mode: 'heatmap' | 'markers') => void;
};

function _MarkerHeatmapToggle(props: MarkerHeatmapToggleProps) {
  const {data, id = 'marker-heatmap-toggle', heatmapOptions, markerOptions, initialMode = 'markers', onModeChange} = props;
  const [mode, setMode] = useState<'heatmap' | 'markers'>(initialMode);
  const mapCollection = useMap();
  const map = mapCollection.current;

  const handleModeChange = useCallback(
    (newMode: 'heatmap' | 'markers') => {
      setMode(newMode);
      onModeChange?.(newMode);
    },
    [onModeChange]
  );

  useEffect(() => {
    // Add source
    const sourceSpec: GeoJSONSourceSpecification = {
      type: 'geojson',
      data,
      cluster: mode === 'markers',
      clusterMaxZoom: 14,
      clusterRadius: 50
    };
    map.addSource(id, sourceSpec);

    // Add layers based on mode
    if (mode === 'heatmap') {
      const heatmapSpec: HeatmapLayerSpecification = {
        id: `${id}-heatmap`,
        type: 'heatmap',
        source: id,
        paint: {
          'heatmap-weight': 1,
          'heatmap-intensity': 1,
          'heatmap-color': [
            'interpolate',
            ['linear'],
            ['heatmap-density'],
            0, 'rgba(33,102,172,0)',
            0.2, 'rgb(103,169,207)',
            0.4, 'rgb(209,229,240)',
            0.6, 'rgb(253,219,199)',
            0.8, 'rgb(239,138,98)',
            1, 'rgb(178,24,43)'
          ],
          'heatmap-radius': 30,
          'heatmap-opacity': 0.8,
          ...heatmapOptions?.paint
        },
        ...heatmapOptions
      };
      map.addLayer(heatmapSpec);
    } else {
      // Marker cluster layer
      const clusterSpec: CircleLayerSpecification = {
        id: `${id}-cluster`,
        type: 'circle',
        source: id,
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': [
            'step',
            ['get', 'point_count'],
            '#51bbd6',
            100, '#f1f075',
            750, '#f28cb1'
          ],
          'circle-radius': [
            'step',
            ['get', 'point_count'],
            20,
            100, 30,
            750, 40
          ],
          ...markerOptions?.paint
        },
        ...markerOptions
      };
      map.addLayer(clusterSpec);

      // Marker layer
      const markerSpec: CircleLayerSpecification = {
        id: `${id}-marker`,
        type: 'circle',
        source: id,
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': '#1a936f',
          'circle-radius': 6,
          'circle-stroke-width': 2,
          'circle-stroke-color': '#fff',
          ...markerOptions?.paint
        },
        ...markerOptions
      };
      map.addLayer(markerSpec);
    }

    return () => {
      // Remove layers and source
      if (mode === 'heatmap') {
        map.removeLayer(`${id}-heatmap`);
      } else {
        map.removeLayer(`${id}-cluster`);
        map.removeLayer(`${id}-marker`);
      }
      map.removeSource(id);
    };
  }, [map, id, data, mode, heatmapOptions, markerOptions]);

  // Return a control button to toggle mode
  return (
    <div
      style={{
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: '#fff',
        padding: '10px',
        borderRadius: '4px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: 'bold'
      }}
      onClick={() => handleModeChange(mode === 'heatmap' ? 'markers' : 'heatmap')}
    >
      {mode === 'heatmap' ? 'Switch to Markers' : 'Switch to Heatmap'}
    </div>
  );
}

export const MarkerHeatmapToggle = React.memo(_MarkerHeatmapToggle);
