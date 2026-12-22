import type { LatLng } from '../constants'
import { MapMarker } from './MapView'

/** 지도 위 내 위치 점 */
export const MyLocationMarker = ({ position }: { position: LatLng }) => (
  <MapMarker position={position} zIndex={0} title="내 위치">
    <span className="bg-blue-normal shadow-float block size-4 rounded-full border-2 border-white" />
  </MapMarker>
)
