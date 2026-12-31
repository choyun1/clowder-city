// @ts-check
// First names for the people in the game, sorted so that a name fits someone's
// gender, age, and background (docs/design/names-and-portraits.md). A background
// is used only to pick a name and a range of looks. The page never says it.
//
// To add a name, put it in a list below. Each list says from which age to which
// age it is used. Sorting is a judgment, not data. A name may be in several
// backgrounds, but it must not be the name of a cat or another animal.

// skin: the first and the last tone in SKIN (people-looks.js). hair: colors
// before gray, with how common each is. texture: how common straight, wavy, and
// coily hair is. eyes: colors, with how common each is. share: how common the
// background is, like a large American city. All of these are guesses.
/** @type {Background[]} */
export const BACKGROUNDS = [
  {
    share: 20,
    skin: [3, 9],
    hair: { '#1f191b': 5, '#2a2023': 4, '#4a3022': 1 },
    texture: [0.03, 0.12, 0.85],
    eyes: { '#3a2418': 6, '#4c2f1c': 4 },
    women: [
      [68, 99, 'Hattie Pearl Thelma Mabel Ruth'],
      [48, 80, 'Gloria Brenda Delores Laverne Lorraine Bernadette Joyce Wanda Rhoda Gladys'],
      [30, 60, 'Latoya Tamika Ebony Tanisha Monique Ramona Patrice'],
      [20, 40, 'Jasmine Imani Shanice Nia Octavia Zora'],
      [20, 32, 'Aaliyah'],
      [20, 99, 'Simone Naomi Jocelyn Sandra'],
    ],
    men: [
      [62, 99, 'Clarence Otis Earl Virgil Percy Moses'],
      [48, 85, 'Vernon Curtis Leonard Franklin Marvin Ronnie Ray'],
      [35, 70, 'Tyrone Jerome Terrence Dwayne Cedric'],
      [20, 52, 'Jamal Darnell Lamar Demetrius Malik'],
      [20, 38, 'Xavier'],
      [20, 99, 'Marcus Isaac Quentin Desmond'],
    ],
  },
  {
    share: 5,
    skin: [5, 9],
    hair: { '#1f191b': 7, '#2a2023': 3 },
    texture: [0, 0.03, 0.97],
    eyes: { '#3a2418': 8, '#4c2f1c': 2 },
    women: [
      [20, 45, 'Zuri Amara'],
      [20, 99, 'Adaeze Esi Fatou Ifeoma Ngozi Yetunde Khadija'],
    ],
    men: [[20, 99, 'Chidi Emeka Kofi Kwame Mamadou Olu Ibrahim Ismail']],
  },
  {
    // Britain, Ireland, Germany, and the Nordic countries
    share: 25,
    skin: [0, 3],
    hair: { '#4a3022': 6, '#6b4327': 7, '#8d5c33': 4, '#cfa55c': 3, '#a34a26': 1 },
    texture: [0.5, 0.44, 0.06],
    eyes: { '#5b86a8': 4, '#6b4a2c': 3, '#6f8a4e': 2, '#7d95a3': 2 },
    women: [
      [
        70,
        99,
        'Ethel Mildred Edith Winifred Muriel Agnes Ida Doris Dot Betty Wilma Norma Henrietta Mabel Florence',
      ],
      [50, 85, 'Barb Sharon Maureen Eileen Marlene Joyce Sandra Helga Birgit Sigrid Ilse Karin'],
      [20, 42, 'Freya Saoirse Orla Wren'],
      [20, 34, 'Florence Violet Ida'],
      [
        20,
        99,
        'Alice Fiona Ingrid Astrid Heidi Gwen Irene Rebecca Ruth June Bea Nuala Siobhán Fern Rosalind Greta Bridget Solveig Sadie',
      ],
    ],
    men: [
      [68, 99, 'Walt Bert Percy Stanley Virgil Earl Hank Otis'],
      [50, 90, 'Howard Clive Leonard Gunnar Vernon Ray Franklin Hal'],
      [20, 42, 'Noah Theo Arlo Gus Otis'],
      [20, 99, 'Neil Vincent Erik Anders Lars Nils Gareth Björn Oscar Cal Eero'],
    ],
  },
  {
    share: 7,
    skin: [0, 4],
    hair: { '#4a3022': 7, '#6b4327': 6, '#8d5c33': 3, '#cfa55c': 2 },
    texture: [0.55, 0.42, 0.03],
    eyes: { '#5b86a8': 4, '#6b4a2c': 4, '#7a8460': 3 },
    women: [
      [52, 99, 'Ludmila Svetlana Irma'],
      [20, 45, 'Dominika Anya Emilia'],
      [
        20,
        99,
        'Olga Tatiana Ekaterina Oksana Marta Petra Nina Nadia Katarzyna Magda Lena Vera Esther Miriam',
      ],
    ],
    men: [
      [52, 99, 'Boris Bogdan Laszlo'],
      [70, 99, 'Abe'],
      [20, 99, 'Ivan Pavel Sergei Dmitri Andrzej Nikolai Igor Zoltán'],
    ],
  },
  {
    // Italy, Greece, France, and Portugal
    share: 7,
    skin: [1, 5],
    hair: { '#2a2023': 5, '#4a3022': 7, '#6b4327': 4, '#8d5c33': 1 },
    texture: [0.35, 0.57, 0.08],
    eyes: { '#6b4a2c': 6, '#4c2f1c': 4, '#7a8460': 2, '#5b86a8': 1 },
    women: [
      [52, 99, 'Rosa Claudette Bernadette'],
      [20, 45, 'Giulia Clémence Anouk Valentina'],
      [20, 99, 'Francesca Eleni Beatriz Alma Simone Sofia Ana Cecilia'],
    ],
    men: [
      [58, 99, 'Umberto Sal Augusto Jacques Benny'],
      [20, 40, 'Theo'],
      [20, 99, 'Bruno Enzo Lorenzo Giorgos Stavros Nuno Antonio'],
    ],
  },
  {
    share: 22,
    skin: [1, 7],
    hair: { '#1f191b': 4, '#2a2023': 6, '#4a3022': 5, '#6b4327': 1 },
    texture: [0.4, 0.45, 0.15],
    eyes: { '#4c2f1c': 6, '#6b4a2c': 4, '#3a2418': 4, '#7a8460': 1 },
    women: [
      [
        52,
        99,
        'Consuelo Dolores Irma Esperanza Soledad Mercedes Juanita Graciela Margarita Bonita Norma Rosa Ramona Yolanda',
      ],
      [20, 36, 'Ximena Camila Valentina'],
      [20, 58, 'Gabriela Marisol Paloma Alejandra'],
      [
        20,
        99,
        'Ana Carmen Lucía Pilar Blanca Cecilia Roxana Beatriz Ines Sofia Guadalupe Lupe Alma',
      ],
    ],
    men: [
      [52, 99, 'Osvaldo Ricardo Arturo Augusto Hector Ruben'],
      [20, 40, 'Mateo Santiago Joaquín'],
      [
        20,
        99,
        'Luis Jorge José Rafael Javier Carlos Diego Eduardo Fernando Manuel Miguel Pedro Raúl Jesús Tomás Antonio Oscar',
      ],
    ],
  },
  {
    // Turkey, Iran, the Arab countries, and Israel
    share: 4,
    skin: [1, 6],
    hair: { '#1f191b': 5, '#2a2023': 6, '#4a3022': 3 },
    texture: [0.3, 0.55, 0.15],
    eyes: { '#4c2f1c': 6, '#3a2418': 4, '#6b4a2c': 3, '#7a8460': 1 },
    women: [
      [45, 99, 'Nasrin'],
      [20, 48, 'Yasmin Elif Yara'],
      [
        20,
        99,
        'Leila Rania Mariam Parisa Fatima Noor Salma Shirin Dalia Zainab Nadia Khadija Aisha Miriam',
      ],
    ],
    men: [
      [42, 99, 'Hussein Babak'],
      [20, 45, 'Eitan Bilal'],
      [
        20,
        99,
        'Hassan Omar Reza Khalid Mehmet Yusuf Tariq Ahmed Amir Farid Ibrahim Ismail Kareem Mohammed Rashid Samir Youssef Yosef',
      ],
    ],
  },
  {
    share: 4,
    skin: [3, 8],
    hair: { '#1f191b': 7, '#2a2023': 4 },
    texture: [0.52, 0.45, 0.03],
    eyes: { '#3a2418': 6, '#4c2f1c': 5 },
    women: [
      [48, 99, 'Geeta Indira Kamala Lakshmi Padma'],
      [20, 48, 'Priya'],
      [20, 99, 'Kavita Deepa Asha Ayesha Sunita Uma Anita Kiran'],
    ],
    men: [
      [45, 99, 'Rajesh'],
      [20, 48, 'Rohan Arjun Nikhil'],
      [20, 28, 'Aarav'],
      [20, 99, 'Vikram Dev Kiran Samir Sanjay'],
    ],
  },
  {
    // China, Korea, Japan, Vietnam, and Hawaii
    share: 6,
    skin: [0, 4],
    hair: { '#1f191b': 7, '#2a2023': 4 },
    texture: [0.85, 0.14, 0.01],
    eyes: { '#2f1e16': 5, '#3a2418': 5, '#4c2f1c': 1 },
    women: [
      [52, 99, 'Fumiko Keiko Chiyo'],
      [20, 55, 'Eun-ji Hye-jin Ayumi Aiko Hana Yuki'],
      [20, 99, 'Mei Lin Xiu Zhen Linh Hoa Phuong Anh Leilani Naomi'],
    ],
    men: [
      [50, 99, 'Hiroshi Tadashi Dae-jung'],
      [20, 32, 'Haruto Min-jun'],
      [20, 99, 'Kenji Akira Jun Wei Chao Jin Seung Duc Thanh Anh'],
    ],
  },
];

/**
 * The names someone could have, for people of that background.
 * @param {Background} background
 * @param {Gender} gender
 * @param {number} age
 */
export const namesFor = (background, gender, age) =>
  background[gender === 'woman' ? 'women' : 'men']
    .filter(([from, to]) => age >= from && age <= to)
    .flatMap(([, , names]) => names.split(' '));

export const ALL_NAMES = new Set(
  BACKGROUNDS.flatMap(({ women, men }) => [...women, ...men]).flatMap(([, , names]) =>
    names.split(' '),
  ),
);
