export interface Perk {
  id: string;
  name: string;
  description: string;
  effect: string;
  cost: number; // Negative picks (cost)
  category: 'combat' | 'social' | 'utility' | 'resources' | 'special';
  prerequisites?: string[];
}

export interface Hitch {
  id: string;
  name: string;
  description: string;
  effect: string;
  benefit: number; // Positive picks (benefit)
  category: 'physical' | 'mental' | 'social' | 'supernatural' | 'limitation';
  severity?: 1 | 2 | 3 | 4; // For variable hitches
  prerequisites?: string[];
}

export const PERK_CATEGORIES = [
  { id: 'combat', name: 'Combat Perks', description: 'Enhance fighting abilities and combat effectiveness' },
  { id: 'social', name: 'Social Perks', description: 'Improve interactions and relationships with others' },
  { id: 'utility', name: 'Utility Perks', description: 'Provide useful abilities and conveniences' },
  { id: 'resources', name: 'Resource Perks', description: 'Enhance wealth, equipment, and material assets' },
  { id: 'special', name: 'Special Perks', description: 'Unique advantages and extraordinary abilities' }
];

export const HITCH_CATEGORIES = [
  { id: 'physical', name: 'Physical Hitches', description: 'Physical limitations and vulnerabilities' },
  { id: 'mental', name: 'Mental Hitches', description: 'Psychological issues and mental limitations' },
  { id: 'social', name: 'Social Hitches', description: 'Social problems and relationship difficulties' },
  { id: 'supernatural', name: 'Supernatural Hitches', description: 'Mystical vulnerabilities and supernatural problems' },
  { id: 'limitation', name: 'Power Limitations', description: 'Restrictions on abilities and powers' }
];

