import * as React from 'react';
import {useControl} from './use-control';
import MapboxDraw from '@mapbox/mapbox-gl-draw';

import type {ControlPosition} from '../types/lib';
import type {MapGeoJSONFeature} from '../types/common';
import type {MapboxDraw} from '@mapbox/mapbox-gl-draw';

export type GeofenceManagerProps = ConstructorParameters<typeof MapboxDraw>[0] & {
  /** Placement of the control relative to the map. */
  position?: ControlPosition;

  /** Called when a geofence is created. */
  onCreate?: (evt: {features: MapGeoJSONFeature[]}) => void;
  /** Called when a geofence is updated. */
  onUpdate?: (evt: {features: MapGeoJSONFeature[]; action: string}) => void;
  /** Called when a geofence is deleted. */
  onDelete?: (evt: {features: MapGeoJSONFeature[]}) => void;
};

function _GeofenceManager(props: GeofenceManagerProps) {
  useControl<MapboxDraw>(
    () => new MapboxDraw(props),
    ({map}) => {
      map.on('draw.create', props.onCreate);
      map.on('draw.update', props.onUpdate);
      map.on('draw.delete', props.onDelete);
    },
    ({map}) => {
      map.off('draw.create', props.onCreate);
      map.off('draw.update', props.onUpdate);
      map.off('draw.delete', props.onDelete);
    },
    {
      position: props.position
    }
  );

  return null;
}

_GeofenceManager.defaultProps = {
  onCreate: () => {},
  onUpdate: () => {},
  onDelete: () => {}
};

export const GeofenceManager = React.memo(_GeofenceManager);
