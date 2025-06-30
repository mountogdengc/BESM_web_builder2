export interface ContactType {
  id: string;
  name: string;
  category: 'professional' | 'scientific' | 'political' | 'mystical' | 'heroic_villainous';
  description: string;
  resources: string; // Maximum resource level they can provide
  specialServices: string[];
  risks?: string[];
  subcategories?: ContactSubcategory[];
}

export interface ContactSubcategory {
  id: string;
  name: string;
  description: string;
  resources: string;
  specialNotes?: string;
}

export interface CharacterContact {
  id: string;
  name: string;
  type: string;
  subcategory?: string;
  relationship: string;
  identity: 'secret' | 'heroic' | 'both';
  customDescription?: string;
}

export const CONTACT_CATEGORIES = [
  { id: 'professional', name: 'Professional Contacts', description: 'Individuals and groups providing distinct services and information' },
  { id: 'scientific', name: 'Scientific Contacts', description: 'Scientists and researchers with specialized knowledge' },
  { id: 'political', name: 'Political Contacts', description: 'Friends in government and political organizations' },
  { id: 'mystical', name: 'Mystical Contacts', description: 'Connections to the supernatural and arcane' },
  { id: 'heroic_villainous', name: 'Heroic/Villainous Contacts', description: 'Other heroes, villains, and superhuman teams' }
];

