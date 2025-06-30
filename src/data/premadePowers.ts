export interface PremadePower {
  id: string;
  name: string;
  category: 'resistance' | 'sensory' | 'movement' | 'matter_control' | 'energy_control' | 'body_control' | 'ranged_attack' | 'mental' | 'body_offensive' | 'body_defensive';
  description: string;
  baseRank: string;
  potentialUses: string[];
  powerStunts: string[];
  enhancements: string[];
  limitations: string[];
  actionType: 'always_on' | 'free' | 'reaction' | 'action' | 'next_turn' | 'one_minute';
  duration: 'instant' | 'concentration' | 'rank_duration' | 'permanent';
  range: 'self' | 'touch' | 'rank_range' | 'area' | 'unlimited';
}

export const PREMADE_POWERS: PremadePower[] = [
  // RESISTANCE POWERS
  {
    id: 'fire_resistance',
    name: 'Resistance to Fire and Heat',
    category: 'resistance',
    description: 'The hero\'s Power Rank acts as a shield against fire and fire-based assaults, diminishing their impact. Additionally, they possess the ability to shrug off heat below their Power Rank threshold.',
    baseRank: 'TY06',
    potentialUses: [
      'Walk through flames unharmed',
      'Resist fire-based attacks',
      'Survive extreme heat environments',
      'Handle molten materials safely'
    ],
    powerStunts: [
      'Fire Immunity: Complete immunity to fire for one round',
      'Heat Vision: See heat signatures through thermal vision',
      'Flame Absorption: Absorb fire attacks to heal'
    ],
    enhancements: [
      'Affects Others: Extend protection to allies',
      'Explosive Resistance: Also protects against explosive heat',
      'Temperature Control: Regulate body temperature'
    ],
    limitations: [
      'Cold Vulnerability: -2CS against cold attacks',
      'Water Weakness: Power reduced in water',
      'Concentration Required: Must focus to maintain'
    ],
    actionType: 'always_on',
    duration: 'permanent',
    range: 'self'
  },
  {
    id: 'mental_resistance',
    name: 'Resistance to Mental Attacks',
    category: 'resistance',
    description: 'The hero\'s Power Rank, always at least one Rank higher than their Psyche, fortifies their mind against mental assaults, superseding standard Psyche checks.',
    baseRank: 'TY06',
    potentialUses: [
      'Resist mind control attempts',
      'Block telepathic intrusion',
      'Maintain mental clarity under psychic assault',
      'Protect thoughts from scanning'
    ],
    powerStunts: [
      'Mental Feedback: Reflect mental attacks back to attacker',
      'Psychic Shield: Create protective barrier for allies',
      'Mind Blank: Become completely undetectable to mental powers'
    ],
    enhancements: [
      'Affects Others: Protect allies\' minds',
      'Feedback: Damage attackers who fail',
      'Selective: Choose which mental effects to resist'
    ],
    limitations: [
      'Emotional Vulnerability: Doesn\'t protect against emotion control',
      'Magic Susceptible: Reduced effectiveness against magical mental attacks',
      'Concentration: Requires focus to maintain maximum protection'
    ],
    actionType: 'always_on',
    duration: 'permanent',
    range: 'self'
  },

  // SENSORY POWERS
  {
    id: 'enhanced_senses',
    name: 'Enhanced Senses',
    category: 'sensory',
    description: 'One or more of the hero\'s primary senses operates at the level of this Power Rank. They utilize this enhanced sense for searching, spotting, and various situations.',
    baseRank: 'TY06',
    potentialUses: [
      'Spot hidden enemies or objects',
      'Track by scent or sound',
      'Detect minute details others miss',
      'Navigate in challenging conditions'
    ],
    powerStunts: [
      'Sensory Overload: Overwhelm enemies with enhanced perception',
      'Danger Sense: Detect incoming threats',
      'Perfect Memory: Remember everything perceived'
    ],
    enhancements: [
      'Multiple Senses: Enhance more than one sense',
      'Range Extension: Increase sensory range',
      'Filtering: Block out unwanted sensory input'
    ],
    limitations: [
      'Sensory Overload: Vulnerable to overwhelming stimuli',
      'Specific Sense: Only one sense enhanced',
      'Environmental: Reduced effectiveness in certain conditions'
    ],
    actionType: 'always_on',
    duration: 'permanent',
    range: 'rank_range'
  },
  {
    id: 'combat_sense',
    name: 'Combat Sense',
    category: 'sensory',
    description: 'This Power counts as TWO random rolls. With a minimum Power Rank always one Rank higher than Intuition, it offers versatile benefits for escaping, initiative, dodging, catching, and evasion.',
    baseRank: 'TY06',
    potentialUses: [
      'Enhanced initiative in combat',
      'Dodge attacks with supernatural awareness',
      'Sense incoming danger',
      'Navigate combat while blinded'
    ],
    powerStunts: [
      'Battle Precognition: See attacks before they happen',
      'Tactical Analysis: Instantly assess combat situations',
      'Weakness Detection: Spot enemy vulnerabilities'
    ],
    enhancements: [
      'Extended Range: Sense threats at greater distances',
      'Multiple Opponents: Track numerous enemies simultaneously',
      'Predictive: Anticipate enemy actions'
    ],
    limitations: [
      'Combat Only: Only functions during combat',
      'Overwhelming: Can be overloaded by too many threats',
      'Concentration: Requires focus to maintain'
    ],
    actionType: 'always_on',
    duration: 'permanent',
    range: 'area'
  },

  // MOVEMENT POWERS
  {
    id: 'flight',
    name: 'Flight',
    category: 'movement',
    description: 'The hero gains the ability to navigate through the air. The specifics of flight are open for definition - wings, rocket propulsion, telekinetic control, or other means.',
    baseRank: 'TY06',
    potentialUses: [
      'Aerial transportation and mobility',
      'Gain tactical advantage in combat',
      'Rescue operations at height',
      'Reconnaissance from above'
    ],
    powerStunts: [
      'Sonic Boom: Break sound barrier for area effect',
      'Aerial Maneuvers: Perform impossible flight patterns',
      'Carrying Capacity: Lift and transport heavy objects'
    ],
    enhancements: [
      'Increased Speed: Fly faster than Power Rank',
      'Stealth Flight: Silent movement through air',
      'Space Flight: Function in vacuum'
    ],
    limitations: [
      'Weather Dependent: Reduced effectiveness in storms',
      'Altitude Limit: Cannot exceed certain height',
      'Wing Dependency: Requires functional wings if applicable'
    ],
    actionType: 'action',
    duration: 'concentration',
    range: 'self'
  },
  {
    id: 'teleportation',
    name: 'Teleportation',
    category: 'movement',
    description: 'Teleportation allows the hero to instantaneously move from one location to another without traversing the space in between. The Power Rank indicates the distance.',
    baseRank: 'TY06',
    potentialUses: [
      'Instant travel across distances',
      'Escape from dangerous situations',
      'Surprise attacks by appearing behind enemies',
      'Bypass obstacles and barriers'
    ],
    powerStunts: [
      'Telefrag: Teleport objects into enemies',
      'Mass Teleport: Bring allies along',
      'Dimensional Hop: Teleport to other dimensions'
    ],
    enhancements: [
      'Precise Targeting: Teleport to exact locations',
      'No Disorientation: Arrive ready for action',
      'Unlimited Range: Teleport anywhere'
    ],
    limitations: [
      'Line of Sight: Can only teleport where you can see',
      'Familiar Locations: Only to places you\'ve been',
      'Disorientation: Confused after teleporting'
    ],
    actionType: 'action',
    duration: 'instant',
    range: 'rank_range'
  },

  // ENERGY CONTROL POWERS
  {
    id: 'electrical_manipulation',
    name: 'Electrical Manipulation',
    category: 'energy_control',
    description: 'The character has mastery over electrical energy. They are immune to electricity up to their Power Rank and can deliver shocking attacks.',
    baseRank: 'TY06',
    potentialUses: [
      'Generate electrical attacks',
      'Control electronic devices',
      'Create electromagnetic fields',
      'Power or disable machinery'
    ],
    powerStunts: [
      'Lightning Storm: Area electrical attack',
      'EMP Burst: Disable all electronics in area',
      'Electric Shield: Protective electrical barrier'
    ],
    enhancements: [
      'Precise Control: Fine manipulation of electrical current',
      'Absorption: Drain power from electrical sources',
      'Conduction: Channel electricity through objects'
    ],
    limitations: [
      'Water Vulnerability: Dangerous when wet',
      'Grounding: Reduced effectiveness when grounded',
      'Overload: Risk of burning out electronics'
    ],
    actionType: 'action',
    duration: 'instant',
    range: 'rank_range'
  },
  {
    id: 'gravity_manipulation',
    name: 'Gravity Manipulation',
    category: 'energy_control',
    description: 'The character possesses control over gravity, enabling them to diminish or increase gravitational effects within their area of influence.',
    baseRank: 'TY06',
    potentialUses: [
      'Create high or low gravity zones',
      'Lift heavy objects with reduced gravity',
      'Pin enemies with increased gravity',
      'Enable flight through gravity negation'
    ],
    powerStunts: [
      'Gravity Well: Create crushing gravitational vortex',
      'Anti-Gravity Field: Negate gravity in large area',
      'Gravitational Lens: Bend light and energy'
    ],
    enhancements: [
      'Selective Effect: Choose what gravity affects',
      'Extended Range: Affect larger areas',
      'Permanent Changes: Create lasting gravitational anomalies'
    ],
    limitations: [
      'Line of Sight: Must see target area',
      'Concentration: Requires constant focus',
      'Mass Limit: Cannot affect objects above certain mass'
    ],
    actionType: 'action',
    duration: 'concentration',
    range: 'area'
  },

  // MENTAL POWERS
  {
    id: 'telepathy',
    name: 'Telepathy',
    category: 'mental',
    description: 'This power enables the hero to transmit thoughts to those who are open to receiving them, though closed or hostile minds may not be receptive.',
    baseRank: 'TY06',
    potentialUses: [
      'Communicate silently with allies',
      'Read surface thoughts of others',
      'Coordinate team actions mentally',
      'Gather information from unwilling subjects'
    ],
    powerStunts: [
      'Mind Link: Permanent connection with ally',
      'Thought Projection: Send complex images and memories',
      'Mental Scream: Psychic attack that stuns'
    ],
    enhancements: [
      'Range Extension: Communicate across vast distances',
      'Multiple Targets: Link with several minds simultaneously',
      'Deep Reading: Access buried memories and secrets'
    ],
    limitations: [
      'Mental Resistance: Blocked by strong-willed individuals',
      'Emotional Feedback: Feel target\'s emotions',
      'Concentration: Requires focus to maintain'
    ],
    actionType: 'action',
    duration: 'concentration',
    range: 'rank_range'
  },
  {
    id: 'telekinesis',
    name: 'Telekinesis',
    category: 'mental',
    description: 'The hero wields telekinesis, granting them the ability to manipulate objects with their mind. Power Rank functions as either Agility for precise tasks or Strength for lifting.',
    baseRank: 'TY06',
    potentialUses: [
      'Move objects without touching them',
      'Create telekinetic barriers',
      'Perform precise manipulations at distance',
      'Lift and throw heavy objects'
    ],
    powerStunts: [
      'TK Flight: Lift yourself to achieve flight',
      'Force Blast: Concentrated telekinetic attack',
      'Molecular Manipulation: Move objects at atomic level'
    ],
    enhancements: [
      'Fine Control: Manipulate multiple small objects',
      'Increased Range: Affect objects at greater distances',
      'Sustained Effect: Maintain telekinetic holds'
    ],
    limitations: [
      'Line of Sight: Must see what you\'re manipulating',
      'Concentration: Lose control if distracted',
      'Weight Limit: Cannot exceed Power Rank lifting capacity'
    ],
    actionType: 'action',
    duration: 'concentration',
    range: 'rank_range'
  },

  // RANGED ATTACK POWERS
  {
    id: 'energy_blast',
    name: 'Energy Blast',
    category: 'ranged_attack',
    description: 'The hero utilizes energy of various forms as a ranged attack, striking on the Energy column of the Battle Effects Chart.',
    baseRank: 'TY06',
    potentialUses: [
      'Direct energy attacks against enemies',
      'Destroy obstacles and barriers',
      'Provide covering fire for allies',
      'Intimidate opponents with displays of power'
    ],
    powerStunts: [
      'Charged Blast: Spend extra time for increased damage',
      'Scatter Shot: Hit multiple targets with reduced damage',
      'Piercing Beam: Ignore armor and barriers'
    ],
    enhancements: [
      'Homing: Blasts track targets automatically',
      'Explosive: Area effect on impact',
      'Penetrating: Ignore certain defenses'
    ],
    limitations: [
      'Energy Source: Requires external power source',
      'Overheating: Risk of burnout with repeated use',
      'Friendly Fire: Risk of hitting allies'
    ],
    actionType: 'action',
    duration: 'instant',
    range: 'rank_range'
  },
  {
    id: 'force_blast',
    name: 'Force Blast',
    category: 'ranged_attack',
    description: 'The hero utilizes pure force as a ranged attack, striking on the Force column of the Battle Effects Chart.',
    baseRank: 'TY06',
    potentialUses: [
      'Knock back enemies without lethal damage',
      'Shatter barriers and obstacles',
      'Create defensive force walls',
      'Push objects and people around'
    ],
    powerStunts: [
      'Force Dome: Create protective barrier around area',
      'Concussive Wave: Area effect force attack',
      'Force Grip: Grab and manipulate at range'
    ],
    enhancements: [
      'Shaped Force: Create complex force constructs',
      'Sustained: Maintain force effects over time',
      'Variable Intensity: Adjust force from gentle to devastating'
    ],
    limitations: [
      'No Penetration: Cannot pass through solid barriers',
      'Visible Effect: Force attacks are clearly visible',
      'Recoil: User experiences opposite force'
    ],
    actionType: 'action',
    duration: 'instant',
    range: 'rank_range'
  },

  // BODY CONTROL POWERS
  {
    id: 'growth',
    name: 'Growth',
    category: 'body_control',
    description: 'The hero can augment their size at will. When enlarged, they can utilize their Power Rank instead of Strength for strength-related tasks.',
    baseRank: 'TY06',
    potentialUses: [
      'Increase physical strength and reach',
      'Intimidate enemies with massive size',
      'Reach high places or see over obstacles',
      'Become harder to miss but stronger'
    ],
    powerStunts: [
      'Selective Growth: Grow only specific body parts',
      'Rapid Growth: Increase size instantly',
      'Density Control: Maintain or increase density while growing'
    ],
    enhancements: [
      'Proportional Strength: Strength increases with size',
      'Maintained Agility: Don\'t lose speed when large',
      'Structural Integrity: Avoid damage from size changes'
    ],
    limitations: [
      'Easier Target: Bonus to hit when enlarged',
      'Structural Damage: Risk damaging surroundings',
      'Clothing/Equipment: Gear may not resize'
    ],
    actionType: 'action',
    duration: 'concentration',
    range: 'self'
  },
  {
    id: 'invisibility',
    name: 'Invisibility',
    category: 'body_control',
    description: 'The hero can render their body invisible to normal sight. Attacks against invisible characters suffer a -4CS penalty.',
    baseRank: 'TY06',
    potentialUses: [
      'Stealth infiltration and reconnaissance',
      'Surprise attacks on enemies',
      'Escape from dangerous situations',
      'Avoid social interactions'
    ],
    powerStunts: [
      'Selective Invisibility: Make only parts invisible',
      'Invisible Objects: Extend invisibility to held items',
      'Blinding Flash: Become visible with stunning effect'
    ],
    enhancements: [
      'Full Spectrum: Invisible to all forms of vision',
      'Sound Dampening: Reduce noise while invisible',
      'Scent Masking: Hide from enhanced senses'
    ],
    limitations: [
      'Visible to Other Senses: Can still be heard, smelled',
      'Concentration: Visibility returns if distracted',
      'Environmental: Footprints, disturbed objects reveal presence'
    ],
    actionType: 'action',
    duration: 'concentration',
    range: 'self'
  },

  // BODY DEFENSIVE POWERS
  {
    id: 'body_armor',
    name: 'Body Armor',
    category: 'body_defensive',
    description: 'The hero gains enhanced protection against both physical and energy assaults. The armor absorbs damage up to the Power Rank number.',
    baseRank: 'TY06',
    potentialUses: [
      'Absorb damage from physical attacks',
      'Resist energy-based assaults',
      'Survive environmental hazards',
      'Protect against area effects'
    ],
    powerStunts: [
      'Reflective Armor: Bounce attacks back at enemies',
      'Adaptive Armor: Become more resistant to repeated attack types',
      'Armor Spikes: Deal damage to attackers in melee'
    ],
    enhancements: [
      'Energy Resistance: Equal protection against energy',
      'Self-Repair: Armor regenerates over time',
      'Lightweight: No penalty to movement or agility'
    ],
    limitations: [
      'Energy Weakness: -2CS against energy attacks',
      'Maintenance Required: Armor degrades without care',
      'Obvious: Clearly visible protective gear'
    ],
    actionType: 'always_on',
    duration: 'permanent',
    range: 'self'
  },
  {
    id: 'regeneration',
    name: 'Regeneration',
    category: 'body_defensive',
    description: 'The hero experiences remarkable regeneration, restoring their Endurance Rank worth of Health every ten Turns while at rest.',
    baseRank: 'TY06',
    potentialUses: [
      'Recover from injuries rapidly',
      'Survive normally fatal wounds',
      'Regrow lost limbs or organs',
      'Maintain peak physical condition'
    ],
    powerStunts: [
      'Combat Regeneration: Heal while fighting',
      'Resurrection: Return from death',
      'Limb Regrowth: Restore severed body parts'
    ],
    enhancements: [
      'Accelerated Healing: Heal faster than normal rate',
      'Disease Immunity: Regenerate away illnesses',
      'Toxin Purging: Heal poison and drug effects'
    ],
    limitations: [
      'Rest Required: Must be inactive to regenerate',
      'Specific Damage: Some attack types prevent healing',
      'Energy Drain: Healing requires significant energy'
    ],
    actionType: 'always_on',
    duration: 'permanent',
    range: 'self'
  },

  // NEW POWERS - Campaign Maximum +1RS
  {
    id: 'aether_wings',
    name: 'Aether Wings',
    category: 'movement',
    description: 'The character can summon ethereal wings that grant the ability to fly, maneuver in the air with agility, and create gusts of wind.',
    baseRank: 'TY06', // Will be adjusted to campaign maximum +1RS
    potentialUses: [
      'Beyond flight, the wings can be used to shield allies',
      'Disperse gas attacks',
      'Generate powerful winds for offensive or diversionary tactics'
    ],
    powerStunts: [
      'Gale Force: Concentrate wind energy to create a focused blast capable of knocking back enemies or clearing debris',
      'Whirlwind Barrier: Spin rapidly, creating a protective vortex around oneself or an ally'
    ],
    enhancements: [
      'Extended Flight: Increase the duration and speed of flight',
      'Stealth Glide: Make the wings nearly silent for stealth missions'
    ],
    limitations: [
      'Energy Drain: Extended use drains the user physically',
      'Material Interference: Cannot summon wings in confined spaces or when heavily encumbered'
    ],
    actionType: 'action',
    duration: 'concentration',
    range: 'self'
  },
  {
    id: 'temporal_shift',
    name: 'Temporal Shift',
    category: 'movement',
    description: 'Allows short bursts of time manipulation, making the user intangible and invisible as they step momentarily into another time stream.',
    baseRank: 'TY06', // Will be adjusted to campaign maximum +1RS
    potentialUses: [
      'Dodging attacks',
      'Bypassing obstacles',
      'Surprise maneuvers'
    ],
    powerStunts: [
      'Reversing an opponent\'s actions, effectively undoing their last move'
    ],
    enhancements: [
      'Extended duration or broader range of time manipulation'
    ],
    limitations: [
      'Time paradoxes risk',
      'Significant cooldown periods'
    ],
    actionType: 'action',
    duration: 'instant',
    range: 'self'
  },
  {
    id: 'elemental_fusion',
    name: 'Elemental Fusion',
    category: 'energy_control',
    description: 'Combines elemental forces (earth, air, fire, water) to create new effects, such as steam blasts or mudslides.',
    baseRank: 'TY06', // Will be adjusted to campaign maximum +1RS
    potentialUses: [
      'Environmental control',
      'Creating barriers',
      'Offensive attacks'
    ],
    powerStunts: [
      'Fusion of all four elements into a devastating Elemental Storm'
    ],
    enhancements: [
      'Increase control over the combined elements or the complexity of fusions'
    ],
    limitations: [
      'Requires access to natural elements',
      'Fusion balance is delicate and can backfire'
    ],
    actionType: 'action',
    duration: 'concentration',
    range: 'area'
  },
  {
    id: 'spectral_chains',
    name: 'Spectral Chains',
    category: 'matter_control',
    description: 'Conjures ethereal chains for binding, lifting, or entangling.',
    baseRank: 'TY06', // Will be adjusted to campaign maximum +1RS
    potentialUses: [
      'Immobilization of foes',
      'Manipulation of objects',
      'Defensive barriers'
    ],
    powerStunts: [
      'Chains that drain energy or strength from those they bind'
    ],
    enhancements: [
      'Length, durability, and control over chains'
    ],
    limitations: [
      'Manifestation requires concentration',
      'Can be dispelled by strong magical defenses'
    ],
    actionType: 'action',
    duration: 'concentration',
    range: 'rank_range'
  },
  {
    id: 'sound_mimicry',
    name: 'Sound Mimicry',
    category: 'sensory',
    description: 'Perfectly mimic any sound or voice heard by the user.',
    baseRank: 'TY06', // Will be adjusted to campaign maximum +1RS
    potentialUses: [
      'Infiltration',
      'Deception',
      'Disorienting foes with overwhelming noise'
    ],
    powerStunts: [
      'Harmonic resonance attack, using sound to shatter objects'
    ],
    enhancements: [
      'Volume control',
      'Ability to store and recall sounds for later use'
    ],
    limitations: [
      'Requires hearing the sound firsthand',
      'Prolonged use can strain the vocal cords'
    ],
    actionType: 'action',
    duration: 'instant',
    range: 'rank_range'
  },
  {
    id: 'empathic_healing',
    name: 'Empathic Healing',
    category: 'body_defensive',
    description: 'Heal others by absorbing their pain or injuries into oneself.',
    baseRank: 'TY06', // Will be adjusted to campaign maximum +1RS
    potentialUses: [
      'Battlefield triage',
      'Alleviating chronic conditions',
      'Emotional relief'
    ],
    powerStunts: [
      'Distributing absorbed pain as a counterattack'
    ],
    enhancements: [
      'Faster recovery from absorbed injuries',
      'Ability to heal more severe conditions'
    ],
    limitations: [
      'Physical and emotional toll on the user',
      'Limits to frequency of use'
    ],
    actionType: 'action',
    duration: 'instant',
    range: 'touch'
  },
  {
    id: 'psychic_constructs',
    name: 'Psychic Constructs',
    category: 'mental',
    description: 'Allows for the creation of tangible objects from psychic energy, shaped by the user\'s imagination.',
    baseRank: 'TY06', // Will be adjusted to campaign maximum +1RS
    potentialUses: [
      'Crafting weapons, shields, or utility objects like bridges',
      'Summoning psychic entities for aid'
    ],
    powerStunts: [
      'Mind Fortress: An impenetrable psychic barrier that can protect an area or group'
    ],
    enhancements: [
      'Durability and complexity of constructs',
      'The ability to maintain multiple constructs simultaneously'
    ],
    limitations: [
      'Constructs dissipate if concentration breaks',
      'Extensive use can lead to mental fatigue'
    ],
    actionType: 'action',
    duration: 'concentration',
    range: 'rank_range'
  },
  {
    id: 'shadow_meld',
    name: 'Shadow Meld',
    category: 'body_control',
    description: 'Merge with shadows, achieving near-invisibility and allowing shadow teleportation in darker environments.',
    baseRank: 'TY06', // Will be adjusted to campaign maximum +1RS
    potentialUses: [
      'Stealth operations',
      'Escaping confinement',
      'Silent takedowns',
      'Rapid traversal via shadows'
    ],
    powerStunts: [
      'Extend shadow melding to become completely intangible for short periods as a Shadow Form'
    ],
    enhancements: [
      'Range and speed of shadow teleportation',
      'The ability to "carry" objects or persons while melding'
    ],
    limitations: [
      'Ineffective in brightly lit areas',
      'Prolonged use can weaken the user\'s connection to the light'
    ],
    actionType: 'action',
    duration: 'concentration',
    range: 'rank_range'
  }
];

