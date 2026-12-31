// @ts-check
// First names for the people in the game, sorted so that a name fits someone's
// gender, age, and background (docs/design/names-and-portraits.md). A background
// is used only to pick a name and a range of looks. The page never says it.
//
// 341 came from the simulator's list. Many of the rest
// are from the lists of common names that the design note cites. To add a name, put it in a list below. Each list says from which age to which
// age it is used. Sorting is a judgment, not data. A name may be in several
// backgrounds, but it must not be the name of a cat or another animal.

// skin: the first and the last tone in SKIN (people-looks.js). hair: colors
// before gray, with how common each is. texture: how common straight, wavy, and
// coily hair is. eyes: colors, with how common each is. share: how common the
// background is, like a large American city. All of these are guesses.
// The names that were given most often in the United States in the 1940s, 1960s,
// 1970s, 1980s, and 1990s, for people who are now about as old as that makes
// them (namecensus.com, from the counts of the Social Security Administration).
// Names that stayed common for long are in the last list.
/** @type {Background['women']} */
const COMMON_WOMEN = [
    [
      68,
      99,
      'Barbara Judith Betty Carolyn Shirley Judy Dorothy Janice Joan Virginia Marilyn Beverly Phyllis Peggy Doris Lois Connie',
    ],
    [
      50,
      80,
      'Linda Susan Karen Donna Deborah Debra Cheryl Diane Pamela Brenda Cynthia Janet Kathy Cindy Sharon Rhonda Denise Teresa Lori Robin Carol',
    ],
    [
      40,
      64,
      'Lisa Kimberly Michelle Tammy Tina Dawn Tracy Wendy Stacy Tonya Carrie Heather Shannon Monica Tara Julie Amy Angela Christine Kelly',
    ],
    [
      28,
      48,
      'Jennifer Jessica Amanda Ashley Stephanie Melissa Nicole Tiffany Amber Megan Crystal Danielle Erin April Lindsey Courtney Vanessa Alicia Kristen Erica',
    ],
    [
      20,
      36,
      'Emily Samantha Taylor Hannah Kayla Alexis Alyssa Brianna Morgan Madison Kelsey Abigail Haley Olivia',
    ],
    [20, 99, 'Mary Elizabeth Sarah Laura Rachel Katherine Anna'],
  ],
  /** @type {Background['men']} */
  COMMON_MEN = [
    [
      66,
      99,
      'Donald Larry Gerald Harold Lawrence Walter Arthur Henry Eugene Albert Roy Ralph Willie Johnny Jimmy Bobby',
    ],
    [
      50,
      85,
      'Dennis Roger Bruce Terry Randy Jerry Douglas Ronald Wayne Kenneth Raymond Rodney Frank George Craig',
    ],
    [38, 66, 'Jeffrey Todd Scott Keith Gregory Timothy Chad Shawn Bryan Brian Sean Mark Steven'],
    [
      28,
      48,
      'Jason Joshua Justin Brandon Ryan Jeremy Travis Dustin Derek Kyle Nathan Adam Aaron Jesse Jonathan Nicholas',
    ],
    [20, 36, 'Tyler Jacob Zachary Austin Cody Jordan Dylan Cameron Christian Alexander'],
    [
      20,
      99,
      'Michael David James John Robert William Joseph Charles Thomas Daniel Matthew Christopher Anthony Andrew Eric Edward Richard Stephen Paul Peter Patrick Benjamin Samuel',
    ],
  ];
