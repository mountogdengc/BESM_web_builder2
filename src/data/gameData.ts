import { RankPool, Origin } from '../types/character';

export const RANK_POOLS: Record<string, RankPool> = {
  street: {
    FE02: 0,
    PR04: 0,
    TY06: 999, // Unlimited
    GD10: 3,
    EX20: 2,
    RM30: 1,
    IN40: 0,
    AM50: 0,
    MG75: 0,
    UN100: 0,
    AS150: 0,
    LG200: 0,
    WN500: 0,
    DV1000: 0,
    GL3000: 0,
    CZ5000: 0
  },
  mid: {
    FE02: 0,
    PR04: 0,
    TY06: 999,
    GD10: 5,
    EX20: 4,
    RM30: 3,
    IN40: 2,
    AM50: 1,
    MG75: 0,
    UN100: 0,
    AS150: 0,
    LG200: 0,
    WN500: 0,
    DV1000: 0,
    GL3000: 0,
    CZ5000: 0
  },
  world: {
    FE02: 0,
    PR04: 0,
    TY06: 999,
    GD10: 7,
    EX20: 6,
    RM30: 5,
    IN40: 4,
    AM50: 3,
    MG75: 2,
    UN100: 1,
    AS150: 0,
    LG200: 0,
    WN500: 0,
    DV1000: 0,
    GL3000: 0,
    CZ5000: 0
  },
  godlike: {
    FE02: 0,
    PR04: 0,
    TY06: 999,
    GD10: 11,
    EX20: 10,
    RM30: 9,
    IN40: 8,
    AM50: 7,
    MG75: 6,
    UN100: 5,
    AS150: 4,
    LG200: 3,
    WN500: 2,
    DV1000: 1,
    GL3000: 0,
    CZ5000: 0
  }
};

export const ORIGINS: Origin[] = [
  {
    id: 'artificial',
    name: 'Artificial',
    description: 'You\'re a robot, android, or perhaps some other construct, such as a golem. You are considered to have internal healing circuits or magic that allow you to recover damage. You are immune to Psionic attacks but use Reason to resist anything Stress related that isn\'t psychic.',
    bonuses: [
      { type: 'ability', value: 'any_two_fase', amount: 1 }
    ],
    hitches: ['Unliving'],
    special: ['May not start with Ranks in Psyche', 'Start play with 0 Renown', 'Psyche is always 0']
  },
  {
    id: 'birthright_legacy',
    name: 'Birthright (Legacy)',
    description: 'Be it a twist of genetic fate, your parents were super powered, or for whatever reason you were born with or destined to develop superhuman powers, it is your birthright. Legacies are seen as almost superheroic royalty.',
    bonuses: [
      { type: 'renown', value: 'base', amount: 10 },
      { type: 'talent', value: 'free', amount: 1 },
      { type: 'contact', value: 'free_superhero', amount: 1 }
    ],
    hitches: [],
    special: ['Gain +10 to Renown due to status in superhero community', 'Gain +1 Talent', 'Gain a free Superhero contact']
  },
  {
    id: 'birthright_mutant',
    name: 'Birthright (Mutant)',
    description: 'Be it a twist of genetic fate, your parents were super powered, or for whatever reason you were born with or destined to develop superhuman powers, it is your birthright. Narrowminded folks call Mutants "freak" instead of "hero" as they see you as "not normal" and that something feels off about you.',
    bonuses: [
      { type: 'talent', value: 'free', amount: 1 }
    ],
    hitches: ['Unusual Appearance'],
    special: ['Gain -1RS to Renown due to suspicions of normal humans', 'Gain +1 Talent', 'You do stand-out in a crowd']
  },
  {
    id: 'mystical',
    name: 'Mystical',
    description: 'You have acquired your powers using either spells or magic items. All initial powers are treated as either spells that must be cast, or items obtained by you during your adventures. All powers that depend on an item get the Foci Limitation without benefit.',
    bonuses: [
      { type: 'ability', value: 'psyche', amount: 1 },
      { type: 'talent', value: 'mystical', amount: 1 }
    ],
    hitches: ['Vulnerable'],
    special: ['Gain +1 Rank to Psyche', 'Gain +1 Mystical Talent', 'Vulnerable Hitch is defined as some magic power defined by you']
  },
  {
    id: 'outsider',
    name: 'Outsider',
    description: 'You are a being from another world, or dimension, or even a hidden society on Earth. You could be a Martian, elemental, angel, or devil, for instance - but not human. If you are a human from another dimension or world, do not take this Origin.',
    bonuses: [
      { type: 'ability', value: 'any_faseripd', amount: 1 },
      { type: 'contact', value: 'human_world', amount: 1 }
    ],
    hitches: [],
    special: ['Any powers are either inborn or equipment, and you must decide for each power rolled', 'Gain +1 Rank to any Ability of choice', 'Gain +1 Contact, representing your connection to the human world']
  },
  {
    id: 'technological',
    name: 'Technological',
    description: 'You have acquired your powers using technology. All initial powers must be assigned to weapons, a suit of armor, or other gadgetry that you use. Any powers, and any Ability above Peak-Human, must be represented by high-tech gear.',
    bonuses: [
      { type: 'ability', value: 'reason_or_other', amount: 1 },
      { type: 'talent', value: 'any', amount: 1 }
    ],
    hitches: ['Normal Human'],
    special: ['If you are the creator of your tech, +1 Rank to Reason, if you are just an end user, +1 Rank to any other Ability score', 'Gain +1 Talent', 'All powers must be tech gear', 'Above Peak-Human abilities need tech']
  },
  {
    id: 'trained',
    name: 'Trained',
    description: 'You are a highly skilled human; despite having no powers, you are able to use your training to stand shoulder-to-shoulder with other heroes, often using gear to even the scales.',
    bonuses: [
      { type: 'talent', value: 'training', amount: 1 },
      { type: 'ability', value: 'training_related', amount: 1 }
    ],
    hitches: ['Normal Human'],
    special: ['Gain +1 Talent that represents your training', 'Raise any single Ability, related to your training, by +1 Rank', 'No inherent powers']
  },
  {
    id: 'transformed',
    name: 'Transformed',
    description: 'You were human but became superhuman through some outside agency, often an accident or experiment. This is the most common form of superpowered beings in the Zenith Universe.',
    bonuses: [
      { type: 'ability', value: 'any_faseripd', amount: 1 },
      { type: 'contact', value: 'origin_related', amount: 1 },
      { type: 'talent', value: 'origin_field', amount: 1 }
    ],
    hitches: [],
    special: ['Raise any single FASERIPD Ability by +1 Rank', 'Gain +1 Contact for Free, usually related to your origin event', 'Gain +1 Talent, usually related to the field of your origin event', 'Most common superhuman origin']
  }
];

