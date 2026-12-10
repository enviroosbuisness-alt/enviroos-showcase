// Crop reference values carried over from the original EnviroOS catalog.
export const crops = [
  {
    "id": "bajra",
    "name_en": "Bajra",
    "name_hi": "बाजरा",
    "phMin": 5.5,
    "phMax": 8,
    "moistureLow": 15,
    "moistureGood": 25,
    "heatWatch": 36
  },
  {
    "id": "wheat",
    "name_en": "Wheat",
    "name_hi": "गेहूं",
    "phMin": 6,
    "phMax": 7.8,
    "moistureLow": 20,
    "moistureGood": 30,
    "heatWatch": 26
  },
  {
    "id": "rice",
    "name_en": "Rice",
    "name_hi": "धान",
    "phMin": 5.5,
    "phMax": 7,
    "moistureLow": 35,
    "moistureGood": 50,
    "heatWatch": 33
  },
  {
    "id": "maize",
    "name_en": "Maize",
    "name_hi": "मक्का",
    "phMin": 5.8,
    "phMax": 7.5,
    "moistureLow": 22,
    "moistureGood": 32,
    "heatWatch": 33
  },
  {
    "id": "cotton",
    "name_en": "Cotton",
    "name_hi": "कपास",
    "phMin": 5.8,
    "phMax": 8,
    "moistureLow": 22,
    "moistureGood": 32,
    "heatWatch": 34
  },
  {
    "id": "tomato",
    "name_en": "Tomato",
    "name_hi": "टमाटर",
    "phMin": 6,
    "phMax": 7,
    "moistureLow": 22,
    "moistureGood": 30,
    "heatWatch": 30
  },
  {
    "id": "onion",
    "name_en": "Onion",
    "name_hi": "प्याज",
    "phMin": 6,
    "phMax": 7.2,
    "moistureLow": 24,
    "moistureGood": 32,
    "heatWatch": 30
  },
  {
    "id": "chilli",
    "name_en": "Chilli",
    "name_hi": "मिर्च",
    "phMin": 6,
    "phMax": 7.2,
    "moistureLow": 20,
    "moistureGood": 30,
    "heatWatch": 31
  },
  {
    "id": "soybean",
    "name_en": "Soybean",
    "name_hi": "सोयाबीन",
    "phMin": 6,
    "phMax": 7.2,
    "moistureLow": 24,
    "moistureGood": 32,
    "heatWatch": 31
  },
  {
    "id": "potato",
    "name_en": "Potato",
    "name_hi": "आलू",
    "phMin": 5.2,
    "phMax": 6.8,
    "moistureLow": 25,
    "moistureGood": 34,
    "heatWatch": 24
  },
  {
    "id": "grapes",
    "name_en": "Grapes",
    "name_hi": "अंगूर",
    "phMin": 6,
    "phMax": 7.5,
    "moistureLow": 18,
    "moistureGood": 28,
    "heatWatch": 34
  },
  {
    "id": "olives",
    "name_en": "Olives",
    "name_hi": "जैतून",
    "phMin": 6.5,
    "phMax": 8.5,
    "moistureLow": 16,
    "moistureGood": 26,
    "heatWatch": 36
  }
] as const;

export type Crop = typeof crops[number];

export function findCrop(name: string) {
  const normalized = name.trim().normalize('NFC').toLowerCase();
  return crops.find(crop => [crop.id, crop.name_en, crop.name_hi]
    .some(label => label.normalize('NFC').toLowerCase() === normalized));
}