/** @type {Background[]} */
export const BACKGROUNDS = [
  {
    share: 20,
    skin: [3, 9],
    hair: { '#1f191b': 5, '#2a2023': 4, '#4a3022': 1 },
    texture: [0.03, 0.12, 0.85],
    eyes: { '#3a2418': 6, '#4c2f1c': 4 },
    women: [
      ...COMMON_WOMEN,
      [48, 99, 'Earnestine Bernice Ernestine Lucille Odessa Vernell Willa'],
      [
        35,
        60,
        'Lashonda Latasha Yolanda Chantal Keisha Shameka Tamara Rochelle Yvette Nichelle Sheila',
      ],
      [20, 40, 'Shanae Ashanti Kiara Tiana Deja Sade Aniyah Shardae Latrice'],
      [20, 99, 'Angela Charlene Regina Vivian Alicia Celeste Delphine'],

      [68, 99, 'Hattie Pearl Thelma Mabel Ruth'],
      [48, 80, 'Gloria Brenda Delores Laverne Lorraine Bernadette Joyce Wanda Rhoda Gladys'],
      [30, 60, 'Latoya Tamika Ebony Tanisha Monique Ramona Patrice'],
      [20, 40, 'Jasmine Imani Shanice Nia Octavia Zora'],
      [20, 32, 'Aaliyah'],
      [20, 99, 'Simone Naomi Jocelyn Sandra'],
    ],
    men: [
      ...COMMON_MEN,
      [62, 99, 'Booker Roosevelt Cleveland Alonzo Lonnie'],
      [35, 70, 'Andre Antoine Maurice Darryl Carlton Byron Wendell Clifton'],
      [
        20,
        48,
        'DeAndre Tyrell Terrell Jermaine Deshawn Kendrick Marquise Antwan DaShawn Rayvon Trevon Isaiah Elijah',
      ],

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
      [
        20,
        99,
        'Blessing Grace Joy Patience Aminata Mariama Awa Khady Coumba Hawa Amina Halima Habiba Abena Akosua Chioma Folake',
      ],
      [25, 99, 'Marie Esther Comfort Mercy Beatrice'],

      [20, 45, 'Zuri Amara'],
      [20, 99, 'Adaeze Esi Fatou Ifeoma Ngozi Yetunde Khadija'],
    ],
    men: [
      [
        20,
        99,
        'Emmanuel Samuel Solomon Moussa Oumar Souleymane Ousmane Cheikh Amadou Abdoulaye Musa Usman Sunday Kwabena Tunde Segun Obinna Abdi',
      ],
      [20, 99, 'Chidi Emeka Kofi Kwame Mamadou Olu Ibrahim Ismail'],
    ],
  },
  {
    // Britain, Ireland, Germany, and the Nordic countries
    share: 25,
    skin: [0, 3],
    hair: { '#4a3022': 6, '#6b4327': 7, '#8d5c33': 4, '#cfa55c': 3, '#a34a26': 1 },
    texture: [0.5, 0.44, 0.06],
    eyes: { '#5b86a8': 4, '#6b4a2c': 3, '#6f8a4e': 2, '#7d95a3': 2 },
    women: [
      ...COMMON_WOMEN,
      [20, 42, 'Isla Millie Elsa Emma Lily Sophie Maeve'],
      [45, 90, 'Noreen Deirdre Gretchen Ursula Gudrun'],
      [
        20,
        99,
        'Margaret Kathleen Eleanor Clara Nora Louise Hanna Johanna Frida Hedda Moira Sheila',
      ],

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
      ...COMMON_MEN,
      [45, 90, 'Klaus Dieter Jürgen Heinz Rolf'],
      [20, 42, 'Finn Liam Owen Ethan Connor Lukas Logan'],
      [20, 99, 'Ian Graham Declan Brendan Kieran Stefan Magnus Henrik Simon Alasdair'],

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
      [20, 45, 'Zofia Maja Zuzanna Polina Kateryna Alisa Daria Yulia'],
      [45, 99, 'Galina Larisa Lyudmila Halina Jadwiga Zdenka'],
      [20, 99, 'Anna Maria Anastasia Aleksandra Viktoria Hanna Julia Alicja Ioana Sofia Barbara'],

      [52, 99, 'Ludmila Svetlana Irma'],
      [20, 45, 'Dominika Anya Emilia'],
      [
        20,
        99,
        'Olga Tatiana Ekaterina Oksana Marta Petra Nina Nadia Katarzyna Magda Lena Vera Esther Miriam',
      ],
    ],
    men: [
      [20, 45, 'Artem Maksym Danylo Kacper Filip'],
      [45, 99, 'Gennady Vladimir Stanislav Zbigniew'],
      [
        20,
        99,
        'Oleksandr Bohdan Dmytro Mikhail Alexei Tomasz Marek Piotr Jakub Milan Viktor Andrei Peter',
      ],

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
      [20, 45, 'Aurora Ginevra Chiara Matilde Leonor Ambre Camille'],
      [45, 99, 'Concetta Antoinette Lucia Vasiliki Filomena Jacqueline Carmela'],
      [
        20,
        99,
        'Maria Anna Ioanna Konstantina Dimitra Anastasia Louise Rose Alice Carolina Marie Nathalie Beatrice Elena Paola Teresa',
      ],

      [52, 99, 'Rosa Claudette Bernadette'],
      [20, 45, 'Giulia Clémence Anouk Valentina'],
      [20, 99, 'Francesca Eleni Beatriz Alma Simone Sofia Ana Cecilia'],
    ],
    men: [
      [20, 45, 'Luca Matteo Hugo Gabriel Tiago'],
      [45, 99, 'Salvatore Vito Carmine Rocco Gérard Spiros'],
      [
        20,
        99,
        'Marco Giovanni Paolo Nikos Kostas Dimitris Yannis Pierre Louis João Rui Vincent Anthony Joseph Dominic Frank Michel',
      ],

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
        20,
        40,
        'Valeria Renata Julieta Daniela Fernanda Andrea Natalia Mariana Isabella Vanessa Jessica',
      ],
      [45, 99, 'Caridad Odalys Socorro Teresa Rosario Mirta Leticia Silvia Yolanda'],
      [
        20,
        99,
        'María Isabel Elena Catalina Luciana Martina Victoria Tania Yadira Milagros Maritza Veronica Adriana Claudia Patricia Sandra Monica Diana Laura Angela',
      ],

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
      [20, 42, 'Sebastián Nicolás Emiliano Gael Leonardo Alexis Brian Christian Cristian'],
      [45, 99, 'Gilberto Rodolfo Ernesto Ramón Alfredo Armando Rigoberto Efraín'],
      [
        20,
        99,
        'Roberto Alejandro Felipe Julián Gabriel Daniel Vicente Juan Francisco Andrés Marco Sergio César Víctor Julio Enrique Mario David Samuel Ángel Adrián Iván',
      ],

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
      [
        20,
        99,
        'Karima Samira Huda Layla Reem Maha Sahar Farida Mona Rana Zahra Fatemeh Zeynep Emine Hatice Meryem Ayşe Yael Tamar Noa Amal Maryam',
      ],

      [45, 99, 'Nasrin'],
      [20, 48, 'Yasmin Elif Yara'],
      [
        20,
        99,
        'Leila Rania Mariam Parisa Fatima Noor Salma Shirin Dalia Zainab Nadia Khadija Aisha Miriam',
      ],
    ],
    men: [
      [
        20,
        99,
        'Mahmoud Mustafa Khaled Hamza Rachid Ali Hossein Ariel David Uri Osman Hasan Ahmet Elie George Charbel Navid Farhad Murad Ayoub Karim',
      ],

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
      [20, 45, 'Aditi Kiara Neha Pooja Shreya Divya Anjali'],
      [45, 99, 'Usha Sushila Shanti Meena Rekha'],
      [20, 99, 'Fatima Farzana Farah Zainab Sana Lata Nisha Radha Meera Rukhsana Shabnam'],

      [48, 99, 'Geeta Indira Kamala Lakshmi Padma'],
      [20, 48, 'Priya'],
      [20, 99, 'Kavita Deepa Asha Ayesha Sunita Uma Anita Kiran'],
    ],
    men: [
      [20, 45, 'Dhruv Kabir Rahul Farhan Varun Aditya'],
      [45, 99, 'Ashok Suresh Ramesh Mahesh Anil'],
      [
        20,
        99,
        'Arif Asif Salman Imran Krishna Rahim Omar Bilal Usman Ali Ravi Amit Sunil Manoj Zahid Nasir Prakash',
      ],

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
      [20, 45, 'Grace Tiffany Vivian Jenny Michelle Ji-woo Seo-yeon Mio Aoi Sakura Hina'],
      [45, 99, 'Shu-fen Mei-ling Shu-hui Yoshiko Kazuko Young-ja Kyung-sook'],
      [
        20,
        99,
        'Ya-ting Li-hua Hui Trang Thao Ngoc Lan Thuy Nguyet Min-ji Soo-jin Mi-kyung Jing Yan Ling Amy Christine Helen Kalani',
      ],

      [52, 99, 'Fumiko Keiko Chiyo'],
      [20, 55, 'Eun-ji Hye-jin Ayumi Aiko Hana Yuki'],
      [20, 99, 'Mei Lin Xiu Zhen Linh Hoa Phuong Anh Leilani Naomi'],
    ],
    men: [
      [20, 42, 'Ren Sora Minato Ji-ho Do-yoon Seo-jun Jason Brandon'],
      [45, 99, 'Chih-ming Wen-hsiung Young-soo Noboru Sung-ho'],
      [
        20,
        99,
        'Tuan Hung Nam Huy Long Hai Hieu Son Hoang Duy Minh Chih-wei Chia-hao Ming Hao Feng Takeshi Daisuke Sang-woo Hyun-woo Daniel David Andrew Keoni',
      ],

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
export const namesFor = (background, gender, age) => [
  ...new Set(
    // a name in two lists is no more common for it
    background[gender === 'woman' ? 'women' : 'men']
      .filter(([from, to]) => age >= from && age <= to)
      .flatMap(([, , names]) => names.split(' ')),
  ),
];

export const ALL_NAMES = new Set(
  BACKGROUNDS.flatMap(({ women, men }) => [...women, ...men]).flatMap(([, , names]) =>
    names.split(' '),
  ),
);
