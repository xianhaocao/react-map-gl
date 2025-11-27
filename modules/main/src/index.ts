import {Map} from './map';
export {Map};
export default Map;

// Export all components from both mapbox and maplibre modules
export {Marker, Popup, AttributionControl, FullscreenControl, GeolocateControl, NavigationControl, ScaleControl, Source, Layer, useControl, MapProvider, useMap} from '@vis.gl/react-mapbox';

// Export maplibre-specific components
export {TerrainControl, LogoControl} from '@vis.gl/react-maplibre';

// Export types
export type {MapProps} from './map';
export type {MarkerProps, PopupProps, AttributionControlProps, FullscreenControlProps, GeolocateControlProps, NavigationControlProps, ScaleControlProps, SourceProps, LayerProps} from '@vis.gl/react-mapbox';

export type {TerrainControlProps, LogoControlProps} from '@vis.gl/react-maplibre';

// Export common types
export * from '@vis.gl/react-mapbox';