export const PERKS: Perk[] = [
  // COMBAT PERKS
  {
    id: 'alert',
    name: 'Alert',
    category: 'combat',
    description: 'Your heightened awareness means you\'re rarely caught off guard. This constant vigilance allows you to notice even the smallest details others might miss, keeping you one step ahead in many situations.',
    effect: '+1 Column Shift (CS) on Intuition FEATs to notice things or against being surprised.',
    cost: 1
  },
  {
    id: 'ambidexterity',
    name: 'Ambidexterity',
    category: 'combat',
    description: 'You are equally skilled with both hands, eliminating the usual penalty for using your off hand. This can be particularly useful in combat and other precision tasks.',
    effect: 'No penalty for using the off hand.',
    cost: 2
  },
  {
    id: 'double_jointed',
    name: 'Double-Jointed',
    category: 'combat',
    description: 'Your exceptional flexibility allows you to escape from tight situations with ease, providing a significant advantage in combat or stealth scenarios.',
    effect: '+2CS to Escaping attempts.',
    cost: 2
  },
  {
    id: 'durable',
    name: 'Durable',
    category: 'combat',
    description: 'Through either strong bones or dense musculature, you are exceptionally tough, reducing the damage you take from certain types of attacks.',
    effect: '-1RS to damage from Slams and falling.',
    cost: 2
  },
  {
    id: 'fast_exit',
    name: 'Fast Exit',
    category: 'combat',
    description: 'You can quickly retreat from danger, enabling you to reposition or escape more efficiently. This can be a lifesaver in critical moments.',
    effect: 'Move from Striking Distance to Shooting Distance as a Reaction. Opponents with higher Intuition can still react.',
    cost: 2
  },
  {
    id: 'good_reflexes',
    name: 'Good Reflexes',
    category: 'combat',
    description: 'You react quickly to sudden changes and threats, giving you a tactical advantage in combat and other high-stakes situations.',
    effect: 'Bonus to Initiative Roll: +1 (1 PKS), +2 (2 PKS), +3 (3 PKS)',
    cost: 1 // Variable cost
  },
  {
    id: 'hardiness',
    name: 'Hardiness',
    category: 'combat',
    description: 'You possess exceptional robustness and health, allowing you to endure more damage and recover faster from injuries.',
    effect: '+10% permanent bonus to Health.',
    cost: 2
  },
  {
    id: 'high_pain_threshold',
    name: 'High Pain Threshold',
    category: 'combat',
    description: 'You can endure significant pain without faltering, allowing you to continue fighting or performing despite injuries.',
    effect: '+2CS to FEATs related to withstanding pain.',
    cost: 2
  },
  {
    id: 'light_sleeper',
    name: 'Light Sleeper',
    category: 'combat',
    description: 'You wake up easily if approached while asleep, allowing you to react quickly to potential threats.',
    effect: 'Wake up if approached while asleep with an EX20 Intuition FEAT. If the intruder is using the Stealth Talent, this becomes a contested roll.',
    cost: 2
  },
  {
    id: 'master_martial_arts',
    name: 'Master of the Martial Arts (MMA)',
    category: 'combat',
    description: 'Reflecting intense levels of martial arts training, this perk gives you an edge in combat situations without needing extraordinarily high stats. Requires three Martial Arts Talents and an unmodified Fighting Rank of at least RM30. Your character must also have a dedicated Contact as a trainer/group.',
    effect: 'Substitute your Fighting Rank, if higher, for: Strength for Blocking, Agility for Dodging, Agility or Intuition for Initiative, Endurance for Slams, Stuns, and KOs (but not Kills), Intuition for determining Surprise/Blindside.',
    cost: 4,
    prerequisites: ['Three Martial Arts Talents', 'Fighting Rank of at least RM30', 'Dedicated Contact as trainer/group']
  },
  {
    id: 'natural_born_leader',
    name: 'Natural Born Leader',
    category: 'combat',
    description: 'You have an innate ability to lead and inspire others, providing them with tactical advantages in combat and other situations.',
    effect: 'Sacrifice your next Action to give an ally +1CS on theirs. Sacrifice your next Reaction as well for +2CS.',
    cost: 2
  },
  {
    id: 'never_surrender',
    name: 'Never Surrender',
    category: 'combat',
    description: 'When reduced to 0 Health, or less, your character does not fall unconscious but instead keeps fighting until struck again.',
    effect: 'Continue fighting at 0 Health until struck again.',
    cost: 4
  },
  {
    id: 'power_striker',
    name: 'Power Striker',
    category: 'combat',
    description: 'You hit harder than most, delivering powerful unarmed strikes that can overwhelm your opponents. Your blows pack an extra punch, making you a formidable combatant.',
    effect: '+1 Rank Shift (RS) to all Unarmed Damage.',
    cost: 2
  },
  {
    id: 'team_player',
    name: 'Team Player',
    category: 'combat',
    description: 'You excel in supporting your team, enhancing their performance in combat and other group activities.',
    effect: 'Sacrifice your Action to provide an ally within Striking Distance a +1CS to their next attack FEAT.',
    cost: 2
  },
  {
    id: 'taunting',
    name: 'Taunting',
    category: 'combat',
    description: 'You have a knack for attracting attention and distracting opponents, providing tactical advantages for your allies.',
    effect: 'Make a Dynamic FEAT vs. your target to attract attention. If successful, the target must attack you or suffer a -1CS to attack any other target.',
    cost: 1
  },

  // SOCIAL PERKS
  {
    id: 'appeal',
    name: 'Attractive',
    category: 'social',
    description: 'People find you appealing or charismatic, enhancing your social interactions. This natural charm can help you gain favor and influence more easily.',
    effect: '+1CS to Dynamic score for attempts to be charming: +1CS (1 PKS), +2CS (2 PKS), +3CS (3 PKS)',
    cost: 1 // Variable cost
  },
  {
    id: 'charm',
    name: 'Good Luck Charm',
    category: 'social',
    description: 'Your presence inspires your allies, boosting their morale and effectiveness. This natural charisma can significantly enhance your team\'s performance.',
    effect: 'Allies within Personal Distance (5\') always take the higher of their two dice as the tens die.',
    cost: 3
  },
  {
    id: 'fame',
    name: 'Fame',
    category: 'social',
    description: 'You are widely recognized and admired, which can help you gain favor and influence. Your reputation precedes you in many social situations.',
    effect: '+1CS to Response checks for those who know you.',
    cost: 1
  },
  {
    id: 'good_reputation',
    name: 'Good Reputation',
    category: 'social',
    description: 'You are known for your good deeds and positive actions, enhancing your social standing and ability to persuade others.',
    effect: '+1RS to Renown. +1CS on Dynamic Feats for good reputation: +1CS (1 PKS), +2CS (2 PKS), +3CS (3 PKS)',
    cost: 1 // Variable cost
  },
  {
    id: 'likeable',
    name: 'Likeable',
    category: 'social',
    description: 'People naturally find you likeable, enhancing your social interactions and making it easier to form alliances.',
    effect: '+1CS on Dynamic Feats for being charming: +1CS (1 PKS), +2CS (2 PKS), +3CS (3 PKS)',
    cost: 1 // Variable cost
  },
  {
    id: 'pitiable',
    name: 'Pitiable',
    category: 'social',
    description: 'You naturally elicit sympathy and compassion from others, making it easier to win their support and assistance.',
    effect: '+1CS on Dynamic Feats for being pitiable: +1CS (1 PKS), +2CS (2 PKS), +3CS (3 PKS)',
    cost: 1 // Variable cost
  },

  // UTILITY PERKS
  {
    id: 'fast_learner',
    name: 'Fast Learner',
    category: 'utility',
    description: 'You quickly grasp new talents and skills, allowing you to adapt to new challenges more efficiently without needing formal training.',
    effect: 'Learn new Talents without the benefit of a Teacher, provided you have been exposed to someone with the Talent.',
    cost: 2
  },
  {
    id: 'gadgeteer',
    name: 'Gadgeteer',
    category: 'utility',
    description: 'You have a knack for creating and improvising gadgets, allowing you to adapt and overcome technological challenges with ease.',
    effect: '+1CS on Kitbashing FEATs.',
    cost: 1
  },
  {
    id: 'innovative',
    name: 'Innovative',
    category: 'utility',
    description: 'Your creative and inventive mind allows you to perform power stunts more effectively, providing a critical asset in overcoming obstacles.',
    effect: '+1CS on Power Stunt FEATs.',
    cost: 2
  },
  {
    id: 'iron_willed',
    name: 'Iron Willed',
    category: 'utility',
    description: 'Your mind is stronger than average, making you more resistant to mental and domination attacks, as well as stressful situations.',
    effect: '+1CS to resist mental/domination attacks and stressful situations, and +10% to Mind total.',
    cost: 3
  },
  {
    id: 'lucky',
    name: 'Lucky',
    category: 'utility',
    description: 'Good fortune is your constant companion, ensuring better outcomes in various situations.',
    effect: 'Once per encounter, you may invert the dice, choosing either the highest or lowest d10 as the tens die (as per normal rules). May be taken multiple times at 4 PKS per selection, gaining one additional use per encounter for each extra selection.',
    cost: 4
  },
  {
    id: 'no_public_records',
    name: 'No Public Records',
    category: 'utility',
    description: 'No records of your character\'s civilian identity exist, making it difficult for others to track you. This can be advantageous in maintaining anonymity.',
    effect: 'No records of your civilian identity exist. Define why, such as being an alien or someone erasing your records.',
    cost: 1
  },
  {
    id: 'pack_rat',
    name: 'Pack Rat',
    category: 'utility',
    description: 'You collect useful items, always having something handy for any situation. This habit ensures you\'re never unprepared.',
    effect: 'Spend 10 Karma to pull out a mundane item useful in the current situation. The Judge must approve the item.',
    cost: 2
  },
  {
    id: 'photographic_memory',
    name: 'Photographic Memory',
    category: 'utility',
    description: 'You can perfectly memorize anything you choose to focus on, recalling details with precision whenever needed.',
    effect: 'Perfect recall of anything seen or read. Must declare intent to memorize in advance.',
    cost: 2
  },
  {
    id: 'student',
    name: 'Student',
    category: 'utility',
    description: 'While you may start with no initial Talents, your learning curve is accelerated, allowing you to gain new Talents at half the usual cost. This makes you highly adaptable and quick to learn.',
    effect: 'No initial Talents, but may gain Talents at half their cost.',
    cost: 1
  },
  {
    id: 'wary',
    name: 'Wary',
    category: 'utility',
    description: 'You are difficult to deceive, making you more resistant to lies and illusions. Your cautious nature helps you see through deceptions.',
    effect: 'Bonus to disbelieve lies and illusions: +1CS (1 PKS), +2CS (2 PKS), +3CS (3 PKS)',
    cost: 1 // Variable cost
  },
  {
    id: 'water_breathing',
    name: 'Water Breathing',
    category: 'utility',
    description: 'You can breathe and see underwater, allowing you to operate in aquatic environments without difficulty. This perk enhances your adaptability in diverse scenarios.',
    effect: 'Breathe water, see underwater, and survive at great depths comfortably. Gain the Swimming power automatically.',
    cost: 1
  },

  // RESOURCE PERKS
  {
    id: 'authority',
    name: 'Authority',
    category: 'resources',
    description: 'You have recognized policing powers or authority, making it easier to navigate bureaucracies and command respect. This can be useful for dealing with various legal and official matters.',
    effect: 'Gain actual policing powers or some kind of recognizable authority: Local authority (1 PKS), National authority (2 PKS), International authority (3 PKS)',
    cost: 1 // Variable cost
  },
  {
    id: 'base_of_operations',
    name: 'Base of Operations',
    category: 'resources',
    description: 'You own a headquarters that serves as your base of operations. This facility can vary in value and capabilities depending on your resources, providing a secure location for your activities.',
    effect: 'The value of the base depends on your Resources: Resources -2RS (1 PKS), Resources value (2 PKS), Resources +1RS (3 PKS), Resources +2RS (4 PKS). Monthly operation costs are covered or waived.',
    cost: 1 // Variable cost
  },
  {
    id: 'benefits',
    name: 'Benefits',
    category: 'resources',
    description: 'Your position in society provides you with various advantages, such as special licenses or corporate powers. These benefits can significantly aid your endeavors.',
    effect: 'Gain benefits based on your position: Special license (1 PKS), Civil or corporate powers (2 PKS), High rank within an organization (3 PKS), Head of an organization (4 PKS)',
    cost: 1 // Variable cost
  },
  {
    id: 'cash_flow',
    name: 'Cash Flow',
    category: 'resources',
    description: 'You have investments or assets that generate a steady income, increasing your financial stability and providing a buffer in resource-intensive situations.',
    effect: 'Resources +1RS for making Resource FEATs.',
    cost: 1
  },
  {
    id: 'heir_to_fortune',
    name: 'Heir to Fortune',
    category: 'resources',
    description: 'You come from a wealthy background, ensuring a solid financial foundation to support your endeavors. This inheritance provides a significant boost to your resources.',
    effect: 'Initial Resources are a minimum of EX20.',
    cost: 3
  },
  {
    id: 'law_enforcement',
    name: 'Law Enforcement',
    category: 'resources',
    description: 'You are authorized to carry a firearm and make arrests, providing you with legal authority in various jurisdictions. This authority can be invaluable in many situations.',
    effect: 'Legally carry a gun and make arrests: Local area (1 PKS), Federal authority (2 PKS), International authority (3 PKS)',
    cost: 1 // Variable cost
  },
  {
    id: 'patron',
    name: 'Patron',
    category: 'resources',
    description: 'You are financially supported by a wealthy patron, boosting your resources and providing a safety net.',
    effect: 'Resources +1RS for Resource FEATs. Temporary need.',
    cost: 2
  },
  {
    id: 'position',
    name: 'Position',
    category: 'resources',
    description: 'You hold an influential or strategic position, granting you access to restricted areas and valuable information.',
    effect: 'Access to top-secret areas: Limited areas (1 PKS), Broad access (3 PKS)',
    cost: 1 // Variable cost
  },
  {
    id: 'vehicle',
    name: 'Vehicle',
    category: 'resources',
    description: 'You own a special vehicle with various features that enhance your mobility and tactical options. The vehicle\'s value and features depend on your investment.',
    effect: 'Own a vehicle worth up to: EX20 Resources (1 PKS), RM30 Resources (2 PKS), IN40 Resources (3 PKS). Special features can be added for 1 PKS each.',
    cost: 1 // Variable cost
  },

  // SPECIAL PERKS
  {
    id: 'allies',
    name: 'Ally',
    category: 'special',
    description: 'You have a loyal ally who can assist you in various capacities. This ally, controlled by the Judge, tends to follow your requests as long as you maintain their trust and do not disappoint them.',
    effect: 'Gain one or more loyal allies: Sidekick (1 PKS), Partner (2 PKS), Mentor (3 PKS). You create the ally, but the Judge must approve it.',
    cost: 1 // Variable cost
  },
  {
    id: 'alter_ego',
    name: 'Alter Ego',
    category: 'special',
    description: 'Your character can transform into a different physical form, providing a way to travel incognito. This alternate form has its own abilities and stats, and can share Karma with your super-powered self. Technological origin characters may also share Reason, Intuition, Psyche, and Dynamic Ranks.',
    effect: 'Change from super-powered self to a different physical form. The alternate form is created as an NPC with no powers, but Karma can be shared between forms.',
    cost: 2
  },
  {
    id: 'extra_identity',
    name: 'Extra Identity',
    category: 'special',
    description: 'You maintain an additional identity complete with all necessary documentation and backstory, useful for undercover operations or escaping detection.',
    effect: 'Additional identity with all necessary evidence. This can be taken multiple times for more identities.',
    cost: 2
  },
  {
    id: 'good_karma',
    name: 'Good Karma',
    category: 'special',
    description: 'Fortune favors you, increasing your starting Karma pool and rewards. This good luck can provide an edge in various aspects of gameplay.',
    effect: '+10% to starting Karma pool and an additional +10% to all Karma awards.',
    cost: 3
  },
  {
    id: 'mystery_powers',
    name: 'Mystery Powers',
    category: 'special',
    description: 'Some or all of your powers are unknown and are discovered through experience. This can add an element of surprise and discovery to your character\'s development.',
    effect: 'The Judge chooses some or all of the character\'s Powers, which are discovered via trial and error.',
    cost: 3
  }
];

