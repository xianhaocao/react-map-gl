import type {MapLib, MapOptions} from '@vis.gl/react-mapbox';
import type {CSSProperties} from 'react';
import type {GlobalSettings} from '../../react-mapbox/src/utils/set-globals';
import type {ViewState, Point, PointLike, PaddingOptions, ImmutableLike, LngLatBoundsLike} from '../../react-mapbox/src/types/common';
import type {StyleSpecification, LightSpecification, TerrainSpecification, FogSpecification, ProjectionSpecification} from '../../react-mapbox/src/types/style-spec';
import type {SkySpecification} from '../../react-maplibre/src/types/style-spec';
import type {MapCallbacks} from '../../react-mapbox/src/types/events';

export type MapAbstractProps = Partial<ViewState> &
  MapCallbacks &
  GlobalSettings & {
    // Init options
    mapboxAccessToken?: string;

    /** Camera options used when constructing the Map instance */
    initialViewState?: Partial<ViewState> & {
      /** The initial bounds of the map. If bounds is specified, it overrides longitude, latitude and zoom options. */
      bounds?: LngLatBoundsLike;
      /** A fitBounds options object to use only when setting the bounds option. */
      fitBoundsOptions?: {
        offset?: PointLike;
        minZoom?: number;
        maxZoom?: number;
        padding?: number | PaddingOptions;
      };
    };

    /** If provided, render into an external WebGL context */
    gl?: WebGLRenderingContext;

    /** For external controller to override the camera state */
    viewState?: ViewState & {
      width: number;
      height: number;
    };

    // Styling

    /** Map style */
    mapStyle?: string | StyleSpecification | ImmutableLike<StyleSpecification>;
    /** Enable diffing when the map style changes
     * @default true
     */
    styleDiffing?: boolean;
    /** The projection property of the style. Must conform to the Projection Style Specification.
     * @default 'mercator'
     */
    projection?: ProjectionSpecification | 'albers' | 'equalEarth' | 'equirectangular' | 'lambertConformalConic' | 'mercator' | 'naturalEarth' | 'winkelTripel' | 'globe';
    /** The fog property of the style. Must conform to the Fog Style Specification .
     * If `undefined` is provided, removes the fog from the map. */
    fog?: FogSpecification;
    /** Light properties of the map. */
    light?: LightSpecification;
    /** Terrain property of the style. Must conform to the Terrain Style Specification .
     * If `undefined` is provided, removes terrain from the map. */
    terrain?: TerrainSpecification;
    /** Sky properties of the map. Must conform to the Sky Style Specification. */
    sky?: SkySpecification;

    /** Default layers to query on pointer events */
    interactiveLayerIds?: string[];
    /** CSS cursor */
    cursor?: string;
    mapLib?: MapLib | Promise<MapLib>;
    reuseMaps?: boolean;
    style?: CSSProperties;
    children?: React.ReactNode;
    id?: string;
    provider?: 'mapbox' | 'maplibre';
  };

export abstract class MapAbstract {
  protected _map: any;
  protected props: MapAbstractProps;
  protected _MapClass: any;

  constructor(MapClass: any, props: MapAbstractProps, container: HTMLDivElement) {
    this._MapClass = MapClass;
    this.props = props;
    this._initialize(container);
  }

  get map(): any {
    return this._map;
  }

  abstract get transform(): any;

  abstract setProps(props: MapAbstractProps): void;

  static reuse(props: MapAbstractProps, container: HTMLDivElement): MapAbstract | null {
    return null;
  }

  abstract recycle(): void;

  abstract destroy(): void;

  abstract redraw(): void;

  protected abstract _initialize(container: HTMLDivElement): void;
}