export const RANK_VALUES = [
  'FE02', 'PR04', 'TY06', 'GD10', 'EX20', 'RM30', 'IN40', 'AM50', 'MG75', 'UN100', 'AS150', 'LG200', 'WN500', 'DV1000', 'GL3000', 'CZ5000'
];

export const ABILITY_NAMES = {
  fighting: 'Fighting',
  agility: 'Agility', 
  strength: 'Strength',
  endurance: 'Endurance',
  reason: 'Reason',
  intuition: 'Intuition',
  psyche: 'Psyche',
  dynamic: 'Dynamic'
};

export interface Calling {
  id: string;
  name: string;
  description: string;
  category: 'heroic' | 'unaligned' | 'villainous';
  karmaRewards: KarmaReward[];
  icon?: string;
}

export interface KarmaReward {
  amount: number;
  description: string;
}

export const CALLINGS: Calling[] = [
  // HEROIC CALLINGS
  {
    id: 'adventurer',
    name: 'Adventurer',
    description: 'Your hero strives to recapture a spirit of adventure that humanity has lost. They will often go to foolhardy ends to revitalize this hedonistic, intrepid spirit.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Offer a direct, blunt approach to a complicated problem' },
      { amount: 5, description: 'Rush in without a plan' },
      { amount: 5, description: 'Make a plan that is high risk' },
      { amount: 10, description: 'Exploit a friend or foe\'s resources to your benefit' },
      { amount: 10, description: 'Succeed at an action against your foe or take damage or fail at a roll while aiding your friend' },
      { amount: 15, description: 'Settle all debts with your friend or foe, ending this phase of your relationship' }
    ]
  },
  {
    id: 'advocate',
    name: 'Advocate',
    description: 'Your hero believes deeply in a cause. They will never knowingly do anything to go against or do harm to the cause and its goals. Whenever possible, they will make the case for their cause to others.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Directly confront an ally over their loyalties' },
      { amount: 5, description: 'Help someone who is trying to get away from their past involvement in dangerous or illicit activities' },
      { amount: 5, description: 'First declare a specific opponent that you will stop at any cost to you' },
      { amount: 10, description: 'Heatedly or violently confront a former ally, dealing them damage or Stress' },
      { amount: 10, description: 'Either defeat an enemy through direct physical confrontation or take a step back and elect to use more subtle methodology to solve a problem' },
      { amount: 15, description: 'Leave an organization because it is corrupt, or you dedicate yourself to a personal mission to root out corruption from within' }
    ]
  },
  {
    id: 'beast_within',
    name: 'Beast Within',
    description: 'Your hero has a savage side that must be kept in check. They must struggle to control these feelings or give in and lose control.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'First declare a character as your emotional ally, and when you assist or gain assistance from them' },
      { amount: 5, description: 'Your power creates unforeseen consequences' },
      { amount: 5, description: 'First describe losing control in a scene' },
      { amount: 10, description: 'Start trouble by punching a bad guy in the face or inflict Stress on a hero who is over-thinking his problems to convince them to get over it' },
      { amount: 10, description: 'Do something in the presence of your emotional ally that you already know they do not approve of' },
      { amount: 15, description: 'Decide that your emotional ally has helped you all that they can, or you believe they have rejected you in terror, and either way you move on from this stage of the relationship' }
    ]
  },
  {
    id: 'boy_scout',
    name: 'Boy Scout',
    description: 'Your hero believes in being a hero more than anything else. They never bend or compromise, they believe in doing what is right and even letting the bad guy get away to save that puppy in traffic. It\'s just the right thing to do. They are an example to other heroes.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Publicly give support to someone not already on your team' },
      { amount: 5, description: 'Help someone who is trying to get away from their past involvement in dangerous or illicit activities' },
      { amount: 5, description: 'Save a bystander while ignoring the villain' },
      { amount: 10, description: 'Publicly take full credit for defeating a superior enemy or acknowledge the aid of your allies' },
      { amount: 10, description: 'Confront a team member about your place on the team' },
      { amount: 15, description: 'Either walk away from your team or join it at a cost to your family or relationships' }
    ]
  },
  {
    id: 'defender',
    name: 'Defender',
    description: 'Your hero does what they do to protect those who cannot protect themselves. They see themselves as the first, last, and best line of defense for the every-day-people of the world. When an ally is about to get blindsided or a villain is about to shoot a hostage, this is the hero who throws themself in the way.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Order an ally out of harm\'s way' },
      { amount: 5, description: 'Protect the innocent bystanders' },
      { amount: 5, description: 'Keep the villain focused on you' },
      { amount: 10, description: 'Interpose yourself between an attack and an ally and take the damage for them' },
      { amount: 10, description: 'Your allies leave you fighting solo against a major foe or threat' },
      { amount: 15, description: 'Survive a major encounter while fighting solo and reunite with your allies, or when your defeat allows an ally to escape' }
    ]
  },
  {
    id: 'fame',
    name: 'Fame',
    description: 'Your hero has an insatiable hunger for fame (and usually the wealth that comes with it). Even once great fame is achieved, it must be outdone.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'First tell someone that you\'re not the hero they think you are' },
      { amount: 5, description: 'Describe how you internalize Stress or trauma due to present circumstances, rather than show it' },
      { amount: 5, description: 'Display dissatisfaction with being left out of something' },
      { amount: 10, description: 'Use your powers in an action scene without taking steps to hide your identity' },
      { amount: 10, description: 'Force your way into a situation you were kept out of' },
      { amount: 15, description: 'Either take charge and become the leader, or you step back and decide to let someone else take the lead' }
    ]
  },
  {
    id: 'great_responsibility',
    name: 'Great Responsibility',
    description: 'Your hero wishes for a normal life but is saddled with superpowers. They feel they must act selflessly, knowing that they hold the power to save lives.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Your power creates unforeseen consequences' },
      { amount: 5, description: 'Lie to an ally' },
      { amount: 5, description: 'Discuss what it means to be a superhero' },
      { amount: 10, description: 'An ally attempts to help you, but in failing to do so, takes damage or faces consequences' },
      { amount: 10, description: 'Belittle or argue with a superhero who disagrees with you or aid a teammate with their personal problems' },
      { amount: 15, description: 'Either decide on your place in the heroic world or decide to leave your heroic legacy behind forever' }
    ]
  },
  {
    id: 'hotshot',
    name: 'Hotshot',
    description: 'Your hero seeks to be the best and make sure everybody knows it. They tend to be arrogant and boastful, but they are also the first one entering the fray and never give up. They might think with their power blasts, but they will never shy away from a fight or a showdown. They are the double-edged sword everyone warns you about.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Relate being surprised by your own newly discovered/granted abilities' },
      { amount: 5, description: 'Show off your powers for a new audience' },
      { amount: 5, description: 'Discuss a battle plan in which you take point, leading the charge' },
      { amount: 10, description: 'Shut down one of your powers and manage to get by without it for a scene' },
      { amount: 10, description: 'Inflict damage on the most potent threat on the battlefield' },
      { amount: 15, description: 'Deliver the final blow on a powerful enemy, or when you are knocked out of the battle and relate how you missed the victory' }
    ]
  },
  {
    id: 'human_nature',
    name: 'Human Nature',
    description: 'Your hero isn\'t fully human and envies the full range of emotions that humans experience. The closer your hero approaches being human, the happier they are.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Express regret for a major decision that you were part of making' },
      { amount: 5, description: 'Try but fail to understand complex emotions' },
      { amount: 5, description: 'Discuss feelings to another character' },
      { amount: 10, description: 'Choose to leave a situation or cut an interaction short in order to deal with something you feel is more important' },
      { amount: 10, description: 'Aid someone in dealing with emotional issues or deep-seated feelings' },
      { amount: 15, description: 'Sacrifice yourself to give your teammates a shot at victory, or fight on so that you\'re the last hero standing' }
    ]
  },
  {
    id: 'idealist',
    name: 'Idealist',
    description: 'Your hero is either a rebel with a cause or really believes in the truth, justice, and liberty for all idea. Whatever cause they fight for, they view it as perfection and strive to uphold it.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Lie to an ally' },
      { amount: 5, description: 'Follow the ideal even when it causes stress to others' },
      { amount: 5, description: 'Assert your worth as a hero or empower someone else to do the same' },
      { amount: 10, description: 'Overcome a Stress or Stun effect to continue on your current course of action, in relation to your ideal' },
      { amount: 10, description: 'Inflict damage or Stress on someone who disparages someone else for who and what they are' },
      { amount: 15, description: 'Are convinced of your unworthiness to continue pursuing super-heroics, or you convince a powerful naysayer of someone\'s right to be a hero or pursue the right thing' }
    ]
  },
  {
    id: 'investigator',
    name: 'Investigator',
    description: 'Your hero wants to know why things are the way they are. Maybe they want to unravel the mysteries of the universe, or maybe they just like a good puzzle to solve. One thing that is guaranteed is that they are a curious type who are only happy when their wits are challenged. As heroes they tend to approach crimefighting like a detective, searching for clues, studying phenomena, and daring to delve into the unknown.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'First strike a foe who cannot see you' },
      { amount: 5, description: 'Investigate a threat to the Earth originating from another dimension' },
      { amount: 5, description: 'Talk about a case in terms of money, irrespective of morality' },
      { amount: 10, description: 'Your allies first confront you about your methods, or you challenge another ally\'s methods because they aren\'t like yours' },
      { amount: 10, description: 'Choose to help people despite your current caseload, or you alienate someone who\'s just trying to support you' },
      { amount: 15, description: 'Ask for help from other heroes to solve a case or walk away from the job to avoid drawing attention to the people around you' }
    ]
  },
  {
    id: 'journeyman',
    name: 'Journeyman',
    description: 'Your hero became a superhero because it was just the right thing to do. They have no grand ideals about who they are. Maybe they like the hours, the costume, or just having something interesting to do, whatever the case, they don\'t strive to be great, but they won\'t let themselves be mediocre.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Say something about how the world has changed for the worse' },
      { amount: 5, description: 'Speak about the events of one of your past missions in a nonchalant way' },
      { amount: 5, description: 'Astutely point out an uncomfortable truth in a situation or someone\'s vice or flaw' },
      { amount: 10, description: 'First use someone\'s personality traits or character flaws against them, dealing them Stress' },
      { amount: 10, description: 'Relate a flashback while helping an ally overcome a problem' },
      { amount: 15, description: 'Resolve the trauma of some past event, or you move on, never to speak of it again' }
    ]
  },
  {
    id: 'justiciar',
    name: 'Justiciar',
    description: 'Your hero believes in the rule of law and that all people must face justice for their crimes. Whether or not your hero believes they are the final authority is a whole other conversation.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Interrupt an operation to stop random crime' },
      { amount: 5, description: 'Rescue a person from the consequences of their actions' },
      { amount: 5, description: 'Run interference for your team with government operatives' },
      { amount: 10, description: 'Apprehend a friend committing a crime' },
      { amount: 10, description: 'Capture someone on law enforcement\'s most wanted list and hand them over to the authorities' },
      { amount: 15, description: 'Convince your team to become part of an official agency and chain of command or cut all ties with official organizations to maintain autonomy' }
    ]
  },
  {
    id: 'juvenile',
    name: 'Juvenile',
    description: 'Your hero recklessly pursues the life of a superhero with the wide-eyed joy of youth. Such an individual is bored easily and doesn\'t listen to instructions very well.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Act against something an older character told you to do (or not do)' },
      { amount: 5, description: 'Talk trash to an opponent who has more Health than you' },
      { amount: 5, description: 'Skip class or schoolwork for superhero work' },
      { amount: 5, description: 'Are caught shirking your responsibilities without a good explanation' },
      { amount: 10, description: 'Refuse to back down when obviously outclassed or overpowered and it either causes you to take damage or allows one of your allies to gain Karma' },
      { amount: 10, description: 'Team up with a new hero or perform some new stunt for the first time and defeat an enemy' },
      { amount: 15, description: 'Either save an adult and prove you\'re mature or completely mess up and prove you\'re not ready' }
    ]
  },
  {
    id: 'lone_wolf',
    name: 'Lone Wolf',
    description: 'Your hero is not a team player and challenges authority at every turn. As much as they say they hate being on a team and all the rest, they will NEVER let they\'re teammates down or leave them in a lurch. Antisocial yes but they always have your back.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'The first time you take on an opponent solo' },
      { amount: 5, description: 'Push back against someone else\'s plans or orders' },
      { amount: 5, description: 'Intimidate a teammate' },
      { amount: 10, description: 'Address your trauma via flashback or heart-to-heart with another character' },
      { amount: 10, description: 'Use physical force (or threat of) to drive people away' },
      { amount: 15, description: 'Join a team or fake your death and cut yourself off from your old life completely' }
    ]
  },
  {
    id: 'mentor',
    name: 'Mentor',
    description: 'Your hero is called to share their experience, wisdom, and knowledge with others. They tend to be an older, seasoned hero, offering instruction and training. Of course, your hero may be younger and less experienced, but simply has a talent and desire for teaching others what they have learned.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Get into an argument with someone you care about over their recklessness' },
      { amount: 5, description: 'First declare to someone that they are under your protection' },
      { amount: 5, description: 'Choose to aid a specific hero for the first time' },
      { amount: 10, description: 'Aid your chosen hero in recovering from wounds or dealing with personal trauma or setbacks' },
      { amount: 10, description: 'Chastise someone under your protection and attempt to discipline them appropriately or first come to their aid' },
      { amount: 15, description: 'Either prepare someone for your eventual death in battle or disown them and leave them to their fate' }
    ]
  },
  {
    id: 'outsider',
    name: 'Outsider',
    description: 'Your hero is hated or feared for some quality, for example, a mutant power or a past allegiance. They may want to be left alone or only ally with those who are free of the bias.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Lie to an ally' },
      { amount: 5, description: 'Are recognized/treated different for being a "sub-class"' },
      { amount: 5, description: 'Attempt to hide who you are, but fail' },
      { amount: 10, description: 'Your lies give you an advantage when dealing with an opponent' },
      { amount: 10, description: 'Choose to grudgingly go along with a plan you find too dangerous, after making your feelings known' },
      { amount: 15, description: 'Reconcile with your ally and move forward to a new stage in your relationship with them or decide things might be too dangerous and break things off' }
    ]
  },
  {
    id: 'pilgrim',
    name: 'Pilgrim',
    description: 'Your hero is from some other place than Earth, journeying to learn more about themselves, other civilizations, and the universe as a whole. They are often detached from the others around them as they think and analyze more than normal, but their quest allows them to be a strong ally as long as they are heading in the same direction. They will often come across as detached from others as they analyze their new environment, but really they are just absorbing everything they can and are still adjusting to local customs and accepted norms. Despite this detachment, their quest for knowledge and understanding makes them a strong ally to those who seek similar goals.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Are confused by local objects and technology' },
      { amount: 5, description: 'Tell someone about the glories of your home world/realm or tell someone from your home about Earth\'s quaint charms' },
      { amount: 5, description: 'Deal damage to a threat by targeting it with powers or gear not native to Earth' },
      { amount: 5, description: 'Deal Stress to an opponent from a realm or world other than Earth' },
      { amount: 10, description: 'Either choose to make Earth your home as a hero of its people or decide that you are on Earth as a superior being to be worshiped or feared' },
      { amount: 10, description: 'Cause an awkward exchange because of your misunderstandings regarding other cultures' },
      { amount: 15, description: 'Abandon your allies to deal with an extradimensional threat elsewhere, or when you abandon your duty to defend the Earth to stick with your teammates' }
    ]
  },
  {
    id: 'redemption',
    name: 'Redemption',
    description: 'Your hero seeks redemption for past crimes, believing the only way to earn it is through good deeds. This kind of hero proves that granting mercy and forgiveness to those who have committed crimes against you can bring a change of heart.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Declare that you aren\'t going to dwell on the negative elements of your past' },
      { amount: 5, description: 'Are forced to think back on your past and focus on your failures' },
      { amount: 5, description: 'Take (possibly violent) action or deal Stress to stop a conversation about your past' },
      { amount: 10, description: 'Your allies and friends have reason to believe that you are giving in to your dark side, or that you might be about to suffer a mental breakdown' },
      { amount: 10, description: 'Give into booze or other vices and push others away, or you embrace your past and step up when it\'s needed most' },
      { amount: 15, description: 'Defeat a villain without sinking into madness or indulging in your darker urges, or you give up on your positive attitude and embrace violent revenge and brooding dark urges' }
    ]
  },
  {
    id: 'revenge',
    name: 'Revenge',
    description: 'Your hero is hellbent on revenge against someone, somewhere, who has crossed them. They spend their days plotting to right the wrong done to them, dedicating their lives to their vengeance, letting it define every aspect of who they are. No move is made without deciding if it brings them closer to or further away from their goal. Ironically, this goal can never be reached, as revenge never brings resolution.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Declare that a villain you\'re facing is an old foe and reveal one of your previous conflicts with them' },
      { amount: 5, description: 'Select the target of your vengeance for some real or perceived slight or action against someone or something you care about' },
      { amount: 5, description: 'Confront an ally who disagrees with your methods and then do things your way whether they like it or not' },
      { amount: 10, description: 'Inflict damage or Stress on someone tied to or interfering with your quest for revenge' },
      { amount: 10, description: 'Take enough Stress or damage from your chosen enemy to be taken down' },
      { amount: 15, description: 'Forgive your chosen foe, or they beg for your forgiveness, and you let them go' }
    ]
  },
  {
    id: 'role_model',
    name: 'Role Model',
    description: 'Your hero symbolizes a race, class, legacy, or community that deserves greater recognition and respect. They act to inspire others, shoulder the burden of expectation, and elevate their people, even if it costs them personally.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Openly express that you represent more than just yourself (a cause, people, history, etc.)' },
      { amount: 5, description: 'Hide personal pain, fear, or anger to maintain a strong public image' },
      { amount: 5, description: 'Take responsibility for a team\'s actions, whether they succeed or fail' },
      { amount: 10, description: 'Face a setback or take Stress while attempting to change the minds of the public or officials in a position of authority' },
      { amount: 10, description: 'Successfully change the opinion of an influential figure, official, or media source through action or dialogue' },
      { amount: 15, description: 'Step down from leadership to protect the movement\'s greater good, even at personal cost, or found or reform a new group or cause to better represent your people and mission' }
    ]
  },
  {
    id: 'soldier',
    name: 'Soldier',
    description: 'Your hero values following or giving orders unless it conflicts with their moral code. They may fight for money or duty, but ultimately they fight for personal validation.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Issue orders, and they are followed' },
      { amount: 5, description: 'Your military affiliation is referenced' },
      { amount: 5, description: 'Defeat a foe without any team member being taken down' },
      { amount: 10, description: 'Follow your superior\'s orders or put their priorities above all else' },
      { amount: 10, description: 'Either convince a hero to join a new team or disband your existing team' },
      { amount: 15, description: 'Stand with your friends regardless of your orders, or you abandon a friend to get the job done' }
    ]
  },
  {
    id: 'thrill_seeker',
    name: 'Thrill-Seeker',
    description: 'Your hero acts because of a hedonistic desire for danger and risk. Events that heighten his or her adrenaline are highly prized.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'First declare a specific opponent that you will stop at any cost' },
      { amount: 5, description: 'First describe your energy powering up in a scene' },
      { amount: 5, description: 'Point out the perilous situation you\'re all in to a teammate' },
      { amount: 10, description: 'Use your powers in an action scene without taking steps to hide your identity' },
      { amount: 10, description: 'Spend a Turn tending to an ally to get them back into the fight' },
      { amount: 15, description: 'An ally you supported is the one to end a serious threat, or you convince the team to regroup in order to be able to fight again at a later time' }
    ]
  },
  {
    id: 'tinkerer',
    name: 'Tinkerer',
    description: 'Your hero loves gadgets. They have the need to know exactly how they work, and once they do, are compelled to improve them by tweaking a little here and a little there. They are especially fond of making entirely new technologies. They are the kind of hero who hesitates to destroy the enemy\'s doomsday device so they can study it, instead. If they can learn what makes it tick, perhaps they can use it for good. Often to the frustration of their teammates, they can be found whiling away their time in labs and machine shops. Just remember, their time spent is how teams get their wonderful toys.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Use your Reason to succeed at a task' },
      { amount: 5, description: 'Convince someone to lend you something valuable' },
      { amount: 5, description: 'Jury-rig something together as a useful tool or weapon' },
      { amount: 10, description: 'Your scientific experiments or Origin gets you or your allies into trouble' },
      { amount: 10, description: 'Either build something powerful with random junk that successfully deals damage or Stress, or your creation blows up in your face (and is shut down or causes you to take damage)' },
      { amount: 15, description: 'Your revelation of a creation either costs you greatly or leads to the ruination of an ally' }
    ]
  },
  {
    id: 'wiseacre',
    name: 'Wiseacre',
    description: 'Your hero sees life as a game rife with opportunities to deliver the perfect punchlines. They know that you just have to get it, and they do. They try never to let anything get them down and always have a quip or a comment for any situation. More than that, they use their lighthearted nature to protect themselves and others from the reality of just how dangerous and brutal the world of superheroes can really be.',
    category: 'heroic',
    karmaRewards: [
      { amount: 5, description: 'Use sarcasm to hide your pain' },
      { amount: 5, description: 'Crack a joke while inflicting damage or Stress on an opponent' },
      { amount: 5, description: 'Someone doesn\'t take you seriously' },
      { amount: 10, description: 'Point out how absurd a situation has become' },
      { amount: 10, description: 'Either fight your way out of a situation to avoid a heart-to-heart (dealing Stress or damage) or calm down and speak to someone about your feelings' },
      { amount: 15, description: 'Either stop joking and declare a situation deadly serious or say the wrong thing and irrevocably damage a relationship' }
    ]
  },

  // UNALIGNED CALLINGS
  {
    id: 'mercenary',
    name: 'Mercenary',
    description: 'Help, hurt, it doesn\'t matter, your character is in it for the money and ONLY the money. Everything else is irrelevant to them.',
    category: 'unaligned',
    karmaRewards: [
      { amount: 5, description: 'Agree to a contract' },
      { amount: 5, description: 'State, "I\'m not getting paid enough for this S**t!"' },
      { amount: 5, description: 'Start a scene working for another character as an employee' },
      { amount: 10, description: 'Renegotiate a contract due to changes in the target' },
      { amount: 10, description: 'Engage with a foe and your employer suffers consequences' },
      { amount: 15, description: 'Either quit working for your employer to join a team as an equal or decline to work with a team in favor of staying in the pay of your employer' }
    ]
  },

  // VILLAINOUS CALLINGS
  {
    id: 'destroyer',
    name: 'Destroyer',
    description: 'Your villain takes great pleasure is smashing things. The feeling of breaking bricks, glass, bones, gives them what they crave, a strong and steady rush!',
    category: 'villainous',
    karmaRewards: [
      { amount: 5, description: 'Break or destroy something that is important to someone else' },
      { amount: 5, description: 'See others running in fear of you' },
      { amount: 10, description: 'Deliver the knockout blow to a Hero' },
      { amount: 10, description: 'Make a Hero stop doing something to save others' },
      { amount: 15, description: 'Either put down a hero for good or leave them alive but broken so they experience your power' }
    ]
  },
  {
    id: 'fallen_angel',
    name: 'Fallen Angel',
    description: 'Your villain used to be idealistic, maybe even a Hero. But then, something happened, usually something tragic. Now they are convinced that the only way for the world to improve is to take it over and force it to follow their beliefs.',
    category: 'villainous',
    karmaRewards: [
      { amount: 5, description: 'Identify an idealistic hero as your target' },
      { amount: 5, description: 'Defeat an idealistic hero' },
      { amount: 10, description: 'Gain control over some large or important asset to forward your plans' },
      { amount: 10, description: 'Get a hero to agree that you are "right"' },
      { amount: 15, description: 'Either double down on a plan or cut your losses and escape to try another day' }
    ]
  },
  {
    id: 'greed',
    name: 'Greed',
    description: 'Your villain cares for only one thing. Money, that\'s all that matters and there\'s never enough, even if they tell themself just one more haul.',
    category: 'villainous',
    karmaRewards: [
      { amount: 5, description: 'Review your surroundings for potential targets for larceny' },
      { amount: 5, description: 'Obtain an item of value from a rival' },
      { amount: 10, description: 'Create a resource or asset that will aid you in stealing/obtaining an item' },
      { amount: 10, description: 'Succeed in making a big score' },
      { amount: 15, description: 'Decide to either get back in "the game," or when you give up your extra-curricular activities in order to focus more on those that count on you' }
    ]
  },
  {
    id: 'master_mind',
    name: 'Master Mind',
    description: 'Your villain is all about how intelligent they think they are and how they can out-smart and out-strategize others.',
    category: 'villainous',
    karmaRewards: [
      { amount: 5, description: 'Identify the "smartest" hero as your opponent' },
      { amount: 5, description: 'Defeat a hero through a well-planed "trap"' },
      { amount: 10, description: 'Gain control over some large or important asset to forward your plans' },
      { amount: 10, description: 'Get a hero to acknowledge your Brilliance' },
      { amount: 15, description: 'Either double down on a plan or cut your losses and escape to try another day' }
    ]
  },
  {
    id: 'monster',
    name: 'Monster',
    description: 'Your villain is a monster, and they live to terrorize others. They take no pleasure from their heinous acts, it\'s just who, or what, they are.',
    category: 'villainous',
    karmaRewards: [
      { amount: 5, description: 'Reject others and act on your own' },
      { amount: 5, description: 'Use physical force (or threat thereof) to drive people away' },
      { amount: 10, description: 'Assist, or gain assistance from, someone else' },
      { amount: 10, description: 'Either accept that the Monster is part or you or you reject your monstrous side in terror' },
      { amount: 15, description: 'Join a team or fake your death and cut yourself off from your old life completely' }
    ]
  },
  {
    id: 'nihilist',
    name: 'Nihilist',
    description: 'Your villain knows that everything ends, nothing lasts, so why bother trying to make it better? Best to help it along if they can.',
    category: 'villainous',
    karmaRewards: [
      { amount: 5, description: 'Destroy something that is important to someone else' },
      { amount: 5, description: 'Target an iconic hero' },
      { amount: 10, description: 'See the recognition of hopelessness in others' },
      { amount: 10, description: 'Destroy a hero' },
      { amount: 15, description: 'Either escape to try again or you realize you\'re wrong and you have to retreat from the world and reconsider your philosophy' }
    ]
  },
  {
    id: 'rex_mundi',
    name: 'Rex Mundi',
    description: 'Your villain believes the world is theirs for the taking. It\'s the natural order of things, afterall.',
    category: 'villainous',
    karmaRewards: [
      { amount: 5, description: 'Issue orders and someone follows them' },
      { amount: 5, description: 'Declare someone a long-time foe' },
      { amount: 10, description: 'Deal trauma to your old foe, or they deal trauma to you' },
      { amount: 10, description: 'Are defeated by that foe or you defeat them in one-on-one combat' },
      { amount: 15, description: 'Either convince a hero to join the team or convince someone to leave the team' }
    ]
  },
  {
    id: 'zealot_villain',
    name: 'Zealot',
    description: 'Your villain is an idealist who imagines a better world. They think they already know the answer to creating that better world, and everyone else had best get in line with their thinking or be dealt with.',
    category: 'villainous',
    karmaRewards: [
      { amount: 5, description: 'Identify the Idealist Calling hero as your target' },
      { amount: 5, description: 'Defeat an Idealist Calling hero' },
      { amount: 10, description: 'Demonstrate the flaw in others\' ideals' },
      { amount: 10, description: 'Get a hero to agree that you are "right"' },
      { amount: 15, description: 'Either double down on your ideal or you realize your ideal is wrong and you have to retreat from the world and reconsider your philosophy' }
    ]
  }
];

export const CALLING_CATEGORIES = [
  { id: 'heroic', name: 'Heroic Callings', description: 'Callings for characters who fight for justice and the greater good' },
  { id: 'unaligned', name: 'Unaligned Callings', description: 'Callings for characters who operate outside traditional hero/villain dynamics' },
  { id: 'villainous', name: 'Villainous Callings', description: 'Callings for characters who pursue selfish or destructive goals' }
];