export const HITCHES: Hitch[] = [
  // PHYSICAL HITCHES
  {
    id: 'clumsy',
    name: 'Clumsy',
    category: 'physical',
    description: 'Your character is uncoordinated, leading to frequent mishaps and awkwardness in non-combat situations.',
    effect: '-1CS on Agility FEATs out of combat.',
    benefit: 2
  },
  {
    id: 'impaired_hearing',
    name: 'Impaired Hearing',
    category: 'physical',
    description: 'Your character cannot hear well or at all, significantly affecting their ability to perceive auditory information.',
    effect: 'For 1 PKS, Partial Deafness results in a -1CS on Intuition rolls when listening and avoiding surprise. For 2 PKS, Full Deafness means your character cannot hear or avoid surprise by listening, and they cannot understand spoken speech without seeing the speaker\'s lips. For 3 PKS, Deaf-Mute means your character cannot hear or speak verbally, only making guttural noises to alert someone else.',
    benefit: 1,
    severity: 1 // Variable benefit
  },
  {
    id: 'impaired_mobility',
    name: 'Impaired Mobility',
    category: 'physical',
    description: 'Your character\'s movement is severely restricted due to physical limitations, requiring assistance or devices to move.',
    effect: 'For 2 PKS, they move at half speed. For 3 PKS, your character can only crawl unless using a wheelchair, which allows moving at half speed.',
    benefit: 2,
    severity: 2 // Variable benefit
  },
  {
    id: 'impaired_vision',
    name: 'Impaired Vision',
    category: 'physical',
    description: 'Your character\'s vision is limited or completely impaired, hindering their ability to see and react to their surroundings.',
    effect: 'For 1 PKS, Limited Vision (nearsighted, farsighted) results in a -1CS penalty that can be corrected with eyewear. For 2 PKS, Half-Blindness incurs a -2CS penalty, with corrective lenses reducing this by 1CS. For 3 PKS, Full Blindness means a -3CS penalty and only high-tech devices can assist.',
    benefit: 1,
    severity: 1 // Variable benefit
  },
  {
    id: 'lightweight',
    name: 'Lightweight',
    category: 'physical',
    description: 'Your character, despite their superhuman strength, lacks the ability to deliver impactful blows, reducing their effectiveness in combat.',
    effect: 'Strength is -3RS to Damage. Your character must have a Strength of IN40 or higher to take this Hitch.',
    benefit: 3,
    prerequisites: ['Strength of IN40 or higher']
  },
  {
    id: 'paper_tiger',
    name: 'Paper Tiger',
    category: 'physical',
    description: 'Your character appears tough but is not as resilient as they seem, making them more vulnerable to damage.',
    effect: '-1CS to all Endurance FEATs, including any other penalties.',
    benefit: 2
  },
  {
    id: 'senior_citizen',
    name: 'Senior Citizen',
    category: 'physical',
    description: 'Your character is over 60 years old, and their physical abilities have declined with age, affecting their performance.',
    effect: 'Begin the game with a -1RS on all FASE Ranks (minimum of Feeble). Your character may be retired, living on benefits.',
    benefit: 3
  },
  {
    id: 'slow_healer',
    name: 'Slow Healer',
    category: 'physical',
    description: 'Your character recovers from injuries and illnesses more slowly than others, making them more vulnerable to prolonged damage.',
    effect: '-1CS on all Recovery FEAT results.',
    benefit: 2
  },
  {
    id: 'unusual_appearance',
    name: 'Unusual Appearance',
    category: 'physical',
    description: 'Your character stands out in a crowd, making it difficult to blend in or go unnoticed. This distinctive appearance creates challenges in stealth situations.',
    effect: 'For 1 PKS, your character looks human except for some feature that can be explained away or hidden (at -1CS to such attempts). For 2 PKS, these attempts are at -2CS, and for 3 PKS, they are at -3CS.',
    benefit: 1,
    severity: 1 // Variable benefit
  },

  // MENTAL HITCHES
  {
    id: 'absent_minded',
    name: 'Absent Minded',
    category: 'mental',
    description: 'Your character tends to forget names, schedules, and appointments at the most inopportune times. This forgetfulness can cause significant trouble, especially in critical situations where remembering details is crucial.',
    effect: 'The absent-minded character must make an Average Reason FEAT to remember things, with a -1 Column Shift (CS) penalty.',
    benefit: 1
  },
  {
    id: 'action_addict',
    name: 'Action Addict',
    category: 'mental',
    description: 'Your character thrives on excitement and becomes restless when not engaged in action. They fidget, complain about boredom, and may eventually wander off in search of something thrilling to do.',
    effect: 'In tedious situations, make an Average Psyche FEAT at -1CS. If this continues for an extended period, make another FEAT roll at -3CS or wander off in search of excitement.',
    benefit: 1
  },
  {
    id: 'attitude',
    name: 'Attitude',
    category: 'mental',
    description: 'Your character has a bad attitude that affects everything they say and do. This negative demeanor colors others\' perceptions, making it difficult for your character to be seen in a positive light.',
    effect: 'To act \'nice,\' make an Average Psyche FEAT. If you fail, suffer a -1CS to all Dynamic FEATs with those people.',
    benefit: 1
  },
  {
    id: 'berserk_rage',
    name: 'Berserk Rage',
    category: 'mental',
    description: 'Your character might be overcome by fury when encountering a specific trigger. This uncontrollable rage compels them to attack the source of their anger, regardless of the danger.',
    effect: 'Define what triggers the rage. If you fail a Psyche FEAT, you can do nothing but attack the cause of your anger. The Difficulty depends on the Benefit: Average for 1 PKS, Challenging for 2 PKS, Daunting for 3 PKS, and Desperate for 4 PKS. Roll the FEAT again each Turn until you snap out of the rage.',
    benefit: 1,
    severity: 1 // Variable benefit
  },
  {
    id: 'bully',
    name: 'Bully',
    category: 'mental',
    description: 'Your character cannot stand perceived weakness in others and feels compelled to call it out. This often leads to conflicts and strained relationships.',
    effect: 'When witnessing or believing there is weakness in another, make an Average Psyche FEAT or call out the perceived weakness.',
    benefit: 1
  },
  {
    id: 'code_of_conduct',
    name: 'Code of Conduct',
    category: 'mental',
    description: 'Your character lives by a strict code of ethics or behavior, which can be self-imposed or part of a larger organization. Violating this code is difficult and requires significant mental effort.',
    effect: 'Make an Average Psyche FEAT to act in any way that violates this code.',
    benefit: 2
  },
  {
    id: 'combat_paralysis',
    name: 'Combat Paralysis',
    category: 'mental',
    description: 'Your character tends to freeze in battle, overwhelmed by the chaos and danger. This paralysis can leave them vulnerable at critical moments.',
    effect: 'Make an Average Psyche FEAT each Turn in combat. If you fail, you can take no Actions, not even Movement or Reaction.',
    benefit: 3
  },
  {
    id: 'cowardice',
    name: 'Cowardice',
    category: 'mental',
    description: 'Danger is not your character\'s middle name. They will try to flee from danger or attack from a safe position whenever possible.',
    effect: 'Make an Average Psyche FEAT to stay in a fight without cover. If you fail, use all Actions to get out of danger, no matter the cost.',
    benefit: 2
  },
  {
    id: 'honest_to_a_fault',
    name: 'Honest to a Fault',
    category: 'mental',
    description: 'Your character finds it nearly impossible to lie or deceive, making them an open book and often causing trouble in situations requiring subtlety or subterfuge.',
    effect: '-2CS to any FEATs where you try to misrepresent the truth.',
    benefit: 1
  },
  {
    id: 'loner',
    name: 'Loner',
    category: 'mental',
    description: 'Your character is used to working alone and finds it difficult to collaborate with others, preferring solitude even in team settings.',
    effect: 'Your character can never be part of a Karma Pool.',
    benefit: 2
  },
  {
    id: 'mental_malfunction',
    name: 'Mental Malfunction',
    category: 'mental',
    description: 'Your character has a phobia, obsession, or other mental disorder/behaviour that affects their actions and life.',
    effect: 'When trying to resist the Malfunction, make an Average Psyche FEAT. On a fail, they cannot resist. On a Green result, they can ignore it but suffer a -1CS to all Actions. On a Yellow result, they function normally but must re-roll each Turn. On a Red result, they are immune to the trigger for the remainder of the encounter.',
    benefit: 2
  },
  {
    id: 'naive',
    name: 'Naïve',
    category: 'mental',
    description: 'Your character is innocent, gullible, or overly trusting, believing in the inherent goodness of all creatures.',
    effect: '-2CS to Intuition FEATs regarding lies and in combat surprise situations.',
    benefit: 3
  },
  {
    id: 'nightmares',
    name: 'Nightmares',
    category: 'mental',
    description: 'Your character suffers from nightly nightmares due to past trauma, external forces, or premonitions.',
    effect: 'Each morning, make a Average Psyche FEAT. On a fail, your character suffers -2CS to all Actions for the day. On a Green result, they suffer -1CS. On a Yellow or Red result, there are no side effects.',
    benefit: 4
  },
  {
    id: 'pushover',
    name: 'Pushover',
    category: 'mental',
    description: 'Your character is easily dominated and bullied, making them more susceptible to mental control and coercion.',
    effect: 'Start with a -10% to the total Mind pool and suffer a -1CS to resist mental control/domination.',
    benefit: 2
  },
  {
    id: 'split_personality',
    name: 'Split Personality',
    category: 'mental',
    description: 'Your character has more than one mind, usually due to a mental condition. The personalities often struggle for control, leading to internal conflict.',
    effect: 'Define the trigger for the change. For 2 PKS, it requires a GD10 Intensity Psyche FEAT; for 3 PKS, a RM30 Intensity FEAT; and for 4 PKS, an IN40 Intensity FEAT to resist the change. This does not cause a physical change.',
    benefit: 2,
    severity: 2 // Variable benefit
  },
  {
    id: 'uncreative',
    name: 'Uncreative',
    category: 'mental',
    description: 'Your character struggles with creativity and innovation, making it difficult to perform power stunts.',
    effect: '-1CS to make Power Stunt FEATs.',
    benefit: 2
  },
  {
    id: 'unlucky',
    name: 'Unlucky',
    category: 'mental',
    description: 'Misfortune follows your character, ensuring worse outcomes in various situations.',
    effect: 'Once per encounter, the Judge may invert your dice, choosing either the lowest or highest d10 as the tens die (as per normal rules).',
    benefit: 4
  },
  {
    id: 'zealot',
    name: 'Zealot',
    category: 'mental',
    description: 'Your character believes passionately in a cause or belief, to the point of being willing to die for it. This fanaticism can drive their actions and decisions.',
    effect: 'If you fail an Average Psyche FEAT, you feel compelled to show others the light of your belief, sometimes to a dangerous extent.',
    benefit: 2
  },

  // SOCIAL HITCHES
  {
    id: 'alien',
    name: 'Alien',
    category: 'social',
    description: 'Your character is not from around here, whether they are an extraterrestrial, a time traveler, or from a primitive culture. They struggle to understand the local culture, leading to frequent misunderstandings and awkward interactions.',
    effect: 'Before making a Dynamic FEAT for interactions, make an Average Reason FEAT. If you fail, you cannot make the interaction attempt and must try again.',
    benefit: 2
  },
  {
    id: 'bad_reputation',
    name: 'Bad Reputation',
    category: 'social',
    description: 'Your character has a negative reputation that precedes them, making social interactions more difficult. People view your character with suspicion or disdain due to past actions or rumors.',
    effect: 'Characters usually begin with a Renown of 0, but yours is lower. You must explain why. For 1 PKS, you have a -1CS penalty on Dynamic Feats; for 2 PKS, a -2CS penalty; and for 3 PKS, a -3CS penalty.',
    benefit: 1,
    severity: 1 // Variable benefit
  },
  {
    id: 'debt',
    name: 'Debt',
    category: 'social',
    description: 'Your character begins the game owing money to a person or group, reducing their financial resources.',
    effect: '-1CS to Resource Rolls (-2CS for 2 PKS, -3CS for 3 PKS).',
    benefit: 1,
    severity: 1 // Variable benefit
  },
  {
    id: 'destitute',
    name: 'Destitute',
    category: 'social',
    description: 'Your character has no possessions except for basic clothing and gear, living in poor conditions and struggling to make ends meet.',
    effect: 'At 1 PKS, your character has no money and lives in a rundown area. At 2 PKS, they cannot assume to have even the simplest necessities, neither food nor shelter, and must rely on charities.',
    benefit: 1,
    severity: 1 // Variable benefit
  },
  {
    id: 'jinx',
    name: 'Jinx',
    category: 'social',
    description: 'Your character is a bad luck charm for their allies, causing misfortune to those around them during critical moments.',
    effect: 'Allies within Personal Distance (5\') must take the lowest of their two dice as the tens die.',
    benefit: 3
  },
  {
    id: 'public_id',
    name: 'Public ID',
    category: 'social',
    description: 'Your character\'s identity is publicly known, removing the protection of anonymity and making them a target for enemies and authorities.',
    effect: 'Your character has no secret identity, which makes them an easy target for personal attacks and legal actions.',
    benefit: 2
  },
  {
    id: 'repellant',
    name: 'Repellant',
    category: 'social',
    description: 'People find your character unattractive or off-putting, making social interactions more challenging.',
    effect: '-1RS to Dynamic FEATs (-2RS for 2 PKS, -3RS for 3 PKS).',
    benefit: 1,
    severity: 1 // Variable benefit
  },
  {
    id: 'underage',
    name: 'Underage',
    category: 'social',
    description: 'Your character is not yet an adult, leading to restrictions on their activities and responsibilities.',
    effect: 'For 1 PKS, they are a teenager and must live under adult supervision and attend school. For 3 PKS, they are a child, with their FASE Abilities reduced by -1RS (minimum of Feeble).',
    benefit: 1,
    severity: 1 // Variable benefit
  },
  {
    id: 'unlikeable',
    name: 'Unlikeable',
    category: 'social',
    description: 'People just don\'t like your character, making social interactions and forming alliances more difficult.',
    effect: '-1CS on Dynamic Feats (-2CS for 2 PKS, -3CS for 3 PKS).',
    benefit: 1,
    severity: 1 // Variable benefit
  },

  // SUPERNATURAL HITCHES
  {
    id: 'bad_karma',
    name: 'Bad Karma',
    category: 'supernatural',
    description: 'The universe seems to have it out for you, or you\'re just out of tune with it. This bad luck impacts your starting Karma and the rewards you receive.',
    effect: 'Start with -10% to your Karma Pool and take a -10% penalty to all Karma rewards.',
    benefit: 3
  },
  {
    id: 'contender',
    name: 'Contender',
    category: 'supernatural',
    description: 'Your hero is renowned for a particular skill or Power that others wish to test against. This constant challenge can be both a source of pride and a significant distraction.',
    effect: 'Each session, the Judge makes a FEAT of EX20 vs. Easy to see if a challenger shows up, if the FEAT is Green or higher, they do not show up. If they do not, the Intensity of the check increases by +1 step each session until a challenger arrives, resetting the counter.',
    benefit: 3
  },
  {
    id: 'enemy',
    name: 'Enemy',
    category: 'supernatural',
    description: 'Someone is actively out to harm your character, making life difficult and dangerous. This enemy could be a villain, a rival, or someone with a personal vendetta.',
    effect: 'For 1 PKS, the enemy has -1RS compared to your character\'s highest Rank. For 2 PKS, the enemy has the same value. For 3 PKS, the enemy is +1RS higher. For 4 PKS, the enemy is +2RS higher. Each session, the Judge makes a FEAT of EX20 vs. Easy to see if the enemy shows up, on a Green or higher, they do not. If they do not, the Intensity increases by +1RS each session until the enemy arrives, resetting the counter.',
    benefit: 1,
    severity: 1 // Variable benefit
  },
  {
    id: 'hunted',
    name: 'Hunted',
    category: 'supernatural',
    description: 'Someone—or something—is after you. Whether it\'s a lone assassin, a vengeful rival, a relentless bounty hunter, or a shadowy organization, your pursuer will not stop until they get what they want. Their resources, dedication, and persistence vary, but one thing is certain: they will find you eventually.',
    effect: 'Each session, the Judge makes a FEAT of EX20 vs. Easy to determine if your hunter makes an appearance. On a Green result or higher, they do not appear. If they do not appear, the Difficulty increases by +1 per session until they do, at which point the counter resets. When they appear, their actions depend on their motives—tracking, sabotaging, confronting, or worse.',
    benefit: 2,
    severity: 2 // Variable benefit based on hunter type
  },
  {
    id: 'loved_one',
    name: 'Loved One',
    category: 'supernatural',
    description: 'This is a normal person your character cares about, who either causes trouble or is put in danger because of their relationship with your character.',
    effect: 'Each session, the Judge makes a FEAT of EX20 vs. Easy to see if the Loved One makes an appearance, on a Green or higher they do not. If they do not, the Intensity increases by +1RS each session until they appear, resetting the counter.',
    benefit: 2
  },
  {
    id: 'obligation',
    name: 'Obligation',
    category: 'supernatural',
    description: 'You are required to follow someone\'s instructions, with significant consequences if you fail to comply. This duty can create constant pressure.',
    effect: 'Required to follow someone\'s instructions. +2 Picks if the consequence is getting fired, +3 Picks if personal attack, +4 Picks if Loved Ones are at risk.',
    benefit: 2,
    severity: 2 // Variable benefit
  },
  {
    id: 'relationship',
    name: 'Relationship',
    category: 'supernatural',
    description: 'Your character is involved in a significant relationship that can cause complications, distractions, or put the loved one in danger.',
    effect: 'Each session, the Judge makes a FEAT of EX20 vs. Easy to see if the Relationship makes an appearance. On a Green result, or higher, they do not. If they do not, the Difficulty increases by +1 each session until they appear, resetting the counter.',
    benefit: 2
  },
  {
    id: 'rogues_gallery',
    name: 'Rogues Gallery',
    category: 'supernatural',
    description: 'Your character has a number of supervillains who consider them a primary target, leading to frequent and dangerous encounters.',
    effect: 'Each session, the Judge makes a FEAT of EX20 vs. Easy to see if one or more rogues show up. On a Green result or Higher, no rogue appears. If no rogues appear, the Difficulty increases by +1 each session until they do, resetting the counter. If a Rogue does appear, the Judge makes a Simple FEAT; On a Green result, one rogue appears; on a Yellow, two rogues; on a Red, three or more rogues. If no rogues appear, the Difficulty increases by +1 each session until they do, resetting the counter.',
    benefit: 4
  },
  {
    id: 'secret',
    name: 'Secret',
    category: 'supernatural',
    description: 'Your character is hiding something significant that, if discovered, could have major consequences for them or their loved ones.',
    effect: 'The secret remains hidden at the start of play but may be revealed through the course of the game, impacting the character\'s life significantly.',
    benefit: 2
  },
  {
    id: 'secret_origin',
    name: 'Secret Origin',
    category: 'supernatural',
    description: 'Your character\'s origin story remains unrevealed at the beginning of play. This hidden past could have a significant impact when it comes to light.',
    effect: 'The origin remains unrevealed, with the Judge working out the details to be revealed through gameplay, potentially requiring a retcon rebuild.',
    benefit: 4
  },
  {
    id: 'weirdness_magnet',
    name: 'Weirdness Magnet',
    category: 'supernatural',
    description: 'Strange and unusual events constantly happen around your character, drawing bizarre occurrences and attention.',
    effect: 'This must be approved by the Judge, as strange things happen around your character all the time, making them rather unpopular on most teams.',
    benefit: 4
  },

  // LIMITATION HITCHES
  {
    id: 'normal_human',
    name: 'Normal Human',
    category: 'limitation',
    description: 'Without spells, power suits, or gear, you are an ordinary human. Non-human characters are considered impaired and must adhere to human benchmarks.',
    effect: 'No FASERIPD Rank can exceed human benchmarks.',
    benefit: 2
  },
  {
    id: 'requirement',
    name: 'Requirement',
    category: 'limitation',
    description: 'Your powers require a specific condition to function and losing it can weaken or nullify your abilities. This dependency can create significant challenges.',
    effect: 'Your character needs a regular dose of a specific substance or condition. Without it, their FASE scores drop by one Rank each day until they receive it. Cost depends on the rarity of the substance: 1 PKS if common/legal, 2 PKS if uncommon/legal, 3 PKS if rare/illegal, and 4 PKS if very rare/unique. You add +1 PKS for Monthly, +2 PKS for Weekly, and +3 PKS for Daily.',
    benefit: 2 // Variable benefit based on rarity and frequency
  },
  {
    id: 'susceptible',
    name: 'Susceptible',
    category: 'limitation',
    description: 'You are particularly vulnerable to certain types of attacks, causing you to suffer more damage from those sources. This weakness can be a significant liability.',
    effect: 'Extra effective power source (e.g., Magic, Psionics) causes -4CS on resistances. The source must not be too common or too specific.',
    benefit: 2
  },
  {
    id: 'triggered_powerless',
    name: 'Triggered Powerless',
    category: 'limitation',
    description: 'Your powers are negated when in the range of a specific source, requiring time to recover once out of range. This dependency can create significant vulnerabilities.',
    effect: 'In the range (usually striking distance) of a specific source, all powers are negated. Powers return gradually once out of range, starting with an Endurance FEAT vs. Challenging Difficulty. Benefit depends on the rarity of the substance: 4 PKS if common/legal, 3 PKS if uncommon/legal, 2 PKS if rare/illegal, and 1 PKS if very rare/unique.',
    benefit: 1,
    severity: 1 // Variable benefit
  },
  {
    id: 'unliving',
    name: 'Unliving',
    category: 'limitation',
    description: 'You are immune to mind control and other psionic powers, and do not need food, water, sleep, or oxygen. However, you only heal through specific means.',
    effect: 'Immunity to mind control and other psionic powers unless the power is enhanced to affect them. Requires no food, water, sleep, or oxygen and does not age. Healing only through specific means (technology or occultism).',
    benefit: 3
  },
  {
    id: 'unstable',
    name: 'Unstable',
    category: 'limitation',
    description: 'Your powers do not always work consistently, requiring effort to activate and maintain. This unreliability can be a significant drawback.',
    effect: 'Powers may not work consistently. Requires an Endurance FEAT vs. Excellent Intensity to activate powers, which last for 1d10 turns. Subsequent activations increase difficulty by +1RS.',
    benefit: 4
  },
  {
    id: 'vulnerable',
    name: 'Vulnerable',
    category: 'limitation',
    description: 'You are particularly susceptible to a specific type of attack, power, or item. This vulnerability makes you take significantly more damage from this particular source.',
    effect: '+2RS Damage from a specific type of attack, power, or item (e.g., bullets, fire, sonics, cold, etc...). Benefit depends on the rarity of the substance: 4 PKS if common/legal, 3 PKS if uncommon/legal, 2 PKS if rare/illegal, and 1 PKS if very rare/unique.',
    benefit: 1,
    severity: 1 // Variable benefit
  }
];