export const POWER_CATEGORIES = [
  { id: 'resistance', name: 'Resistance Powers', description: 'Protect against specific forms of attack' },
  { id: 'sensory', name: 'Sensory Powers', description: 'Enhanced or exotic detection abilities' },
  { id: 'movement', name: 'Movement Powers', description: 'Enhanced mobility and transportation' },
  { id: 'matter_control', name: 'Matter Control', description: 'Manipulate physical substances' },
  { id: 'energy_control', name: 'Energy Control', description: 'Control various forms of energy' },
  { id: 'body_control', name: 'Body Control', description: 'Alter your own physical form' },
  { id: 'ranged_attack', name: 'Ranged Attacks', description: 'Projectile and distance weapons' },
  { id: 'mental', name: 'Mental Powers', description: 'Psychic and telepathic abilities' },
  { id: 'body_offensive', name: 'Body Offensive', description: 'Physical combat enhancements' },
  { id: 'body_defensive', name: 'Body Defensive', description: 'Physical protection and healing' }
];

export const ACTION_TYPES = [
  { id: 'always_on', name: 'Always On', description: 'Constantly active, no action required' },
  { id: 'free', name: 'Free Action', description: 'Can be activated without using an action' },
  { id: 'reaction', name: 'Reaction', description: 'Activated in response to events' },
  { id: 'action', name: 'Action', description: 'Requires a standard action to activate' },
  { id: 'next_turn', name: 'Next Turn', description: 'Activates on the following turn' },
  { id: 'one_minute', name: 'One Minute', description: 'Requires one minute to activate' }
];

export const DURATION_TYPES = [
  { id: 'instant', name: 'Instant', description: 'Effect occurs immediately and ends' },
  { id: 'concentration', name: 'Concentration', description: 'Lasts while you concentrate' },
  { id: 'rank_duration', name: 'Rank Duration', description: 'Duration based on power rank' },
  { id: 'permanent', name: 'Permanent', description: 'Effect lasts until dispelled' }
];

export const RANGE_TYPES = [
  { id: 'self', name: 'Self', description: 'Affects only the user' },
  { id: 'touch', name: 'Touch', description: 'Must touch the target' },
  { id: 'rank_range', name: 'Rank Range', description: 'Range based on power rank' },
  { id: 'area', name: 'Area', description: 'Affects a 25\'x25\' area' },
  { id: 'unlimited', name: 'Unlimited', description: 'No range limit' }
];