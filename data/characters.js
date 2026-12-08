// =====================================================================
//  Base de datos de personajes – modo Classic
// ---------------------------------------------------------------------
//  Cada fila:
//  [nombre, epíteto, género, afiliación, tipoFruta, haki, recompensa,
//   altura_cm, origen, arcoIndex, revisar?]
//
//  - género:     "M" | "F"
//  - tipoFruta:  "Paramecia" | "Zoan" | "Logia" | "Ninguna"
//  - haki:       letras O (Observación), A (Armadura), R (Rey). "" = ninguno
//  - recompensa: número en berries (0 = sin recompensa / desconocida)
//  - origen:     "East Blue" | "West Blue" | "North Blue" | "South Blue" |
//                "Grand Line" | "Calm Belt" | "Red Line" | "Islas del Cielo" |
//                "Zou" | "Wano" | "Desconocido"
//                (mismas categorías que onepiecedle; el Nuevo Mundo cuenta
//                como Grand Line)
//  - SMILE (frutas artificiales, incluso fallidas) cuentan como "Zoan".
//  - arcoIndex:  índice en ARCS (arco de primera aparición)
//  - opciones:   objeto opcional al final de la fila:
//                  { desde: "AAAA-MM-DD" }    -> puede ser personaje del día desde esa fecha
//                  { retirado: "AAAA-MM-DD" } -> deja de salir y de aparecer desde esa fecha
//  - revisar:    1 = dato generado con baja certeza (altura u otro campo).
//                Revisa estos antes de publicar. Puedes listarlos con
//                CHARACTERS.filter(c => c.review) en la consola.
//
//  ⚠️ CALENDARIO DE PERSONAJES DEL DÍA (importante una vez publicado):
//  - Para AGREGAR un personaje (o activar uno comentado), ponle una fecha
//    futura: ["Nombre", ..., 12, { desde: "2027-01-15" }]. Así no cambia el
//    personaje de hoy ni el de días anteriores. Sin "desde", cuenta desde el
//    día 0 y puede alterar el calendario.
//  - Para QUITAR un personaje que ya estuvo publicado, no lo borres ni lo
//    comentes: agrégale { retirado: "AAAA-MM-DD" } con una fecha futura.
//  - No cambies el NOMBRE de un personaje publicado: el nombre es su
//    identificador (para el calendario y el progreso guardado).
//  - El orden de las filas no importa.
// =====================================================================

window.ARCS = [
  "Romance Dawn",        // 0
  "Romance Dawn",        // 1
  "Orange Town",         // 2
  "Syrup Village",       // 3
  "Baratie",             // 4
  "Arlong Park",         // 5
  "Loguetown",           // 6
  "Reverse Mountain",    // 7
  "Whisky Peak",         // 8
  "Little Garden",       // 9
  "Drum Island",         // 10
  "Alabasta",            // 11
  "Jaya",                // 12
  "Skypiea",             // 13
  "Long Ring Long Land", // 14
  "Water 7",             // 15
  "Enies Lobby",         // 16
  "Post-Enies Lobby",    // 17
  "Thriller Bark",       // 18
  "Sabaody",             // 19
  "Amazon Lily",         // 20
  "Impel Down",          // 21
  "Marineford",          // 22
  "Post-Guerra",         // 23
  "Regreso a Sabaody",   // 24
  "Isla Gyojin",         // 25
  "Punk Hazard",         // 26
  "Dressrosa",           // 27
  "Zou",                 // 28
  "Whole Cake Island",   // 29
  "Levely",              // 30
  "Wano",                // 31
  "Egghead",             // 32
  "Elbaph",              // 33
];

