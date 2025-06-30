export interface Talent {
  id: string;
  name: string;
  category: 'combat' | 'battle' | 'weapon' | 'mystical' | 'mental' | 'common' | 'professional' | 'special' | 'new';
  subCategory?: string;
  description: string;
  effect: string;
  cost: number; // 1 for normal, 2 for double cost
  specialization?: string;
  prerequisites?: string[];
}

export const TALENT_CATEGORIES = [
  { id: 'combat', name: 'Combat Talents', description: 'Enhance physical prowess in battle scenarios' },
  { id: 'battle', name: 'Battle Talents', description: 'Strategic combat aspects and maneuvers' },
  { id: 'weapon', name: 'Weapon Talents', description: 'Specific bonuses with particular weapon types' },
  { id: 'mystical', name: 'Mystical Talents', description: 'Enhance abilities related to the arcane and supernatural' },
  { id: 'mental', name: 'Mental Talents', description: 'Boost cognitive and psychic abilities' },
  { id: 'common', name: 'Common Talents', description: 'Everyday skills for non-combat situations' },
  { id: 'professional', name: 'Professional Talents', description: 'Career-specific skills and expertise' },
  { id: 'special', name: 'Special Talents', description: 'Unique skills that don\'t fit other categories' },
  { id: 'new', name: 'New Talents', description: 'Custom and innovative skills' }
];

