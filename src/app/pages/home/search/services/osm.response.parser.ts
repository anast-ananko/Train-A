interface FeatureProperties {
  osm_type: string;
  osm_id: number;
  country: string;
  countrycode: string;
  osm_key: string;
  osm_value: string;
  name: string;
  type: string;
  city?: string;
  town?: string;
  village?: string;
}

interface Feature {
  type: string;
  properties: FeatureProperties;
  geometry: Geometry;
}

interface Geometry {
  type: string;
  coordinates: [number, number];
}

export interface PhotonResponse {
  features: Feature[];
}

export interface Suggestion {
  name: string;
  coordinates: [number, number];
}

export function parsePhotonResponse(
  response: PhotonResponse,
  // query: string,
): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const uniqueNames = new Set<string>();
  const numberPattern = /\d/;

  response.features.forEach((feature) => {
    const { name, type } = feature.properties;
    const { coordinates } = feature.geometry;

    if (
      (type === 'city' || type === 'town' || type === 'village') &&
      !uniqueNames.has(name) &&
      !numberPattern.test(name)
      // name.toLowerCase().startsWith(query.toLowerCase())
    ) {
      uniqueNames.add(name);
      suggestions.push({ name, coordinates });
    }
  });

  return suggestions;
}

// const response: PhotonResponse = {
//   features: [
//     {
//       type: 'Feature',
//       properties: {
//         osm_type: 'R',
//         osm_id: 62422,
//         country: 'Germany',
//         countrycode: 'DE',
//         osm_key: 'place',
//         osm_value: 'city',
//         name: 'Berlin',
//         type: 'city',
//       },
//       geometry: {
//         type: 'Point',
//         coordinates: [13.3989421, 52.5108638],
//       },
//     },
//     {
//       type: 'Feature',
//       properties: {
//         osm_type: 'R',
//         osm_id: 1370514,
//         country: 'Hungary',
//         countrycode: 'HU',
//         osm_key: 'place',
//         osm_value: 'village',
//         name: 'Bér',
//         type: 'city',
//       },
//       geometry: {
//         type: 'Point',
//         coordinates: [19.5018583, 47.8652887],
//       },
//     },
//   ],
// };

// const suggestions = parsePhotonResponse(response);
// console.log(suggestions);