(function () {
  const SH = "Piratas de Sombrero de Paja";
  const MA = "Marina";
  const GM = "Gobierno Mundial";
  const CP0 = "CP0";
  const CP9 = "CP9";
  const RV = "Ejército Revolucionario";
  const BB = "Piratas de Barbanegra";
  const WB = "Piratas de Barbablanca";
  const BM = "Piratas de Big Mom";
  const BS = "Piratas de las Bestias";
  const RH = "Piratas del Pelirrojo";
  const CG = "Cross Guild";
  const BW = "Baroque Works";
  const DQ = "Familia Donquixote";
  const GF = "Gran Flota de Sombrero de Paja";
  const KZ = "Familia Kozuki";
  const MK = "Minks";
  const RG = "Piratas de Roger";
  const CV = "Civil";
  const P = "Paramecia", Z = "Zoan", L = "Logia", N = "Ninguna";
  const EB = "East Blue", WBL = "West Blue", NB = "North Blue", SB = "South Blue";
  const GL = "Grand Line", RL = "Red Line", CB = "Calm Belt", UK = "Desconocido";
  const SK = "Islas del Cielo", ZO = "Zou", WA = "Wano";

  // Las filas comentadas con "//" son personajes pendientes (sin imagen o con
  // datos por confirmar). Para activarlos, quita el "//" del inicio de la línea.
  const rows = [
    // ---------------- Sombrero de Paja ----------------
    ["Monkey D. Luffy", "Sombrero de Paja", "M", SH, Z, "OAR", 3000000000, 174, EB, 1],
    ["Roronoa Zoro", "Cazador de Piratas", "M", SH, N, "OAR", 1111000000, 181, EB, 1],
    ["Nami", "Gata Ladrona", "F", SH, N, "", 366000000, 170, EB, 2],
    ["Usopp", "Dios Usopp", "M", SH, N, "O", 500000000, 174, EB, 3],
    ["Sanji", "Pierna Negra", "M", SH, N, "OA", 1032000000, 180, NB, 4],
    ["Tony Tony Chopper", "Amante del algodón de azúcar", "M", SH, Z, "", 1000, 90, GL, 10],
    ["Nico Robin", "Niña Demonio", "F", SH, P, "", 930000000, 188, WBL, 8],
    ["Franky", "Cyborg", "M", SH, N, "", 394000000, 240, SB, 15],
    ["Brook", "Rey del Alma", "M", SH, P, "", 383000000, 277, WBL, 18],
    ["Jinbe", "Caballero del Mar", "M", SH, N, "OA", 1100000000, 301, GL, 21],

    // ---------------- Leyendas / Roger ----------------
    ["Gol D. Roger", "Rey de los Piratas", "M", RG, N, "OAR", 5564800000, 274, EB, 1],
    ["Silvers Rayleigh", "Rey Oscuro", "M", RG, N, "OAR", 0, 188, UK, 19],
    ["Scopper Gaban", "", "M", RG, N, "OAR", 0, 240, UK, 31, 1, { desde: "2026-12-09" }],
    ["Kozuki Oden", "", "M", KZ, N, "OAR", 0, 382, WA, 31],
    ["Kozuki Toki", "", "F", KZ, P, "", 0, 190, UK, 31],
    // ["Rocks D. Xebec", "", "M", "Piratas Rocks", N, "AR", 0, 435, WBL, 31],
    ["Edward Newgate", "Barbablanca", "M", WB, P, "OAR", 5046000000, 666, GL, 12],

    // ---------------- Barbablanca ----------------
    ["Portgas D. Ace", "Puño de Fuego", "M", WB, L, "OAR", 550000000, 185, SB, 11],
    ["Marco", "el Fénix", "M", WB, Z, "OA", 1374000000, 203, GL, 17],
    ["Jozu", "Diamante", "M", WB, P, "OA", 0, 503, WBL, 12],
    // ["Vista", "Espadas Floridas", "M", WB, N, "OA", 0, 328, NB, 22],
    // ["Thatch", "", "M", WB, N, "", 0, 205, NB, 17, 1],
    // ["Izo", "", "M", KZ, N, "OA", 0, 192, WA, 22],
    // ["Squard", "Remolino", "M", "Piratas de Squard", N, "", 210000000, 228, GL, 22],
    ["Edward Weevil", "", "M", "Piratas de Weevil", N, "OA", 480000000, 680, GL, 28, 1, { desde: "2026-12-09" }],
    // ["Whitey Bay", "Bruja de Hielo", "F", "Piratas de Whitey Bay", N, "", 0, 190, UK, 22, 1],

    // ---------------- Pelirrojo ----------------
    ["Shanks", "el Pelirrojo", "M", RH, N, "OAR", 4048900000, 199, WBL, 1],
    ["Benn Beckman", "", "M", RH, N, "A", 0, 206, NB, 1],
    ["Lucky Roux", "", "M", RH, N, "A", 0, 241, SB, 1],
    ["Yasopp", "", "M", RH, N, "O", 0, 183, EB, 1],

    // ---------------- Barbanegra ----------------
    ["Marshall D. Teach", "Barbanegra", "M", BB, L, "OA", 3996000000, 344, UK, 12],
    ["Kuzan", "Aokiji", "M", BB, L, "OA", 0, 298, SB, 14],
    ["Jesus Burgess", "Campeón", "M", BB, P, "OA", 20000000, 355, GL, 12],
    ["Van Augur", "Supersónico", "M", BB, P, "", 64000000, 340, EB, 12],
    ["Lafitte", "Demonio", "M", BB, N, "", 42200000, 340, WBL, 12],
    ["Doc Q", "Sickman", "M", BB, P, "", 72000000, 342, NB, 12],
    ["Shiryu", "de la Lluvia", "M", BB, P, "A", 0, 340, GL, 21],
    ["Catarina Devon", "", "F", BB, Z, "", 0, 361, SB, 22],
    ["San Juan Wolf", "", "M", BB, P, "", 0, 18000, WBL, 22],

    // ---------------- Big Mom ----------------
    ["Charlotte Linlin", "Big Mom", "F", BM, P, "OAR", 4388000000, 880, UK, 25],
    ["Charlotte Katakuri", "", "M", BM, P, "OAR", 1057000000, 509, GL, 29],
    ["Charlotte Smoothie", "", "F", BM, P, "OA", 932000000, 464, GL, 29],
    ["Charlotte Cracker", "Mil Brazos", "M", BM, P, "OA", 860000000, 307, GL, 29],
    ["Charlotte Perospero", "", "M", BM, P, "OA", 700000000, 333, GL, 29],
    ["Charlotte Oven", "", "M", BM, P, "OA", 300000000, 492, GL, 29],
    ["Charlotte Daifuku", "", "M", BM, P, "OA", 300000000, 489, GL, 29],
    ["Charlotte Pudding", "", "F", BM, P, "", 0, 166, GL, 29],
    ["Charlotte Brûlée", "", "F", BM, P, "", 0, 350, GL, 29],
    ["Charlotte Chiffon", "", "F", "Piratas Fire Tank", N, "", 0, 215, GL, 29],
    ["Pekoms", "", "M", BM, Z, "OA", 330000000, 232, UK, 25],
    ["Tamago", "Barón", "M", BM, Z, "OA", 429000000, 301, GL, 25],
    ["Capone Bege", "Gang", "M", "Piratas Fire Tank", P, "", 350000000, 166, WBL, 19],

    // ---------------- Bestias ----------------
    ["Kaido", "Rey de las Bestias", "M", BS, Z, "OAR", 4611100000, 710, GL, 27],
    ["King", "Incendio", "M", BS, Z, "OA", 1390000000, 613, GL, 31],
    ["Queen", "Plaga", "M", BS, Z, "OA", 1320000000, 612, GL, 31],
    ["Jack", "Sequía", "M", BS, Z, "OA", 1000000000, 830, GL, 27],
    ["Ulti", "", "F", BS, Z, "OA", 400000000, 173, GL, 31],
    ["Page One", "", "M", BS, Z, "OA", 290000000, 171, GL, 31],
    ["Who's-Who", "", "M", BS, Z, "OA", 546000000, 336, NB, 31],
    ["Black Maria", "", "F", BS, Z, "OA", 480000000, 820, WA, 31],
    ["Sasaki", "", "M", BS, Z, "OA", 472000000, 318, GL, 31],
    ["X Drake", "Bandera Roja", "M", MA, Z, "OA", 222000000, 233, NB, 19],
    ["Basil Hawkins", "Mago", "M", "Piratas Hawkins", P, "OA", 320000000, 210, NB, 19],
    ["Scratchmen Apoo", "Rugido del Mar", "M", "Piratas On Air", P, "OA", 350000000, 256, GL, 19],
    ["Kurozumi Orochi", "Shogun", "M", "Familia Kurozumi", Z, "", 0, 350, WA, 31],
    ["Kurozumi Kanjuro", "", "M", "Familia Kurozumi", P, "OA", 0, 347, WA, 27],

    // ---------------- Cross Guild / ex-Shichibukai ----------------
    ["Buggy", "el Payaso", "M", CG, P, "", 3189000000, 192, UK, 2],
    ["Dracule Mihawk", "Ojos de Halcón", "M", CG, N, "OA", 3590000000, 198, UK, 4],
    ["Crocodile", "Sir Crocodile", "M", CG, L, "OA", 1965000000, 253, UK, 11],
    ["Galdino", "Mr. 3", "M", CG, P, "", 24000000, 179, SB, 9],
    ["Daz Bones", "Mr. 1", "M", CG, P, "", 75000000, 212, WBL, 11],
    ["Alvida", "", "F", CG, P, "", 5000000, 198, EB, 1],
    ["Cabaji", "el Acróbata", "M", CG, N, "", 0, 208, EB, 2],
    ["Mohji", "Domador de Bestias", "M", CG, N, "", 0, 197, EB, 2],
    ["Donquixote Doflamingo", "Demonio Celestial", "M", DQ, P, "OAR", 340000000, 305, RL, 12],
    ["Boa Hancock", "Emperatriz Pirata", "F", "Piratas Kuja", P, "OAR", 1659000000, 191, CB, 20],
    ["Bartholomew Kuma", "el Tirano", "M", RV, P, "", 296000000, 689, SB, 12],
    ["Gecko Moria", "", "M", "Piratas Thriller Bark", P, "", 320000000, 692, WBL, 18],
    ["Trafalgar D. Water Law", "Cirujano de la Muerte", "M", "Piratas Heart", P, "OA", 3000000000, 191, NB, 19],

    // ---------------- Peor Generación / otros piratas ----------------
    ["Eustass Kid", "Capitán", "M", "Piratas Kid", P, "OAR", 3000000000, 205, SB, 19],
    ["Killer", "Soldado de la Masacre", "M", "Piratas Kid", Z, "OA", 200000000, 195, SB, 19],
    ["Jewelry Bonney", "Gran Comilona", "F", "Piratas Bonney", P, "", 320000000, 174, SB, 19],
    ["Urouge", "Monje Loco", "M", "Piratas del Monje Caído", P, "", 108000000, 388, SK, 19],
    ["Bepo", "", "M", "Piratas Heart", N, "", 500, 240, ZO, 19],
    ["Penguin", "", "M", "Piratas Heart", N, "", 0, 178, NB, 19, 1, { desde: "2026-12-09" }],
    // ["Shachi", "", "M", "Piratas Heart", N, "", 0, 177, NB, 19, 1],
    ["Bellamy", "la Hiena", "M", "Ninguna", P, "OA", 195000000, 240, NB, 12],
    ["Foxy", "Zorro Plateado", "M", "Piratas Foxy", P, "", 24000000, 180, SB, 14],
    ["Kuro", "de las Cien Estrategias", "M", "Piratas del Gato Negro", N, "", 16000000, 223, EB, 3],
    ["Don Krieg", "", "M", "Piratas Krieg", N, "", 17000000, 243, EB, 4],
    ["Gin", "el Demonio", "M", "Piratas Krieg", N, "", 12000000, 186, EB, 4],
    ["Arlong", "Nariz de Sierra", "M", "Piratas Arlong", N, "", 20000000, 263, GL, 5],
    ["Hatchan", "", "M", "Takoyaki 8", N, "", 8000000, 220, UK, 5],
    ["Kuroobi", "", "M", "Piratas Arlong", N, "", 0, 252, GL, 5],
    // ["Fisher Tiger", "", "M", "Piratas del Sol", N, "", 230000000, 520, GL, 20, 1],
    ["Hody Jones", "", "M", "Nuevos Piratas Gyojin", N, "", 0, 331, GL, 25],
    ["Vander Decken IX", "", "M", "Piratas del Holandés Volador", P, "", 0, 352, GL, 25],
    ["Caribou", "", "M", "Piratas Caribou", L, "", 210000000, 228, NB, 24],
    ["Wapol", "", "M", "Ninguna", P, "", 0, 207, GL, 10],
    ["Absalom", "", "M", "Piratas Thriller Bark", P, "", 0, 195, WBL, 18],
    ["Perona", "Princesa Fantasma", "F", "Piratas Thriller Bark", P, "", 0, 160, WBL, 18],
    ["Hogback", "", "M", "Piratas Thriller Bark", N, "", 0, 223, WBL, 18],

    // ---------------- Marina ----------------
    ["Monkey D. Garp", "el Héroe", "M", MA, N, "OAR", 0, 287, EB, 17],
    ["Sengoku", "el Buda", "M", MA, Z, "OAR", 0, 278, SB, 12],
    ["Sakazuki", "Akainu", "M", MA, L, "OA", 0, 306, NB, 16],
    ["Borsalino", "Kizaru", "M", MA, L, "OA", 0, 302, NB, 19],
    ["Issho", "Fujitora", "M", MA, P, "OA", 0, 270, UK, 27],
    ["Aramaki", "Ryokugyu", "M", MA, L, "OA", 0, 308, SB, 30],
    ["Smoker", "Cazador Blanco", "M", MA, L, "OA", 0, 209, UK, 6],
    ["Tashigi", "", "F", MA, N, "", 0, 170, UK, 6],
    ["Koby", "el Héroe", "M", MA, N, "OA", 0, 167, EB, 1],
    ["Helmeppo", "", "M", MA, N, "A", 0, 179, UK, 1],
    ["Tsuru", "", "F", MA, P, "OA", 0, 204, NB, 12],
    ["Hina", "Jaula Negra", "F", MA, P, "", 0, 181, WBL, 11],
    ["Momonga", "", "M", MA, N, "OA", 0, 251, GL, 16],
    ["Sentomaru", "", "M", GM, N, "OA", 0, 279, GL, 19],
    ["Bell-mère", "", "F", MA, N, "", 0, 186, EB, 5],
    ["Morgan", "Mano de Hacha", "M", MA, N, "", 0, 285, UK, 1],
    ["Fullbody", "", "M", MA, N, "", 0, 184, NB, 4],
    ["Jango", "", "M", MA, N, "", 0, 207, EB, 3],
    // ["Kong", "", "M", GM, N, "", 0, 320, UK, 17, 1],
    // ["Prince Grus", "", "M", MA, P, "OA", 0, 205, WBL, 31, 1],

    // ---------------- Gobierno Mundial / CP ----------------
    ["Rob Lucci", "", "M", CP0, Z, "OA", 0, 212, UK, 15],
    ["Kaku", "", "M", CP0, Z, "OA", 0, 193, EB, 15],
    ["Kalifa", "", "F", CP9, P, "OA", 0, 185, GL, 15],
    ["Jabra", "", "M", CP9, Z, "OA", 0, 212, NB, 16],
    ["Blueno", "", "M", CP9, P, "OA", 0, 258, NB, 15],
    ["Spandam", "", "M", CP9, N, "", 0, 192, GL, 15],
    ["Stussy", "", "F", GM, Z, "OA", 0, 179, UK, 29],
    // ["Jaygarcia Saturn", "Gorosei", "M", GM, Z, "OR", 0, 380, UK, 12, 1],
    ["Vegapunk", "", "M", GM, P, "", 0, 314, GL, 26],
    ["Lilith", "Vegapunk Malvado", "F", GM, N, "", 0, 204, GL, 32],
    ["Edison", "Vegapunk Pensamiento", "M", GM, N, "", 0, 100, GL, 32],
    ["York", "Vegapunk Codicia", "F", GM, N, "", 0, 482, GL, 32],
    ["Atlas", "Vegapunk Violencia", "F", GM, N, "", 0, 729, GL, 32],
    // ["Saint Charlos", "", "M", "Dragones Celestiales", N, "", 0, 230, RL, 19],
    ["Magellan", "", "M", "Impel Down", P, "", 0, 491, GL, 21],
    ["Hannyabal", "", "M", "Impel Down", N, "", 0, 309, SB, 21],
    ["Sadi", "", "F", "Impel Down", N, "", 0, 183, GL, 21],

    // ---------------- Revolucionarios ----------------
    ["Monkey D. Dragon", "el Revolucionario", "M", RV, N, "", 0, 256, EB, 6],
    ["Sabo", "Jefe de Estado Mayor", "M", RV, L, "OA", 602000000, 187, EB, 23],
    ["Koala", "", "F", RV, N, "", 0, 160, UK, 25],
    ["Emporio Ivankov", "Rey de los Okamas", "M", RV, P, "", 100000000, 449, GL, 21],
    ["Inazuma", "", "M", RV, P, "", 100000000, 228, SB, 21],
    ["Hack", "", "M", RV, N, "", 0, 280, GL, 27],
    ["Belo Betty", "", "F", RV, P, "OA", 457000000, 196, EB, 30],
    ["Morley", "", "M", RV, P, "OA", 293000000, 1253, WBL, 30],
    ["Karasu", "", "M", RV, L, "OA", 400000000, 265, NB, 23],
    ["Lindbergh", "", "M", RV, N, "OA", 316000000, 149, UK, 30],
    ["Bentham", "Mr. 2 Bon Clay", "M", "Newkama Land", P, "", 32000000, 238, EB, 9, 1, { desde: "2026-12-09" }],
    // ---------------- East Blue civiles ----------------
    ["Makino", "", "F", CV, N, "", 0, 166, EB, 1],
    ["Kaya", "", "F", CV, N, "", 0, 169, EB, 3],
    ["Zeff", "Pata Roja", "M", "Baratie", N, "", 0, 189, EB, 4],
    ["Nojiko", "", "F", CV, N, "", 0, 170, EB, 5],
    ["Genzo", "", "M", CV, N, "", 0, 173, EB, 5],
    ["Dadan", "Curly Dadan", "F", "Bandidos Dadan", N, "", 7800000, 221, EB, 17],

    // ---------------- Grand Line ----------------
    ["Nefertari Vivi", "Princesa", "F", "Reino de Alabasta", N, "", 0, 169, GL, 7],
    ["Nefertari Cobra", "", "M", "Reino de Alabasta", N, "", 0, 182, GL, 10],
    ["Pell", "", "M", "Reino de Alabasta", Z, "", 0, 189, GL, 11],
    ["Igaram", "", "M", "Reino de Alabasta", N, "", 0, 218, GL, 8],
    ["Crocus", "", "M", CV, N, "O", 0, 203, GL, 7],
    ["Dorry", "", "M", "Piratas Guerreros Gigantes", N, "", 1800000000, 2260, GL, 9],
    ["Brogy", "", "M", "Piratas Guerreros Gigantes", N, "", 1800000000, 2130, GL, 9],
    ["Kureha", "Doctorine", "F", "Reino de Sakura", N, "", 0, 188, GL, 10],
    ["Dalton", "", "M", "Reino de Sakura", Z, "", 0, 218, GL, 10],
    ["Enel", "Dios", "M", "Ninguna", L, "O", 0, 266, SK, 13],
    ["Wiper", "", "M", "Shandia", N, "", 0, 183, SK, 13],
    ["Gan Fall", "Caballero del Cielo", "M", "Skypiea", N, "", 0, 180, SK, 13],
    ["Conis", "", "F", "Skypiea", N, "", 0, 176, SK, 13],
    ["Montblanc Cricket", "", "M", CV, N, "", 25000000, 242, NB, 12],
    ["Iceburg", "", "M", "Galley-La", N, "", 0, 199, GL, 15],
    ["Paulie", "", "M", "Galley-La", N, "", 0, 195, GL, 15],
    ["Kokoro", "", "F", "Trabajadores de Tom", N, "", 0, 168, GL, 15],
    ["Tom", "", "M", "Trabajadores de Tom", N, "", 0, 296, GL, 15],
    ["Shakuyaku", "Shakky", "F", CV, N, "", 0, 186, UK, 19],
    ["Camie", "", "F", CV, N, "", 0, 197, GL, 19],
    ["Boa Sandersonia", "", "F", "Piratas Kuja", Z, "OA", 40000000, 453, CB, 20],
    ["Boa Marigold", "", "F", "Piratas Kuja", Z, "OA", 40000000, 432, CB, 20],
    ["Marguerite", "", "F", "Piratas Kuja", N, "A", 0, 178, CB, 20],
    // ["Gloriosa", "Nyon", "F", "Piratas Kuja", N, "", 0, 85, CB, 20, 1],
    ["Shirahoshi", "Princesa Sirena", "F", "Reino Ryugu", N, "", 0, 1200, GL, 25],
    ["Neptune", "", "M", "Reino Ryugu", N, "", 0, 1220, GL, 25],
    ["Fukaboshi", "", "M", "Reino Ryugu", N, "", 0, 604, GL, 25],
    ["Otohime", "", "F", "Reino Ryugu", N, "O", 0, 224, GL, 25],

    // ---------------- Nuevo Mundo ----------------
    ["Caesar Clown", "Maestro", "M", "NEO MADS", L, "", 300000000, 309, GL, 26],
    ["Monet", "", "F", DQ, L, "", 0, 227, NB, 26],
    ["Vergo", "", "M", DQ, N, "OA", 0, 247, NB, 26],
    ["Trebol", "", "M", DQ, P, "OA", 99000000, 349, NB, 27, 1, { desde: "2026-12-09" }],
    ["Diamante", "", "M", DQ, P, "OA", 99000000, 525, NB, 27, 1, { desde: "2026-12-09" }],
    ["Pica", "", "M", DQ, P, "OA", 99000000, 470, NB, 27, 1, { desde: "2026-12-09" }],
    ["Sugar", "", "F", DQ, P, "", 0, 110, NB, 26],
    ["Baby 5", "", "F", "Armada Happo", P, "", 0, 181, NB, 26],
    ["Donquixote Rosinante", "Corazón", "M", MA, P, "", 0, 293, RL, 27],
    ["Rebecca", "", "F", "Reino de Dressrosa", N, "O", 0, 171, GL, 27],
    ["Viola", "", "F", "Reino de Dressrosa", P, "", 0, 178, GL, 27],
    ["Kyros", "", "M", "Reino de Dressrosa", N, "", 0, 298, GL, 27],
    ["Riku Dold III", "", "M", "Reino de Dressrosa", N, "", 0, 261, GL, 27],
    ["Cavendish", "Caballo Blanco", "M", GF, N, "OA", 330000000, 208, GL, 27],
    ["Bartolomeo", "el Caníbal", "M", GF, P, "", 200000000, 220, EB, 27],
    ["Sai", "", "M", "Armada Happo", N, "OA", 210000000, 242, WBL, 27],
    ["Ideo", "", "M", GF, N, "", 0, 225, GL, 27],
    ["Leo", "", "M", GF, P, "", 0, 23, GL, 27],
    ["Hajrudin", "", "M", GF, N, "", 0, 2200, GL, 27],
    ["Orlumbus", "", "M", GF, N, "", 148000000, 480, GL, 27],
    ["Chinjao", "", "M", "Armada Happo", N, "OAR", 542000000, 520, WBL, 27],
    ["Carrot", "", "F", MK, N, "", 0, 160, ZO, 28],
    ["Wanda", "", "F", MK, N, "", 0, 181, ZO, 28],
    ["Pedro", "", "M", MK, N, "OA", 382000000, 233, ZO, 28],
    ["Inuarashi", "Duque", "M", MK, N, "OA", 0, 511, ZO, 28],
    ["Nekomamushi", "Maestro", "M", MK, N, "OA", 0, 522, ZO, 28],
    ["Kin'emon", "Zorro de Fuego", "M", KZ, P, "OA", 0, 295, WA, 26],
    ["Kozuki Momonosuke", "", "M", KZ, Z, "O", 0, 322, WA, 26],
    ["Raizo", "de la Niebla", "M", KZ, P, "OA", 0, 311, WA, 28],
    ["Kawamatsu", "el Kappa", "M", KZ, N, "OA", 0, 271, GL, 31],
    ["Denjiro", "", "M", KZ, N, "OA", 0, 306, WA, 31],
    ["Kikunojo", "Kiku", "F", KZ, N, "OA", 0, 287, WA, 31],
    ["Ashura Doji", "", "M", KZ, N, "OA", 0, 544, WA, 31],
    ["Kozuki Hiyori", "", "F", KZ, N, "", 0, 170, WA, 31],
    ["Shinobu", "", "F", KZ, P, "", 0, 180, WA, 31],
    ["Hyogoro", "", "M", KZ, N, "OA", 0, 100, WA, 31],
    ["Tama", "", "F", "Familia Kurozumi", P, "", 0, 108, WA, 31],
    ["Vinsmoke Judge", "", "M", "Germa 66", N, "", 0, 272, NB, 29],
    ["Vinsmoke Reiju", "", "F", "Germa 66", N, "", 0, 173, NB, 29],
    // ["Vinsmoke Ichiji", "", "M", "Germa 66", N, "", 0, 186, NB, 29],
    // ["Vinsmoke Niji", "", "M", "Germa 66", N, "", 0, 185, NB, 29],
    // ["Vinsmoke Yonji", "", "M", "Germa 66", N, "", 0, 194, NB, 29],
    // ["Loki", "Príncipe Maldito", "M", "Familia Real de Elbaph", Z, "OR", 2600000000, 2600, GL, 33, 1],
    ["Dr. Hiriluk", "", "M", "Ninguna", N, "", 0, 213, GL, 10, { desde: "2026-12-09" }],
  ];

  // Día 0 del juego. No cambiar después de publicar.
  const EPOCH = Date.UTC(2026, 0, 1);
  const dayOf = (iso) => {
    const [y, m, d] = iso.split("-").map(Number);
    return Math.floor((Date.UTC(y, m - 1, d) - EPOCH) / 86400000);
  };
  const slugOf = (name) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const all = rows.map((r) => {
    const opts = r.slice(10).find((x) => x && typeof x === "object") || {};
    const slug = slugOf(r[0]);
    return {
      id: slug,            // identificador estable (no depende de la posición en la lista)
      slug,
      name: r[0],
      epithet: r[1],
      gender: r[2],
      affiliation: r[3],
      fruit: r[4],
      haki: r[5].split("").map(h => ({ O: "Observación", A: "Armadura", R: "Rey" })[h]),
      bounty: r[6],
      height: r[7],
      origin: r[8],
      arc: r[9],
      review: r[10] === 1,
      since: opts.desde ? dayOf(opts.desde) : 0,                  // primer día en que puede ser personaje del día
      until: opts.retirado ? dayOf(opts.retirado) : Infinity,     // desde este día ya no sale ni se puede buscar
    };
  });

  const seen = new Set();
  all.forEach((c) => {
    if (seen.has(c.id)) console.error(`[Piecedle] Personaje duplicado: ${c.name}`);
    seen.add(c.id);
  });

  const now = new Date();
  const todayNum = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - EPOCH) / 86400000);

  window.GAME_EPOCH = EPOCH;
  window.ALL_CHARACTERS = all;                                   // todos, incluidos los retirados (para el calendario)
  window.CHARACTERS = all.filter((c) => todayNum < c.until);     // los que se pueden buscar hoy
})();
