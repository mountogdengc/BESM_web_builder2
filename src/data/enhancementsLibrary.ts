export interface EnhancementTemplate {
  name: string;
  key: string;
  description: string;
  compatible_with: string[];
  source: string;
  picks: number;
  max_selections?: number;
}

export const ENHANCEMENTS_LIBRARY: EnhancementTemplate[] = [
  {
    "name": "Accurate",
    "key": "accurate",
    "description": "The Weapon is extremely accurate and gives the character a minor edge (1 assignment) or major edge (2 assignments) on attack rolls (see page 189). Normally only assigned to Items.",
    "compatible_with": [
      "weapon",
      "item"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "All Attributes (Transfer)",
    "key": "all_attributes_transfer",
    "description": "Counts as 2 Enhancements (Attribute effectiveness reduced by 2 Levels). The character can transfer any and all of their selected Attributes of the appropriate Level simultaneously.",
    "compatible_with": [
      "transfer"
    ],
    "source": "BESM4e",
    "picks": 2
  },
  {
    "name": "All Attributes (Unaffected)",
    "key": "all_attributes_unaffected",
    "description": "Counts as 3 Enhancements (Attribute effectiveness reduced by 3 Levels). The character is Unaffected by all source-related Attributes instead of just one.",
    "compatible_with": [
      "unaffected"
    ],
    "source": "BESM4e",
    "picks": 3
  },
  {
    "name": "All Powers",
    "key": "all_powers",
    "description": "Counts as 2 Enhancements (Attribute effectiveness reduced by 2 Levels). This powerful Enhancement lets the character mimic all Attributes/Stats simultaneously at the appropriate Levels (as indicated above). Abilities from more than one character can be mimicked, though each targetted character must be touched (and potentially resisted) individually.",
    "compatible_with": [
      "mimic"
    ],
    "source": "BESM4e",
    "picks": 2
  },
  {
    "name": "All Weapons (Unaffected)",
    "key": "all_weapons_unaffected",
    "description": "The character is Unaffected when targetted by all source-related Weapon Attributes, regardless of the assigned Enhancements.",
    "compatible_with": [
      "unaffected"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Any Form",
    "key": "any_form",
    "description": "Counts as 2 Enhancements (Attribute effectiveness reduced by 2 Levels). The character can transform the subject into any existing GM-approved Race Template providing the Template cost is aligned with the effective Attribute Level (2 Levels lower). For example, a demigod with Metamorphosis \u2013 Any Form Level 5 could transform someone into anything, as long as that new form's Race Template was worth no more than +15 nor fewer than -15 Points per Level (functioning at Level 3).",
    "compatible_with": [
      "metamorphosis"
    ],
    "source": "BESM4e",
    "picks": 2
  },
  {
    "name": "Multiform",
    "key": "multiform",
    "description": "The character can transform the subject into one of a range of different but related forms, provided that they are existing GM-approved Race Templates and their Template cost is aligned with the effective Attribute Level (1 Level lower). For example, a witch might know Metamorphosis \u2013 Multiform (Farm Animals) Level 3. She could give her victim any farm animal Template that was worth no more than 10 Character Points nor less than -10 Character Points (since the Attribute functions at Level 2 due to the Enhancement).",
    "compatible_with": [
      "metamorphosis"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Area",
    "key": "area",
    "description": "Area defines the radius of influence of the Attribute, which is usually centred on the character.",
    "compatible_with": [
      "control_environment",
      "dimension_walk",
      "dynamic_powers",
      "exorcism",
      "force_field",
      "healing",
      "illusion",
      "metamorphosis",
      "mind_control",
      "nullify",
      "portal",
      "power_flux",
      "power_variation",
      "projection",
      "sensory_block",
      "sixth_sense",
      "telekinesis",
      "telepathy",
      "teleport",
      "unique_attribute",
      "unknown_power",
      "weapon"
    ],
    "source": "BESM4e",
    "picks": 1,
    "max_selections": 6
  },
  {
    "name": "Aura",
    "key": "aura",
    "description": "The Weapon automatically affects anyone who merely touches the character's body (ie. no attack action is needed). An example might be a character that is sheathed in flame or electrified. Aura may not be combined with the Range Enhancement.",
    "compatible_with": [
      "weapon"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Autofire",
    "key": "autofire",
    "description": "Counts as 3 Enhancements (Attribute effectiveness reduced by 3 Levels). The attack consists of a burst of multiple shots like a machine gun or rapid sequence of energy bolts. This allows multiple hits to be scored on a successful attack roll. The character scores a number of hits depending on how successful the attack is: one hit if the attack roll total exceeds the target's defence roll total by 0-3; two hits when exceeding the defence roll by 4-6; three hits when exceeding the defence roll by 7-9; etc. Each hit delivers separate damage, which is important when considering Armour Ratings. A Weapon with Autofire can also be used to spray an area, sweeping it back and forth. When doing so, the Weapon loses the usual benefit of Autofire and instead gains one assignment of the Spreading Enhancement. An Autofire Weapon that has the Ammo Limiter can conserve ammo by firing single shots, which eliminates the Autofire benefits.",
    "compatible_with": [
      "weapon"
    ],
    "source": "BESM4e",
    "picks": 3
  },
  {
    "name": "Blight",
    "key": "blight",
    "description": "The target will suffer double damage (or double effect, when relevant) from a Blight attack if they do not make a successful Body Stat roll to resist its effects. If the roll is successful, the target only suffers one-fifth damage. This Enhancement represents Weapons that might not fully affect the target even when the attack is successful, such as a poisonous attack to which the target could exhibit resistance. The Target Number for the Body Stat roll depends on the number of times Blight is assigned: Average (TN 12) for 1 assignment; Difficult (TN 15) for 2 assignments; and Challenging (TN 18) for 3 assignments. A target's Immutable Attribute (page 99) adds a bonus to resist the effects of Blight.",
    "compatible_with": [
      "weapon"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Blocks Incorporeal",
    "key": "blocks_incorporeal",
    "description": "Prevents incorporeal or energy state characters from passing through.",
    "compatible_with": [
      "force_field"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Blocks Teleport",
    "key": "blocks_teleport",
    "description": "Prevents teleportation into or out of the protected area.",
    "compatible_with": [
      "force_field"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Both Ways",
    "key": "both_ways",
    "description": "The character can change sizes in both directions, instead of being limited to either growing or shrinking.",
    "compatible_with": [
      "size_change"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Complete",
    "key": "complete",
    "description": "This character's resilience is complete and fully adapted to one selected hostile environment or condition. For example, the character could be totally Resilient to all diseases or poisons, not age at all, not require any food or water, survive in total vacuum, etc. The Complete Enhancement can be assigned multiple times if the character is fully Resilient to more than one identified environment.",
    "compatible_with": [
      "resilient"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Contact",
    "key": "contact",
    "description": "The Weapon \u2013 usually a poisonous liquid or plant \u2013 delivers damage through mere contact with the skin that can sometimes even affect animals with thick skin or hide (ie. skin that provides an Armour Rating). One assignment indicates that the target must have extended contact of several minutes with the substance; two assignments delivers its effect with only brief contact. This Enhancement is often associated with the Blight or Drain Enhancements, or the Toxic Limiter.",
    "compatible_with": [
      "weapon"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Contagious",
    "key": "contagious",
    "description": "The attack's damage or other effects will be passed on to others who touch or otherwise contact the target. Anyone affected by the Contagious Weapon may negate the contagion and stop them from spreading it to others by making a successful Average Stat roll (Target Number 12), with no modifier (one assignment), a minor obstacle (two assignments) or major obstacle (three assignments) on the roll. The Stat roll is normally checked against the Body Stat but magical or cybernetic contagion may use Mind or Soul as appropriate. Contagious is often combined with the Toxic Limiter.",
    "compatible_with": [
      "weapon"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Continuing",
    "key": "continuing",
    "description": "This represents poison, pools of acid, flaming liquid, or similar sticky attacks that deliver lingering damage over several rounds. If the initial attack damage penetrates the opponent's Armour Rating, the target will take extra damage over time. At the end of each subsequent round following the attack, the character will suffer a loss of Health Points equal to one-fifth the original damage inflicted. Armour Rating does not protect against this. This continues for one round for each assignment of the Continuing Enhancement until the effect is somehow neutralised (GM's discretion; it should depend on the type of attack and may require several rounds for full neutralisation). This type of Continuing effect only applies to the Weapon's damage and not to the special abilities from other Enhancements. Alternatively, Continuing can be defined as an hourly effect which inflicts the same damage as the original attack every hour after the attack, or a daily effect which inflicts the same damage every day. This variation is only ever one assignment and may best represent a disease or a slow poison attack. Unlike a regular Continuing attack, the hourly and daily damage will continue until the victim is dead or makes a successful Difficult (TN 15) Body Stat roll. The check is made with a major obstacle (page 182) on the Stat roll every hour (for hourly effects) or a minor obstacle every day (for daily effects). This type of Continuing attack applies to both damage and the special effects from other Enhancements such as Drain, Enervation, etc. Until the victim is cured of the Continuing attack, they normally cannot heal the damage related to this attack using any method (GM's discretion).",
    "compatible_with": [
      "weapon"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Difficult to Stop",
    "key": "difficult_to_stop",
    "description": "With this Enhancement, the Reincarnation can only be stopped with tremendous difficulty as best determined by the campaign scope with input from the Game Master.",
    "compatible_with": [
      "reincarnation"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Dimensional",
    "key": "dimensional",
    "description": "Counts as 2 Enhancements (Attribute effectiveness reduced by 2 Levels). The character is not limited to summoning only natural animals but can also summon the maximum number of a variety of weak creatures from other dimensions or planes of existence. When the duration expires, the creatures instantly return to their original locations.",
    "compatible_with": [
      "summon_creatures"
    ],
    "source": "BESM4e",
    "picks": 2
  },
  {
    "name": "Drain",
    "key": "drain",
    "description": "The Weapon causes the victim to lose Points from one Stat (specify Body, Mind, or Soul when designing the attack). A loss of Body may represent decrepitude, disease, rot, poison, or rapid ageing; a loss of Mind can represent insanity, a tranquilliser, or psionic blast; a loss of Soul can represent despair, fear, torment, or corruption. In addition to any Health Points lost, the target loses 1 Point from the specified Stat for each assignment of this Enhancement.",
    "compatible_with": [
      "weapon"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Duration",
    "key": "duration",
    "description": "Duration determines the maximum period of time that the Attribute's effect will influence a target (requires no concentration to maintain after it is activated). Most Attributes indicate in their descriptions how long it operates normally; adding the Duration Enhancement will increase this time.",
    "compatible_with": [
      "control_environment",
      "dynamic_powers",
      "force_field",
      "illusion",
      "merge",
      "metamorphosis",
      "mimic",
      "mind_control",
      "nullify",
      "plant_control",
      "portal",
      "power_flux",
      "power_variation",
      "projection",
      "sensory_block",
      "size_change",
      "summon_creatures",
      "transfer",
      "transmute",
      "unique_attribute",
      "unknown_power",
      "weapon"
    ],
    "source": "BESM4e",
    "picks": 1,
    "max_selections": 10
  },
  {
    "name": "Enervation",
    "key": "enervation",
    "description": "The Weapon drains away the victim's personal energy supply, causing them to become fatigued or despondent. The attack results in a loss of 5 Energy Points every assignment of the Enervation Enhancement, which is in addition to the normal attack damage. Armour, Force Fields, and related Attributes offer protection against Enervation, reducing the Energy Points lost the same way they reduce damage inflicted to Health Points. To ignore ordinary Armour and Force Fields, also assign the Insidious or Psychic Enhancements. To design an attack that only reduces Energy Points without physical injury, create an effective Level -1 Weapon.",
    "compatible_with": [
      "weapon"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Enduring",
    "key": "enduring",
    "description": "With the Enduring Enhancement, the character has ongoing access (for one minute or dramatic scene) to any invoked Attribute with an instant duration.",
    "compatible_with": [
      "mana_flux"
    ],
    "source": "Ikaris",
    "picks": 1
  },
  {
    "name": "Extra Sense",
    "key": "extra_sense",
    "description": "Each time Extra Sense is taken, the Illusions gain one additional sensory component \u2013 sound, smell, touch, or taste \u2013 that must be specified when the Enhancement is assigned.",
    "compatible_with": [
      "illusion"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Fast",
    "key": "fast",
    "description": "Increases the speed of movement.",
    "compatible_with": [
      "flight"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Few Projections",
    "key": "few_projections",
    "description": "The character can maintain 2-3 Projections at the same time. A Projection that represents the image of a group of objects or entities such as a crowd of androids or a furnished office, counts as a single Projection rather than several. If a character is already sustaining their maximum number of Projections and wishes to create another one, an existing Projection must first be dispelled.",
    "compatible_with": [
      "projection"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Field-Penetrating",
    "key": "field_penetrating",
    "description": "Can pierce lower-level Force Fields during movement or attacks.",
    "compatible_with": [
      "force_field"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Flare",
    "key": "flare",
    "description": "If the target is hit and looking in the direction of the attack they may be blinded. The target may resist by succeeding with an average Body Stat roll (Target Number 12) with no modifier (one assignment), a minor obstacle (two assignments), or major obstacle (three assignments) on the roll. The target may also add their Immutable Attribute bonus as appropriate. If the target character fails the roll, they are blinded for a number of rounds equal to amount by which the roll failed. To design an attack that blinds without inflicting other types of damage, create an effective Level -1 Weapon. Flare can also be generalised to cover other sense-overloading attacks (for example, an acoustic attack that causes deafness). A separate Flare Enhancement must be assigned (maximum three assignments total each) for each sense (usually sight or hearing). For example, a moderately blinding and somewhat deafening attack that causes no other damage could be described as Weapon Level 2 \"Cracker\" (Flare: Sight 2, Flare: Hearing) for 4 Character Points (with an effective Level -1).",
    "compatible_with": [
      "weapon"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Flexible",
    "key": "flexible",
    "description": "This Weapon represents long, flexible, or extendible attacks such as a prehensile whip, energy-lash, razor-ribbon, or similar attack mode. A successful attack can trip or disarm an opponent in lieu of delivering damage, with the character suffering a major obstacle (one assignment), minor obstacle (two assignments), or no modifier (three assignments) on the attack roll to reflect the high degree of difficulty and great skill required to execute accurately.",
    "compatible_with": [
      "weapon"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Homing",
    "key": "homing",
    "description": "The attack will seek the target if missed.",
    "compatible_with": [
      "ranged_attack"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Multiple Illusions",
    "key": "multiple_illusions",
    "description": "Allows the character to maintain multiple Illusions at once. Each additional active Illusion reduces the effective Illusion Attribute Level by 1.",
    "compatible_with": [
      "illusion"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Offensive",
    "key": "offensive",
    "description": "The Force Field delivers damage like a weapon when touched.",
    "compatible_with": [
      "force_field"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Potent",
    "key": "potent",
    "description": "Potent is usually only assigned to Level 1 Attributes. To design an Attribute's functionality to match a specific vision for your character, it's sometimes necessary to assign more Limiters than Enhancements. Doing so increases the effective Level of an Attribute beyond the assigned Level. The Potent Enhancement provides a more robust application of the Attribute but reigns in the effective Level to match the player's intention with their character.",
    "compatible_with": [
      "weapon",
      "force_field",
      "flight",
      "illusion",
      "projection",
      "summon_creatures",
      "transfer"
    ],
    "source": "BESM4e",
    "picks": 1,
    "max_selections": 6
  },
  {
    "name": "Range",
    "key": "range",
    "description": "Range is a measure of how far away from the character the centre of an Attribute can be manifested (or fired, in the case of Weapons) and should not be confused with the Area Enhancement.",
    "compatible_with": [
      "control_environment",
      "dynamic_powers",
      "exorcism",
      "force_field",
      "healing",
      "illusion",
      "metamorphosis",
      "mimic",
      "mind_control",
      "nullify",
      "portal",
      "power_flux",
      "power_variation",
      "projection",
      "sensory_block",
      "telekinesis",
      "telepathy",
      "teleport",
      "transfer",
      "transmute",
      "unique_attribute",
      "unknown_power",
      "weapon"
    ],
    "source": "BESM4e",
    "picks": 1,
    "max_selections": 6
  },
  {
    "name": "Regenerating",
    "key": "regenerating",
    "description": "Regains one level of effectiveness per round when regenerated.",
    "compatible_with": [
      "force_field"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Targets",
    "key": "targets",
    "description": "Targets refers to the maximum number of people (or mass of objects, as relevant) that the Attribute can affect.",
    "compatible_with": [
      "dynamic_powers",
      "exorcism",
      "healing",
      "illusion",
      "metamorphosis",
      "mind_control",
      "nullify",
      "portal",
      "power_flux",
      "power_variation",
      "telepathy",
      "teleport",
      "transmute",
      "unique_attribute",
      "unknown_power"
    ],
    "source": "BESM4e",
    "picks": 1,
    "max_selections": 6
  },
  {
    "name": "Major Category",
    "key": "major_category",
    "description": "Broadens Dynamic Powers to a Major Category (for example, Weather, Truth, or Manufacturing). This Enhancement represents a wider scope of influence than a Minor Category and reduces effective level by its picks per BESM rules.",
    "compatible_with": [
      "dynamic_powers"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Primal Category",
    "key": "primal_category",
    "description": "Elevates Dynamic Powers to a Primal Category (for example, Time, Death, or Magic). This Enhancement represents the broadest, most fundamental concepts and reduces effective level by its picks per BESM rules.",
    "compatible_with": [
      "dynamic_powers"
    ],
    "source": "BESM4e",
    "picks": 2
  },
  {
    "name": "Significant Power",
    "key": "significant_power",
    "description": "The organisation to which the character is connected has significantly more influence within the game setting rather than just one with moderate power. In a high school comedy game, for example, the school’s autocratic student council might wield significant power (while in most settings it would be a completely trivial organisation and wouldn’t need the Connected Attribute).",
    "compatible_with": [
      "connected"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Great Power",
    "key": "great_power",
    "description": "Counts as 2 Enhancements (Attribute effectiveness reduced by 2 Levels). The organisation to which the character is connected has an important and diverse role within the game setting and provides the character with much larger advantages than one with only moderate power. For example, a criminal organisation like the Yakuza could be considered to have great power in a modern-day urban Japan setting but merely moderate power in a game about mystical demonologists.",
    "compatible_with": [
      "connected"
    ],
    "source": "BESM4e",
    "picks": 2
  },
  {
    "name": "Quick Change",
    "key": "quick_change",
    "description": "Rather than requiring several seconds, the character can change states nearly instantaneously and may attempt to do so as part of a defence roll against an incoming attack. This Enhancement grants the character minor edge on the defence roll and success indicates the character changed states instead of evading the attack (which may avoid or reduce damage, depending on the state and nature of the attack).",
    "compatible_with": [
      "change_state"
    ],
    "source": "BESM4e",
    "picks": 1
  },
  {
    "name": "Synergistic",
    "key": "synergistic",
    "description": "Enhances Absorption to synergise with a broader set of defensive or energy-managing effects as defined with the GM (for example, clarifying order of operations with Armour/Force Field or how absorbed energy may be routed). This Enhancement reduces effective level by 1 per pick per BESM rules.",
    "compatible_with": [
      "absorption"
    ],
    "source": "BESM4e",
    "picks": 1,
    "max_selections": 3
  }
];

export function getEnhancementByKey(key: string): EnhancementTemplate | undefined {
  return ENHANCEMENTS_LIBRARY.find(e => e.key === key);
}

export function searchEnhancements(query: string): EnhancementTemplate[] {
  const lowercaseQuery = query.toLowerCase();
  return ENHANCEMENTS_LIBRARY.filter(e =>
    e.name.toLowerCase().includes(lowercaseQuery) ||
    e.description.toLowerCase().includes(lowercaseQuery)
  );
} 