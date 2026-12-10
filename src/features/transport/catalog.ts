export const loadKinds = {
  "loose": {
    "name": "Loose grain",
    "hi": "खुला अनाज",
    "unit": "tonnes"
  },
  "sacks": {
    "name": "50 kg grain sacks",
    "hi": "50 किलो के अनाज बोरे",
    "unit": "sacks"
  },
  "crates": {
    "name": "25 kg produce crates",
    "hi": "25 किलो की उपज पेटियाँ",
    "unit": "crates"
  },
  "bulky": {
    "name": "Bulky / light crops",
    "hi": "हल्की / अधिक जगह लेने वाली फसल",
    "unit": "kg"
  }
};
export const trucks = [
  {
    "id": "pickup",
    "name": "Light Commercial",
    "sub": "LCV / Pickup",
    "volume": "9,000–17,000 L",
    "payload": "1.5–3.5 t",
    "rows": {
      "loose": [
        "1.5–3.5 tonnes",
        "~1,900–4,500 L used",
        3.5
      ],
      "sacks": [
        "30–70 sacks",
        "50 kg per sack",
        70
      ],
      "crates": [
        "60–140 crates",
        "~25 kg per crate",
        140
      ],
      "bulky": [
        "800–1,500 kg",
        "Fills full volume",
        1500
      ]
    }
  },
  {
    "id": "rigid",
    "name": "Medium Rigid Truck",
    "sub": "6-Wheeler",
    "volume": "15,000–40,000 L",
    "payload": "3.5–10 t",
    "rows": {
      "loose": [
        "3.5–10 tonnes",
        "~4,500–13,000 L used",
        10
      ],
      "sacks": [
        "70–200 sacks",
        "50 kg per sack",
        200
      ],
      "crates": [
        "140–400 crates",
        "~25 kg per crate",
        400
      ],
      "bulky": [
        "1.5–4 tonnes",
        "Fills full volume",
        4000
      ]
    }
  },
  {
    "id": "heavy",
    "name": "Heavy Multi-Axle",
    "sub": "10–12 Wheeler",
    "volume": "30,000–55,000 L",
    "payload": "15–30 t",
    "rows": {
      "loose": [
        "15–30 tonnes",
        "~19,000–38,000 L used",
        30
      ],
      "sacks": [
        "300–600 sacks",
        "50 kg per sack",
        600
      ],
      "crates": [
        "600–1,200 crates",
        "~25 kg per crate",
        1200
      ],
      "bulky": [
        "3–6 tonnes",
        "Fills full volume",
        6000
      ]
    }
  },
  {
    "id": "hopper",
    "name": "Standard Grain Hopper",
    "sub": "Semi · loose bulk only",
    "volume": "32,000–42,000 L",
    "payload": "25–30 t",
    "rows": {
      "loose": [
        "25–30 tonnes",
        "~900–1,150 bushels",
        30
      ]
    }
  },
  {
    "id": "semi",
    "name": "Full Semi-Trailer",
    "sub": "Articulated Van",
    "volume": "60,000–90,000+ L",
    "payload": "20–28 t",
    "rows": {
      "sacks": [
        "400–560 sacks",
        "On pallets · 20–28 tonnes bagged grain",
        560
      ],
      "crates": [
        "800–1,100 crates",
        "20–26 standard pallets",
        1100
      ],
      "bulky": [
        "6–10 tonnes",
        "Fills full volume",
        10000
      ]
    }
  }
];
