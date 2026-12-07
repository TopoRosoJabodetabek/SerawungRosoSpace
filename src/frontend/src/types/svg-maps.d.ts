declare module '@svg-maps/indonesia' {
  export interface SvgMapLocation {
    id: string;
    name: string;
    path: string;
  }
  export interface SvgMapData {
    label: string;
    viewBox: string;
    locations: SvgMapLocation[];
  }
  const indonesiaMap: SvgMapData;
  export default indonesiaMap;
}
