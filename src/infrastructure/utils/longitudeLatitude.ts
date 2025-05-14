export function isValidCoordinate(lat: number, lng: number): boolean {
    // Latitude: -90 to +90, Longitude: -180 to +180
    return isFinite(lat) && Math.abs(lat) <= 90 && isFinite(lng) && Math.abs(lng) <= 180;
}