export const TALENTS: Talent[] = [
  // BATTLE TALENTS
  {
    id: 'acrobatics',
    name: 'Acrobatics',
    category: 'battle',
    description: '+1CS when Dodging, Evading, and Escaping. You may also make an Agility FEAT to have your character land feet-first after any fall that does not inflict damage.',
    effect: '+1CS to Dodging, Evading, Escaping, and controlled landings',
    cost: 1
  },
  {
    id: 'aerial_combat',
    name: 'Aerial Combat',
    category: 'battle',
    description: 'You gain a +1CS to Fighting and Agility FEATs when fighting while your character is flying or gliding.',
    effect: '+1CS to Fighting and Agility while airborne',
    cost: 1,
    prerequisites: ['Flight or Gliding ability']
  },
  {
    id: 'autofire',
    name: 'Autofire',
    category: 'battle',
    description: 'You can use your Reaction to make another Ranged attack after a successful Ranged attack Action. The second attack is at -1CS.',
    effect: 'Additional ranged attack as Reaction at -1CS',
    cost: 1
  },
  {
    id: 'blindfighting',
    name: 'Blind Fighting',
    category: 'battle',
    description: 'You can counter-attack as a Reaction with the normal -1CS second Action penalty when your character cannot see their opponent.',
    effect: 'Counter-attack while blinded',
    cost: 1
  },
  {
    id: 'martial_arts_a',
    name: 'Martial Arts A',
    category: 'battle',
    description: 'You can Slam, Stun, or KO an opponent regardless of the character\'s comparative Strength and Endurance Ranks.',
    effect: 'Slam/Stun/KO regardless of Strength/Endurance comparison',
    cost: 1
  },
  {
    id: 'martial_arts_b',
    name: 'Martial Arts B',
    category: 'battle',
    description: '+1CS to Fighting Ability when engaged in unarmed combat.',
    effect: '+1CS to Fighting in unarmed combat',
    cost: 1
  },
  {
    id: 'martial_arts_c',
    name: 'Martial Arts C',
    category: 'battle',
    description: '+1CS to Strength for Grappling attacks (including +1RS to damage), +1CS to Strength for Escaping and +1CS to Agility for purposes of Dodging.',
    effect: '+1CS to Strength (Grappling/Escaping) and Agility (Dodging)',
    cost: 1
  },
  {
    id: 'martial_arts_d',
    name: 'Martial Arts D',
    category: 'battle',
    description: 'You may ignore the effects of Body Armor (though not Force Fields) for determining Slam, Stun, or KO results. The attack does not have to inflict damage. The target of this attack must be studied by your character for two Turns before this effect may be used.',
    effect: 'Ignore Body Armor for special results after studying target',
    cost: 1
  },
  {
    id: 'martial_arts_e',
    name: 'Martial Arts E',
    category: 'battle',
    description: '+1 to Initiative rolls in unarmed combat.',
    effect: '+1 Initiative in unarmed combat',
    cost: 1
  },
  {
    id: 'martial_arts_f',
    name: 'Martial Arts F',
    category: 'battle',
    description: 'By hitting the pressure points in Melee, Blunt (hand to hand attacks) may be resolved on the Edged column.',
    effect: 'Blunt attacks use Edged damage column via pressure points',
    cost: 1
  },
  {
    id: 'martial_arts_g',
    name: 'Martial Arts G',
    category: 'battle',
    description: '+1CS to dodge, -1RS to damage in melee.',
    effect: '+1CS dodge, -1RS melee damage taken',
    cost: 1
  },
  {
    id: 'martial_arts_h',
    name: 'Martial Arts H',
    category: 'battle',
    description: '+1 attack per turn, after one Turn has passed.',
    effect: 'Extra attack per turn after first turn',
    cost: 1
  },
  {
    id: 'martial_arts_i',
    name: 'Martial Arts I',
    category: 'battle',
    description: '+1RS to Endurance when recovering Health (need not rest), +1CS vs. Stun/Slam/KO.',
    effect: '+1RS Endurance for healing, +1CS vs special results',
    cost: 1
  },
  {
    id: 'martial_arts_j',
    name: 'Martial Arts J',
    category: 'battle',
    description: '+1CS to Evasion FEATs.',
    effect: '+1CS to Evasion',
    cost: 1
  },
  {
    id: 'martial_arts_k',
    name: 'Martial Arts K',
    category: 'battle',
    description: '+1CS to Blocking and Roll With the Blow FEATs.',
    effect: '+1CS to Blocking and Roll With the Blow',
    cost: 1
  },
  {
    id: 'martial_arts_l',
    name: 'Martial Arts L',
    category: 'battle',
    description: '+1RS to Strength for Damage and imposes a -1CS on the target to resist Slam, Stun, or KO results.',
    effect: '+1RS Strength damage, -1CS target resistance to special results',
    cost: 1
  },
  {
    id: 'moving_target',
    name: 'Moving Target',
    category: 'battle',
    description: 'You reduce the Movement penalty for Dodge, Evade, and Full Defensive by -1RS. This allows you to maneuver more effectively while avoiding attacks, maintaining better mobility than those without this Talent.',
    effect: 'Reduced movement penalty for defensive actions',
    cost: 1
  },
  {
    id: 'power_use',
    name: 'Power Use',
    category: 'battle',
    description: '+1CS to FEATs made using Powers. You may take this again and choose a specific Power with which your character is specialized from an additional +1CS.',
    effect: '+1CS to Power FEATs, +2CS if specialized',
    cost: 1,
    specialization: 'Can specialize in specific power'
  },
  {
    id: 'underwater_combat',
    name: 'Underwater Combat',
    category: 'battle',
    description: 'You gain a +1CS to Fighting and Agility combat FEATs when your character is fighting underwater. Additionally, you do not take the normal -1CS penalty to Actions (including attacks) while underwater.',
    effect: '+1CS Fighting/Agility underwater, no action penalties',
    cost: 1
  },
  {
    id: 'wrestling',
    name: 'Wrestling',
    category: 'battle',
    description: 'You gain a +1CS when you make FEATs of Fighting or Strength to either try to grapple someone, break out of a grapple, or escape from a grapple. This does not increase the amount of damage your character can do to someone when grappling with them.',
    effect: '+1CS to grappling-related FEATs',
    cost: 1
  },

  // WEAPON TALENTS
  {
    id: 'fast_draw',
    name: 'Fast Draw',
    category: 'weapon',
    description: 'Your character can draw/unsheathe and attack with a weapon as one Action.',
    effect: 'Draw and attack as single action',
    cost: 1
  },
  {
    id: 'marksman',
    name: 'Marksman',
    category: 'weapon',
    description: '+1CS to hit with any distance weapon that requires line of sight to hit. Such a weapon does not suffer penalties to hit from range. This talent costs 2 EX20 ranks.',
    effect: '+1CS ranged attacks, no range penalties',
    cost: 2
  },
  {
    id: 'weapons',
    name: 'Weapons',
    category: 'weapon',
    description: 'You gain a +1CS to your Fighting or Agility FEATs (whichever is appropriate) to attack with your chosen group of weapons. Choose from the following list or create a new one if yours is not listed. Groups include Blunt Weapons, Bows, Guns, Improvised Weapons, Martial Arts Weapons, Edged Weapons and Thrown Weapons. If you choose for your character to be skilled with Shields, you gain the RS only when you are trying to have your character bash someone with a shield or throw it at someone. It does not improve their defense.',
    effect: '+1CS with chosen weapon group',
    cost: 1,
    specialization: 'Blunt Weapons, Bows, Guns, Improvised Weapons, Martial Arts Weapons, Edged Weapons, Thrown Weapons, Shields'
  },
  {
    id: 'weapons_master',
    name: 'Weapons Master',
    category: 'weapon',
    description: '+1CS to hit with any weapon that requires a Fighting FEAT to hit. This talent costs 2 EX20 ranks.',
    effect: '+1CS with all melee weapons',
    cost: 2
  },
  {
    id: 'weapons_specialist',
    name: 'Weapons Specialist',
    category: 'weapon',
    description: '+2CS with a single weapon of choice. It also increases initiative when using this weapon by 1. This talent costs 2 EX20 ranks.',
    effect: '+2CS with chosen weapon, +1 Initiative',
    cost: 2,
    specialization: 'Choose specific weapon'
  },

  // MYSTICAL TALENTS
  {
    id: 'hypnosis',
    name: 'Hypnosis',
    category: 'mystical',
    description: 'Treat this as Mind Control at a Power Rank equal to your character\'s Reason. Information can be gained as per a Mental Probe, and post-hypnotic suggestions may be implanted within the victim\'s mind. Any attempt to force an individual to do something that they would not normally do, or divulge information that they would not normally reveal, will cause the hypnotism to break. A hypnotic command fades in 1-10 hours after it is given.',
    effect: 'Mind Control and Mental Probe at Reason rank with limitations',
    cost: 1
  },
  {
    id: 'occult_lore',
    name: 'Occult Lore',
    category: 'mystical',
    description: '+1CS to Reason FEATs involving magic, religious rites, and the supernatural.',
    effect: '+1CS to supernatural knowledge',
    cost: 1
  },
  {
    id: 'resist_domination',
    name: 'Resist Domination',
    category: 'mystical',
    description: '+1CS to resist Mental attacks. A character with Mental Probe may be able to discern where your character gained this Talent, but nothing else.',
    effect: '+1CS vs Mental attacks',
    cost: 1
  },
  {
    id: 'trance',
    name: 'Trance',
    category: 'mystical',
    description: 'While in a trance, your character slows their body functions to such a level that they may be assumed to be deceased (Intuition FEAT for the character checking). A character in a trance reduces their needs for food and water to a minimal level and may regain Endurance Ranks at one Rank per day.',
    effect: 'Death-like trance, accelerated Endurance recovery',
    cost: 1
  },

  // MENTAL TALENTS
  {
    id: 'psychological_insight',
    name: 'Psychological Insight',
    category: 'mental',
    description: 'Your character has a deep understanding of human psychology, making them effective at manipulation, negotiation, and detecting lies. It\'s particularly useful for heroes who need to interrogate suspects or soothe volatile situations.',
    effect: 'Grants a +1CS to any FEATs involving psychological manipulation, such as interrogation, persuasion, or detecting deception.',
    cost: 1
  },

  // PROFESSIONAL TALENTS
  {
    id: 'animal_training',
    name: 'Animal Training',
    category: 'professional',
    description: 'Your character may teach an animal a trick based on the Reason FEAT roll. If your character also has Animal Empathy or Animal Communications and Control as Powers, these are raised by +1RS. This Talent costs double.',
    effect: 'Train animals, enhance animal powers',
    cost: 2
  },
  {
    id: 'athletics',
    name: 'Athletics',
    category: 'professional',
    description: '+1CS to Agility, Strength, and Endurance FEATs when performing activities associated with athletics. This does not apply to attacks in combat.',
    effect: '+1CS to athletic activities (non-combat)',
    cost: 1
  },
  {
    id: 'business_finance',
    name: 'Business/Finance',
    category: 'professional',
    description: '+1CS for FEAT rolls dealing with money.',
    effect: '+1CS to financial matters',
    cost: 1
  },
  {
    id: 'criminology',
    name: 'Criminology',
    category: 'professional',
    description: '+1CS on Intuition FEATs to gather information from a crime scene, or Reason FEATs to know about criminals.',
    effect: '+1CS to crime investigation',
    cost: 1
  },
  {
    id: 'driving',
    name: 'Driving',
    category: 'professional',
    description: '+1CS to FEATs of Agility to drive land or sea vehicles.',
    effect: '+1CS to vehicle operation',
    cost: 1
  },
  {
    id: 'engineering',
    name: 'Engineering',
    category: 'professional',
    description: '+1CS to all FEATs involving building things, including the Resource FEAT to determine if an object can be built.',
    effect: '+1CS to construction and engineering',
    cost: 1
  },
  {
    id: 'first_aid',
    name: 'First Aid',
    category: 'professional',
    description: 'This Talent allows the halting of Endurance Rank loss, the recovery of one Rank immediately (one use only per situation), and stabilizing a dying character at SH0 Health up to five Turns after that character reaches that level.',
    effect: 'Basic medical treatment and stabilization',
    cost: 1
  },
  {
    id: 'linguistics',
    name: 'Linguistics',
    category: 'professional',
    description: 'Your character gains fluency in Reason/10 (round down, minimum 1) languages, and can learn new languages for half cost. Characters with Poor Reason can speak one language but cannot read or write.',
    effect: 'Multiple languages, accelerated language learning',
    cost: 1
  },
  {
    id: 'law',
    name: 'Law',
    category: 'professional',
    description: '+1CS to Reason FEATs related to the practice of law.',
    effect: '+1CS to legal knowledge and practice',
    cost: 1
  },
  {
    id: 'medicine',
    name: 'Medicine',
    category: 'professional',
    description: 'This Talent may bring back characters that have reached SH0 level in Endurance up to 20 Turns after they have reached that level. It may also restore one Rank of Endurance to a wounded character per week, in addition to natural healing. Finally, it gives +1CS on Reason FEATs that involve medical problems and poisons. This Talent costs double.',
    effect: 'Advanced medical treatment and healing',
    cost: 2
  },
  {
    id: 'military',
    name: 'Military',
    category: 'professional',
    description: '+1CS to your Reason FEATs to determine knowledge about or skill with military tactics, Equipment, and codes of warfare.',
    effect: '+1CS to military knowledge',
    cost: 1
  },
  {
    id: 'pilot',
    name: 'Pilot',
    category: 'professional',
    description: '+1CS for all FEAT rolls involving aircraft (including Control FEATs, Agility FEATs, and Reason FEATs involving aircraft handling and design). This Talent can be extended to spacecraft if your character\'s background can explain it.',
    effect: '+1CS to aircraft operation',
    cost: 1
  },
  {
    id: 'psychiatry',
    name: 'Psychiatry',
    category: 'professional',
    description: '+1CS to your character\'s Reason FEATs to determine their knowledge of mental health issues. They also receive a +1CS on all FEATs involving Mental Control, Domination, Hypnosis, Emotion Control, and Mental Probe Powers.',
    effect: '+1CS mental health knowledge and mental power resistance',
    cost: 1
  },
  {
    id: 'science',
    name: 'Science',
    category: 'professional',
    description: '+1CS to all Reason FEATs involving sciences. Further, your character may take this Talent again to add a specialization. Specialties include Chemistry, Biology, Geology, Genetics, Archaeology, Physics, Computers, and Electronics. If the Judge agrees, you can also apply this Talent to something that would be a pseudo-science in the real world, but which may actually work in the game world, such as Alchemy or Parapsychology.',
    effect: '+1CS to scientific knowledge',
    cost: 1,
    specialization: 'Chemistry, Biology, Geology, Genetics, Archaeology, Physics, Computers, Electronics'
  },
  {
    id: 'sleight_of_hand',
    name: 'Sleight of Hand',
    category: 'professional',
    description: '+1CS to your character\'s Agility FEATs when performing maneuvers such as palming, swapping, or hiding small objects or suddenly producing them from hidden pockets.',
    effect: '+1CS to manual dexterity tricks',
    cost: 1
  },
  {
    id: 'stealth',
    name: 'Stealth',
    category: 'professional',
    description: 'You gain a +1CS in FEATs of Agility for hiding or sneaking.',
    effect: '+1CS to stealth activities',
    cost: 1
  },
  {
    id: 'tech_wizardry',
    name: 'Tech Wizardry',
    category: 'professional',
    description: 'This talent represents advanced proficiency in technology, ranging from hacking computers to repairing high-tech gadgets. Your character is adept at manipulating and understanding cutting-edge technology, whether it\'s for civilian or combat purposes.',
    effect: 'Grants a +1CS to any FEATs involving the use of technology, such as hacking security systems, repairing or modifying gadgets, or quickly analyzing technological devices.',
    cost: 1
  },

  // COMMON TALENTS
  {
    id: 'artist',
    name: 'Artist',
    category: 'common',
    description: '+1CS to Agility or Dynamic FEATs when used to create works of art of a particular kind. A single work takes 1-10 weeks, and upon completion grants the artist Karma points equal to 10 times the number of weeks.',
    effect: '+1CS to artistic creation, Karma rewards',
    cost: 1,
    specialization: 'Choose art form'
  },
  {
    id: 'performer',
    name: 'Performer',
    category: 'common',
    description: '+1CS to Dynamic FEATs with artistic performance. Your character may take this Talent again to specialize in an area of performance for an additional +1CS. If the field of Performance is something like dance, you apply the bonus to Agility FEATs instead. A Performer receives 25 Karma for a week\'s worth of performances. You also gain a +1CS to FEATs of Reason to determine knowledge about your chosen type of artistic performance and its practitioners.',
    effect: '+1CS to performance, Karma rewards',
    cost: 1,
    specialization: 'Choose performance type'
  },
  {
    id: 'trivia',
    name: 'Trivia',
    category: 'common',
    description: 'You gain +1CS to Reason FEATs to know some piece of trivia about the subject at hand. Further you may take this Talent again and choose an area of specialized knowledge gaining an additional +1CS to all Reason FEATs. Trivia categories should not be covered by other Talents.',
    effect: '+1CS to trivia knowledge',
    cost: 1,
    specialization: 'Choose knowledge area'
  },

  // SPECIAL TALENTS
  {
    id: 'leadership',
    name: 'Leadership',
    category: 'special',
    description: 'Your character gains +1CS to Dynamic FEATs with members of a team they lead. When your character\'s teammates acknowledge them as their leader, any Karma that you donate to the team\'s Karma Pool is doubled. Also, when forming a new Karma Pool for a team your character is the leader of, you add a one-time +100 Karma bonus to it.',
    effect: 'Enhanced team leadership and Karma benefits',
    cost: 1
  },
  {
    id: 'environmental_tactician',
    name: 'Environmental Tactician',
    category: 'battle',
    description: 'Your character excels at using their surroundings to their advantage during combat. Whether it\'s using urban structures for cover or exploiting natural terrain, your character can turn the environment into a weapon or shield.',
    effect: 'Grants a +1CS to any FEATs involving the use of the environment during combat, such as creating makeshift weapons, setting traps, or finding the best cover.',
    cost: 1
  },
  {
    id: 'master_negotiator',
    name: 'Master Negotiator',
    category: 'special',
    description: 'This talent enhances your character\'s ability to negotiate, bargain, and forge agreements under any circumstances. It\'s ideal for heroes who frequently find themselves in diplomatic roles or who need to broker peace without resorting to violence.',
    effect: 'Grants a +1CS to any FEATs involving negotiation, trade, or diplomacy. This includes defusing tense situations, bargaining for better terms in a deal, or convincing others to follow a peaceful course of action.',
    cost: 1
  },
  {
    id: 'arcane_scholar',
    name: 'Arcane Scholar',
    category: 'mystical',
    description: 'This talent signifies extensive knowledge in ancient and forbidden arcane arts. Your character has studied numerous magical texts and relics, giving them a broad understanding of mystical phenomena.',
    effect: 'Grants a +1CS to any FEATs involving the identification, use, or history of magical artifacts and spells.',
    cost: 1
  }
];

export const TALENT_COSTS = {
  1: 'EX20', // Normal talent cost
  2: 'EX20 x2'  // Double cost talent (2 EX20 ranks)
};