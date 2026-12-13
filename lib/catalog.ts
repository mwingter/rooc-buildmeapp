export type ClassOption = {
  name: string;
  label: string;
  slug: string;
  specializations: string[];
};

export const classes: ClassOption[] = [
  {
    name: "Lord Knight",
    label: "Lorde",
    slug: "lord-knight",
    specializations: ["Cavaleiro de AGI", "Cavaleiro de Lança"],
  },
  {
    name: "High Priest",
    label: "Sumo Sacerdote",
    slug: "high-priest",
    specializations: ["Exorcista", "Sacerdote Louvor"],
  },
  {
    name: "Sniper",
    label: "Atirador de Elite",
    slug: "sniper",
    specializations: ["Caçador Falcão", "Armadilha de Caçador"],
  },
  {
    name: "Paladino",
    label: "Paladino",
    slug: "paladino",
    specializations: ["Judex"],
  },
  {
    name: "Mestre",
    label: "Mestre",
    slug: "mestre",
    specializations: ["Ataque Triplo", "Soco Final"],
  },
  {
    name: "Arquimago",
    label: "Arquimago",
    slug: "arquimago",
    specializations: [
      "Bruxo do Meteoro",
      "Bruxo Gravitacional",
      "Bruxo de Colisão",
    ],
  },
  {
    name: "Professor",
    label: "Professor",
    slug: "professor",
    specializations: ["Elemento", "Espírito"],
  },
  {
    name: "Algoz",
    label: "Algoz",
    slug: "algoz",
    specializations: ["Mercenário de CRÍT", "Destruidor de Almas"],
  },
  {
    name: "Desordeiro",
    label: "Desordeiro",
    slug: "desordeiro",
    specializations: ["Besta e Punhal"],
  },
  {
    name: "Mestre-Ferreiro",
    label: "Mestre-Ferreiro",
    slug: "mestre-ferreiro",
    specializations: ["Carrinho Supremo"],
  },
  {
    name: "Criador",
    label: "Criador",
    slug: "criador",
    specializations: ["Arremesso"],
  },
  {
    name: "Menestrel",
    label: "Menestrel",
    slug: "menestrel",
    specializations: ["Rapsódia", "Hino"],
  },
  {
    name: "Cigana",
    label: "Cigana",
    slug: "cigana",
    specializations: ["Rapsódia", "Hino"],
  },
  {
    name: "Invocador",
    label: "Invocador",
    slug: "invocador",
    specializations: ["Fauna", "Selva", "Maré"],
  },
  {
    name: "Insurgente",
    label: "Insurgente",
    slug: "insurgente",
    specializations: ["Atirador Ascendente"],
  },
  {
    name: "Espadachim",
    label: "Espadachim",
    slug: "espadachim",
    specializations: ["Cavaleiro de AGI"],
  },
  {
    name: "Cavaleiro",
    label: "Cavaleiro",
    slug: "cavaleiro",
    specializations: ["Cavaleiro de AGI"],
  },
];