export const CONTACT_TYPES: ContactType[] = [
  // PROFESSIONAL CONTACTS
  {
    id: 'medicine',
    name: 'Medicine',
    category: 'professional',
    description: 'A friend with Medicine Talent who provides medical advice and services for free or affordable fees.',
    resources: 'EX20',
    specialServices: ['Medical treatment', 'Health advice', 'Access to medical facilities', 'Emergency care']
  },
  {
    id: 'legal',
    name: 'Legal',
    category: 'professional',
    description: 'A lawyer who provides legal assistance for reduced fees and free legal advice.',
    resources: 'EX20',
    specialServices: ['Legal representation', 'Legal advice', 'Court assistance', 'Contract review']
  },
  {
    id: 'law_enforcement',
    name: 'Law Enforcement',
    category: 'professional',
    description: 'A member of law enforcement who can provide information and limited assistance.',
    resources: 'RM30',
    specialServices: ['Criminal information', 'Police resources', 'Investigation assistance', 'Legal protection'],
    subcategories: [
      {
        id: 'patrolman',
        name: 'Patrolman',
        description: 'Street-level police officer with local knowledge',
        resources: 'EX20'
      },
      {
        id: 'detective',
        name: 'Detective',
        description: 'Investigator with criminal investigation skills',
        resources: 'RM30'
      },
      {
        id: 'captain',
        name: 'Captain/Commissioner',
        description: 'High-ranking officer with significant resources',
        resources: 'RM30',
        specialNotes: 'More likely to request favors in return'
      }
    ]
  },
  {
    id: 'military',
    name: 'Military',
    category: 'professional',
    description: 'Contact in the armed forces, from sergeant to Joint Chiefs of Staff.',
    resources: 'AM50',
    specialServices: ['Military equipment', 'Intelligence', 'Transportation', 'Tactical support'],
    risks: ['May be called for military missions']
  },
  {
    id: 'business',
    name: 'Business',
    category: 'professional',
    description: 'Contact in business or finance, from accountant to captain of industry.',
    resources: 'IN40',
    specialServices: ['Financial resources', 'Business information', 'Corporate access', 'Investment advice']
  },
  {
    id: 'journalism',
    name: 'Journalism/Entertainment',
    category: 'professional',
    description: 'Journalist or entertainment industry contact with knowledge and connections.',
    resources: 'PR04',
    specialServices: ['Information gathering', 'Media access', 'Public relations', 'Entertainment venues'],
    specialNotes: 'Poor in resources but remarkable knowledge in their field'
  },
  {
    id: 'crime',
    name: 'Crime',
    category: 'professional',
    description: 'Connection with the criminal underworld, from street informant to mob hierarchy.',
    resources: 'RM30',
    specialServices: ['Criminal information', 'Underground access', 'Black market goods', 'Street intelligence'],
    risks: ['May create Karma-losing situations', 'High-level contacts may manipulate hero']
  },
  {
    id: 'blue_collar',
    name: 'Blue Collar',
    category: 'professional',
    description: 'Working-class contacts like mechanics, plumbers, construction workers.',
    resources: 'EX20',
    specialServices: ['Repair services', 'Access to infrastructure', 'Local knowledge', 'Practical assistance']
  },
  {
    id: 'educational',
    name: 'Educational',
    category: 'professional',
    description: 'Teachers, professors, or school administrators with academic resources.',
    resources: 'RM30',
    specialServices: ['Research facilities', 'Libraries', 'Laboratory access', 'Academic knowledge']
  },
  {
    id: 'espionage',
    name: 'Espionage',
    category: 'professional',
    description: 'Connections with intelligence agencies like CIA, KGB, Interpol, or criminal organizations.',
    resources: 'IN40',
    specialServices: ['Classified information', 'Spy equipment', 'Intelligence networks', 'Covert operations'],
    risks: ['Will be used as agents', 'Guaranteed return favor requests']
  },

  // SCIENTIFIC CONTACTS
  {
    id: 'scientific',
    name: 'Scientific',
    category: 'scientific',
    description: 'Scientists and researchers with specialized knowledge and resources.',
    resources: 'RM30',
    specialServices: ['Scientific analysis', 'Research assistance', 'Laboratory access', 'Technical expertise'],
    subcategories: [
      {
        id: 'industrial',
        name: 'Industrial',
        description: 'Scientists working in large-scale operations like mining or hydroelectricity',
        resources: 'IN40'
      },
      {
        id: 'research',
        name: 'Research',
        description: 'Independent researchers looking for breakthroughs',
        resources: 'EX20',
        specialNotes: 'Can offer many more services despite lower resources'
      },
      {
        id: 'corporate',
        name: 'Corporate',
        description: 'Scientists working for telecommunications, military, or pharmaceutical companies',
        resources: 'RM30'
      },
      {
        id: 'educational_sci',
        name: 'Educational',
        description: 'From high school teachers to PhD professors',
        resources: 'AM50',
        specialNotes: 'Resources vary from TY06 (public school) to AM50 (top universities)'
      },
      {
        id: 'experimental',
        name: 'Experimental',
        description: 'Cutting-edge researchers working for governments or shadow organizations',
        resources: 'IN40',
        specialNotes: 'Often producers of superheroes/villains, may want samples or data'
      }
    ]
  },

  // POLITICAL CONTACTS
  {
    id: 'political',
    name: 'Political',
    category: 'political',
    description: 'Friends in government and political organizations.',
    resources: 'MG75',
    specialServices: ['Government resources', 'Political information', 'Official sanction', 'Legal immunity'],
    subcategories: [
      {
        id: 'local_pol',
        name: 'Local',
        description: 'Alderman, mayor, or councilman with neighborhood influence',
        resources: 'GD10'
      },
      {
        id: 'state_pol',
        name: 'State',
        description: 'Governor, state representative, or state agency member',
        resources: 'RM30'
      },
      {
        id: 'national_pol',
        name: 'National',
        description: 'Congressional aide, congressman, or executive branch member',
        resources: 'MG75',
        specialNotes: 'More powerful contacts more likely to call in favors'
      },
      {
        id: 'international_pol',
        name: 'International',
        description: 'UN or multi-national organization contacts',
        resources: 'MN75'
      },
      {
        id: 'extranational',
        name: 'Extranational',
        description: 'Extraterrestrial, extradimensional, or extratemporal contacts',
        resources: 'UN100',
        specialNotes: 'Not-of-this-Earth contacts with advanced resources'
      }
    ]
  },

  // MYSTICAL CONTACTS
  {
    id: 'mystical',
    name: 'Mystical',
    category: 'mystical',
    description: 'Connections to the supernatural and arcane.',
    resources: 'UN100',
    specialServices: ['Occult knowledge', 'Magical assistance', 'Supernatural information', 'Mystical artifacts'],
    risks: ['May have different morality or social norms'],
    subcategories: [
      {
        id: 'researcher_myst',
        name: 'Researcher',
        description: 'Someone aware of extradimensional powers, owns occult bookstore or studies the supernatural',
        resources: 'EX20',
        specialNotes: 'Never uses magic themselves, sees it as cautionary'
      },
      {
        id: 'dabbler',
        name: 'Dabbler',
        description: 'Someone who dabbles in darker arts, likely a professor with magical knowledge',
        resources: 'RM30',
        specialNotes: 'Not a true magic-wielder but has urge to cast charms'
      },
      {
        id: 'coven',
        name: 'Coven',
        description: 'Group with anonymous members, some can use magic',
        resources: 'AM50',
        specialNotes: 'Usually mysterious, run by most powerful magic user'
      },
      {
        id: 'mythology',
        name: 'Mythology',
        description: 'Gods, goddesses, or legendary creatures from mythological texts',
        resources: 'MG75',
        specialNotes: 'May be superhero-level power themselves'
      },
      {
        id: 'extra_dimensional',
        name: 'Extra-Dimensional',
        description: 'Demons, devils, devas, or denizens of other realms',
        resources: 'UN100',
        specialNotes: 'Morality and social norms may differ greatly'
      }
    ]
  },

  // HEROIC/VILLAINOUS CONTACTS
  {
    id: 'heroic_villainous',
    name: 'Heroic/Villainous',
    category: 'heroic_villainous',
    description: 'Other heroes, villains, and superhuman teams.',
    resources: 'UN100',
    specialServices: ['Superhuman assistance', 'Team resources', 'Heroic equipment', 'Emergency backup'],
    risks: ['May be called for missions', 'Enemies of contact become your enemies'],
    subcategories: [
      {
        id: 'local_hero',
        name: 'Local Hero/Villain',
        description: 'Protector or nemesis of a city or neighborhood',
        resources: 'RM30'
      },
      {
        id: 'national_hero',
        name: 'National Hero/Villain',
        description: 'Hero of a nation or villain who roams without borders',
        resources: 'AM50'
      },
      {
        id: 'international_hero',
        name: 'International Hero/Villain',
        description: 'Heroes and villains who know no borders',
        resources: 'MG75'
      },
      {
        id: 'extra_planetary',
        name: 'Extra-Planetary Hero/Villain',
        description: 'Space gods, conquerors from other dimensions',
        resources: 'UN100',
        specialNotes: 'Access to technology beyond mortal understanding'
      },
      {
        id: 'solo_hero',
        name: 'Solo Hero/Villain',
        description: 'Individual hero or villain who works alone',
        resources: 'AM50'
      },
      {
        id: 'team_hero',
        name: 'Heroic/Villainous Team',
        description: 'Connection with existing group of superpowered individuals',
        resources: 'MG75',
        specialNotes: 'Access to team equipment, HQ, and training'
      }
    ]
  }
];

export const IDENTITY_TYPES = [
  { id: 'secret', name: 'Secret Identity (S)', description: 'Contact only knows your civilian identity' },
  { id: 'heroic', name: 'Heroic Identity (H)', description: 'Contact only knows your heroic identity' },
  { id: 'both', name: 'Both Identities', description: 'Contact knows both your civilian and heroic identities' }
];