import * as React from 'react';
import {useState, useRef, useEffect, useContext, useMemo, useImperativeHandle} from 'react';

import {MountedMapsContext} from '../../react-mapbox/src/components/use-map';
import Mapbox from '../../react-mapbox/src/mapbox/mapbox';
import Maplibre from '../../react-maplibre/src/maplibre/maplibre';
import createMapboxRef from '../../react-mapbox/src/mapbox/create-ref';
import createMaplibreRef from '../../react-maplibre/src/maplibre/create-ref';

import type {CSSProperties} from 'react';
import useIsomorphicLayoutEffect from '../../react-mapbox/src/utils/use-isomorphic-layout-effect';
import setGlobals from '../../react-mapbox/src/utils/set-globals';
import type {MapLib, MapOptions} from '../../react-mapbox/src/types/lib';
import {MapAbstractProps} from './map-abstract';

export type MapContextValue = {
  mapLib: MapLib;
  map: any;
};

export const MapContext = React.createContext<MapContextValue>(null);

export type MapProps = MapAbstractProps;

function _Map(props: MapProps, ref: React.Ref<any>) {
  const mountedMapsContext = useContext(MountedMapsContext);
  const [mapInstance, setMapInstance] = useState<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const {current: contextValue} = useRef<MapContextValue>({mapLib: null, map: null});

  useEffect(() => {
    const {mapLib, provider = 'mapbox', reuseMaps} = props;
    let isMounted = true;
    let map: any;

    // Determine which map library to use
    const mapLibPromise = mapLib
      ? Promise.resolve(mapLib)
      : provider === 'maplibre'
      ? import('maplibre-gl')
      : import('mapbox-gl');

    mapLibPromise
      .then((module: any) => {
        if (!isMounted) {
          return;
        }
        if (!module) {
          throw new Error('Invalid mapLib');
        }
        const mapboxgl = 'Map' in module ? module : module.default;
        if (!mapboxgl.Map) {
          throw new Error('Invalid mapLib');
        }

        // Extract global settings from props
        const {baseApiUrl, maxParallelImageRequests, RTLTextPlugin, workerClass, workerCount, workerUrl} = props;
        setGlobals(mapboxgl, {baseApiUrl, maxParallelImageRequests, RTLTextPlugin, workerClass, workerCount, workerUrl});

        // Create map instance based on provider
        if (provider === 'maplibre') {
          if (reuseMaps) {
            map = Maplibre.reuse(props as any, containerRef.current);
          }
          if (!map) {
            map = new Maplibre(mapboxgl.Map as any, props as any, containerRef.current);
          }
          contextValue.map = createMaplibreRef(map);
        } else {
          // Default to Mapbox
          if (reuseMaps) {
            map = Mapbox.reuse(props as any, containerRef.current);
          }
          if (!map) {
            map = new Mapbox(mapboxgl.Map as any, props as any, containerRef.current);
          }
          contextValue.map = createMapboxRef(map);
        }

        contextValue.mapLib = mapboxgl;
        setMapInstance(map);
        mountedMapsContext?.onMapMount(contextValue.map, props.id);
      })
      .catch(error => {
        const onError = (props as any).onError;
        if (onError) {
          onError({
            type: 'error',
            target: null,
            error
          });
        } else {
          console.error(error); // eslint-disable-line
        }
      });

    return () => {
      isMounted = false;
      if (map) {
        mountedMapsContext?.onMapUnmount(props.id);
        if (reuseMaps) {
          map.recycle();
        } else {
          map.destroy();
        }
      }
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (mapInstance) {
      mapInstance.setProps(props);
    }
  });

  useImperativeHandle(ref, () => contextValue.map, [mapInstance]);

  const style: CSSProperties = useMemo(
    () => ({
      position: 'relative',
      width: '100%',
      height: '100%',
      ...(props as any).style
    }),
    [(props as any).style]
  );

  const CHILD_CONTAINER_STYLE = {
    height: '100%'
  };

  return (
    <div id={props.id} ref={containerRef} style={style}>
      {mapInstance && (
        <MapContext.Provider value={contextValue}>
          <div mapboxgl-children="" style={CHILD_CONTAINER_STYLE}>
            {props.children}
          </div>
        </MapContext.Provider>
      )}
    </div>
  );
}

export const Map = React.forwardRef(_Map);
