export interface Location {
    address: string;
    city: string;
    state: string;
    zip_code: string;
    coordinates: {
        latitude: number;
        longitude: number;
    };
}