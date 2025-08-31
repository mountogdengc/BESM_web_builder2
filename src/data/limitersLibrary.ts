export interface LimiterTemplate {
  name: string;
  key: string;
  description: string;
  compatible_with: string[];
  source: string;
  picks: number;
  max_selections?: number;
  assignments?: Record<string, string>;
}

const UNIVERSAL_LIMITERS: LimiterTemplate[] = [
  {
    name: "Activation",
    key: "activation",
    description: "The Attribute requires a high degree of concentration, such as chanting an incantation, focussing personal energies, loading individual shots, preparing ingredients, or programming a computer. The character cannot move or make defence rolls on the same round that they used or activated the Attribute. Activation is appropriate for Attributes that produce instantaneous effects, such as Healing or Weapon, and is also appropriate for ongoing Attributes like Armour or Flight – but only if they were assigned the Deplete, Detectable, Irreversible, or Recovery Limiters as well. Activation is not usually assigned to Attributes that can be kept on indefinitely without inconveniencing the user. Wearable Items are normally assumed to take an appropriate time to put on or remove, so do not assign Activation to Attributes embodied in such Items unless the individual Attributes requires further Activation once the Item is ready to use.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "Spend one round preparing the Attribute before it is used",
      "2": "Spend one minute preparing the Attribute before it is used",
      "3": "Spend one hour preparing the Attribute before it is used"
    }
  },
  {
    name: "Deplete",
    key: "deplete",
    description: "The character’s Energy Points are used to power a particular Attribute. The Energy Points will either be reduced after the Attributes use (for Attributes for immediate effects, such as Teleport and Weapon), or while the Attribute is being used (for Attributes that are ongoing, such as Flight and Undetectable). For more information on Energy Points and their use, see page 195.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "Attributes with immediate effects burn 10 Energy Points for each use (or attempted use); ongoing Attributes burn 10 Energy Point each minute of use",
      "2": "Attributes with immediate effects burn 20 Energy Points for each use (or attempted use); ongoing Attributes burn 5 Energy Point each round of use",
      "3": "Attributes with immediate effects burn 30 Energy Points for each use (or attempted use); ongoing Attributes burn 20 Energy Point each round of use"
    }
  },
  {
    name: "Maximum",
    key: "maximum",
    description: "The Attribute has a maximum effective range or area of effect.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "The character’s Attribute is at Level 2 and always functions at its Maximum effectiveness",
      "2": "The character’s Attribute is at Level 3 or 4 and always functions at its Maximum effectiveness",
      "3": "The character’s Attribute is at Level 5+ and always functions at its Maximum effectiveness"
    }
  },
  {
    name: "Assisted",
    key: "assisted",
    description: "The Attribute requires supporting individuals who must be present for its ongoing function or activation. These assistants cannot be just anyone nearby since they must fulfil some sort of special requirement appropriate to the Attribute. This could be assigned to represent a major magical ritual that requires an entire congregation of chanting acolytes or true believers or an Attribute built into an Item that requires human or animal power (such as Water Speed requiring rowers or a carriage requiring a horse).",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "A single assistant is required for the Attribute to function",
      "2": "A small group of assistants (2-10) is required for the Attribute to function",
      "3": "A large group of assistants (11-100) is required for the Attribute to function"
    }
  },
  {
    name: "Backlash",
    key: "backlash",
    description: "The character suffers an unfortunate side effect whenever the Attribute fails to work. If the character fails their appropriate Stat roll when using the Attribute or badly misses their target when attacking with a Weapon, the character is hit with the energy or essence that would have powered the Attribute’s use. The Backlash could be physical damage, memory loss, Stat drain, disorientation, or many other effects that make the character’s life more difficult. The player and GM should determine the game effect of the Backlash.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "The Backlash occurs if the character fails their roll by an extreme margin (6 or more)",
      "2": "The Backlash occurs if the character fails their roll by a significant margin (3 or more)",
      "3": "The Backlash occurs if the character fails their roll"
    }
  },
  {
    name: "Charges",
    key: "charges",
    description: "The character can only use the specific Attribute occasionally. This may result from a need to recharge the Attribute (or a device), an incredible drain on the character’s internal reserves, a depletion of fuel for a mecha, or a different form of limitation. Charges are normally applied to Attributes with instantaneous effects, such as Jumping or Teleport, or those that have a finite duration per use. The Recovery Limiter (page 152) is usually assigned to Attributes with an ongoing effect, such as Armour or Flight.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "Only use the Attribute four to six times a day (or session)",
      "2": "Only use the Attribute two or three times a day (or session)",
      "3": "Only use the Attribute once a day (or session)"
    }
  },
  {
    name: "Concentration",
    key: "concentration",
    description: "The character must concentrate while using the ongoing Attribute (it does not apply to Attributes with an instantaneous effect). If the character’s concentration is interrupted voluntarily or by an outside event, the Attribute ceases to function.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "Requires slight Concentration. The character can still perform other general actions but cannot perform any combat-related actions or use other Attributes that also require Concentration.",
      "2": "Requires intense Concentration. The character can move at slow speeds and talk with others while using the Attribute but cannot perform any complex actions (including combat) or use any other Attribute.",
      "3": "Requires full Concentration. The character cannot do anything else while using the Attribute and must remain still to devote their full attention to the Attribute."
    }
  },
  {
    name: "Consumable",
    key: "consumable",
    description: "The Attribute requires some form of focus to use properly, which is destroyed when the Attribute is activated. This focus could be anything from candles and incense to a rocket launch gantry.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "Focus is easy to replace",
      "2": "Focus is hard to replace",
      "3": "Focus is very difficult to replace"
    }
  },
  {
    name: "Delay",
    key: "delay",
    description: "The Attribute does not take effect immediately after its use but rather activates some time later. This latency period may provide the targets or other characters time to nullify or otherwise avoid the Attribute’s effect (GM’s discretion). For example, if a young boy is bitten by a vampire and will soon join the ranks of the undead (ie. the vampire used the Metamorphosis Attribute, page 106, with the Delay Limiter), his parents may still have time to take him to a local shrine to exorcise the evil (and thus countering the Metamorphosis before activation).",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "Delay of a few minutes before it takes full effect",
      "2": "Delay of a few hours before it takes full effect",
      "3": "Delay of a few days before it takes full effect"
    }
  },
  {
    name: "Dependent",
    key: "dependent",
    description: "The character cannot use this Attribute unless one or more other Attributes are used at the same time. Dependent is only a Limiter if this use is a significant disadvantage. For example, a character might have Armour that is Dependent upon Flight (the Armour ceases to function when the character is on the ground) but not Flight that is Dependent on Armour (since there is rarely a compelling reason to turn off the Armour Attribute). Dependent is also a valid if one Attribute requires the other to succeed, provided that a roll is required. For example, Mind Control might be Dependent on Metamorphosis – the character can only take control of people after they have transformed the targets. The player must justify the Dependent Limiter to the GM to avoid inappropriate combinations.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "Dependent Attribute does not take effect until one other Attribute is activated",
      "2": "Dependent Attribute does not take effect until two other Attributes are activated",
      "3": "Dependent Attribute does not take effect until three other Attributes are activated"
    }
  },
  {
    name: "Deplete",
    key: "deplete",
    description: "The use of the Attribute depletes the character's resources, such as Energy Points or Health Points. The character must rest for a number of hours equal to the Attribute's Level before regaining the resources.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "Attributes with immediate effects burn 10 Energy Points for each use (or attempted use); ongoing Attributes burn 10 Energy Point each minute of use",
      "2": "Attributes with immediate effects burn 20 Energy Points for each use (or attempted use); ongoing Attributes burn 5 Energy Point each round of use",
      "3": "Attributes with immediate effects burn 30 Energy Points for each use (or attempted use); ongoing Attributes burn 20 Energy Point each round of use",
    }
  },
  {
    name: "Detectable",
    key: "detectable",
    description: "The use of the Attribute is obvious and easily noticed.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "Detectable using 1-2 methods.",
      "2": "Detectable using 3-5 methods.",
      "3": "Detectable using 6-10 methods.",
    }
  },
  {
    name: "Object",
    key: "object",
    description: "The Attribute is tied to a specific object that must be in the character's possession to function.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "The Item’s Attribute still provides moderate benefit to the character.",
      "2": "The Item’s Attribute still provides slight benefit to the character.",
      "3": "The Item’s Attribute hardly provides any benefit to the character.",
    }
  },
  {
    name: "Environmental",
    key: "environmental",
    description: "The Attribute only functions in a specific environment.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Equipment",
    key: "equipment",
    description: "The Attribute requires specific equipment to function.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Semi-Permanent",
    key: "semi_permanent",
    description: "The effects of the Attribute are long-lasting but not permanent.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Imbue",
    key: "imbue",
    description: "Imbue is usually assigned with the Charges Limiter. The character does not use the Attribute themselves directly but instead grants its use to others for the duration of one dramatic scene. Imbue can represent blessings performed by the character for protection, inspirational speeches that encourage others, a special wish-granting ability, technical upgrades performed by the character, etc. This Limiter is often assigned to one of the following Attributes, though the GM may expand this list as desired: Armour, Augmented, Heightened Awareness, Immutable, Massive Damage, Melee Attack, Melee Defence, Mulligan, Ranged Attack, Ranged Defence, Resilient, and Special Movement.",
    compatible_with: ["armour", "augmented", "heightened_awareness", "immutable", "massive_damage", "melee_attack", "melee_defence", "mulligan", "ranged_attack", "ranged_defence", "resilient", "special_movement"],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "Imbue 4-5 people",
      "2": "Imbue 2-3 people",
      "3": "Imbue 1 person"
    }
  },
  {
    name: "Unique",
    key: "unique",
    description: "This covers any and all possible Limiters that an Attribute might possess but are not detailed in the rules. This offers a near-endless number of restrictions and consequently the player and GM should discuss the ramifications of the Unique Limiter.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "Unique Limitation imposes minor restrictions on the Attribute",
      "2": "Unique Limitation imposes moderate restrictions on the Attribute",
      "3": "Unique Limitation imposes major restrictions on the Attribute"
    }
  },
  {
    name: "Irreversible",
    key: "irreversible",
    description: "This Limiter can only be taken in conjunction with Attributes that change the physical appearance or structure of the character, such as Alternate Form, Alternate Identity, Change State, Elasticity, or Undetectable. Once the character has transformed from their normal state, they cannot transform back to a prior form without meeting certain conditions. This might include a magical ritual, work by mechanics or lab technicians, consuming a specific substance, or simply the passage of time.",
    compatible_with: ["alternate_form", "alternate_identity", "change_state", "elasticity", "undetectable"],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "It takes several hours of work or special circumstances to enable the character to transform back to an earlier form",
      "2": "As above, but the process also requires expensive or rare replacement components, ingredients, or prerequisites",
      "3": "As above, but the process takes several days"
    }
  },
  {
    name: "Unpredictable",
    key: "unpredictable",
    description: "The character’s Attribute frequently does not function when desired and requires a successful Stat roll to use. If the Attribute does not have a “Relevant Stat” entry, use the character’s Soul Stat. At the GM’s and player’s discretion, Unpredictable can also represent an Attribute that does not always function in the manner desired. For example, a character with Plant Control might control the wrong plants, or a Force Field might not always appear in the correct place. For this alternative, the Stat roll determines if the Attribute operates properly with a failed roll indicating that it activates in an unexpected manner.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "The character must make a successful average Stat roll (TN 12) to use the Attribute.",
      "2": "The character must make a successful average Stat roll (TN 15) to use the Attribute.",
      "3": "The character must make a successful average Stat roll (TN 18) to use the Attribute."
    }
  },
  {
    name: "Localised",
    key: "localised",
    description: "Only part of the character’s body is affected by a specific Attribute. Localised is most commonly used for the following Attributes: Absorption, Alternate Form, Armour, Change State, Conversion, Resilient, Superstrength, and Undetectable. For example, a character might only receive Armour benefits against abdominal attacks, or possess the ability to turn their left arm invisible only, or have bionic legs with Superstrength, etc.\n\nLOCALISED ITEM ARMOUR\nCreating a vehicle Item that has Armour with one assignment of the Localised Limiter usually indicates that the character rides on top of the vehicle rather than inside it and consequently does not provide full Armour protection (e.g., motorcycles, small motorboats, ultralight aircraft).",
    compatible_with: ["absorption", "alternate_form", "armour", "change_state", "conversion", "resilient", "superstrength", "undetectable"],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "Affects a large part of the body (torso, both legs or arms, etc.)",
      "2": "Affects a small part of the body (one leg or arm, abdomen, chest, head, etc.)",
      "3": "Affects a tiny part of the body (one hand or foot, face, groin, knee, etc.)"
    }
  }
];

export const LIMITERS_LIBRARY: LimiterTemplate[] = [
  ...UNIVERSAL_LIMITERS,

  {
    name: "Both Directions",
    key: "both_directions",
    description: "The Force Field blocks attacks in both directions, preventing the user from attacking while active.",
    compatible_with: ["force_field"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Gap",
    key: "gap",
    description: "The Armour has one or more small, unprotected gaps that can be targeted by a called shot to either reduce its effectiveness by half (attacker suffers a minor obstacle on their roll) or ignore the Armour Rating completely (attacker suffers a major obstacle on their roll).",
    compatible_with: ["armour"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Glide",
    key: "glide",
    description: "The character can only become airborne from a high place or moving start, and must dive or ride thermals to gain speed.",
    compatible_with: ["flight"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Internal",
    key: "internal",
    description: "The Force Field only functions within a specific building or location.",
    compatible_with: ["force_field"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Limited Use",
    key: "limited_use",
    description: "Can only be used a certain number of times per day.",
    compatible_with: ["ranged_attack", "regeneration"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Maintain",
    key: "maintain",
    description: "The character must maintain a minimum forward speed and use a smooth surface for takeoff/landing.",
    compatible_with: ["flight"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Preparation",
    key: "preparation",
    description: "You must prepare before using this ability.",
    compatible_with: ["ranged_attack", "flight"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Road-Bound",
    key: "road_bound",
    description: "Ground Speed only applies on smooth, flat terrain such as roads. Off-road movement is heavily reduced.",
    compatible_with: ["ground_speed"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Situational",
    key: "situational",
    description: "Only works under specific conditions.",
    compatible_with: ["ranged_attack", "regeneration"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Skim",
    key: "skim",
    description: "The character can only hover or fly just above the ground or water surface.",
    compatible_with: ["flight"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Spread",
    key: "spread",
    description: "The character needs ample surrounding space to activate and use their flight effectively.",
    compatible_with: ["flight"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Alt-Munition",
    key: "alt_munition",
    description: "This special type of Limiter is usually only assigned to Items. Some Weapons are designed to fire different types of ammunition for different purposes, such as a tank firing different types of shells from its single main gun. Since Weapon attacks are usually assigned Levels, Enhancements, and Limiters based on their ammunition type, each alternative ammo (which must have a lower Weapon Level than the primary ammunition type) is assigned the Alt-Munition Limiter. Rather than assignments like regular Limiters, tagging a Weapon ammunition type with Alt-Munition instead halves the Weapon Character Point cost. For example, a heavy tank (page 218) uses both sabot and HEAT ammo. Sabot shells are a Level 22 Weapon and HEAT shells are a Level 21 Weapon; consequently HEAT is designated as the Alt-Munition (since the Weapon Level is lower). Normally, a Level 21 Weapon costs 42 Character Points, but the Alt-Munition designation halves the HEAT ammo cost to only 21 Points instead. The Level 22 Weapon sabot still costs the regular 44 Character Points since it is the primary ammunition type.",
    compatible_with: ["weapon", "item"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Ammo",
    key: "ammo",
    description: "The Ammo Limiter – which is often assigned in conjunction with the Range Enhancement – represents the total ammunition typically carried by the character relative to the Weapon's rate of fire. When the Ammo is depleted, the character cannot use the Weapon again until the Ammo is replaced (which usually cannot occur until the current combat or dramatic scene is completed). Note that Ammo does not refer to the number of shots a Weapon can fire with a loaded projectile (which is one for a longbow, six for a revolver pistol, etc.) if additional ammunition is readily available and the Weapon can be reloaded easily to allow continued use. If a Weapon such as a crossbow or cannon has plenty of ammunition available but requires time to reload between shots, assign the Activation Limiter instead. One assignment of Ammo means the Weapon can fire 4-6 shots before ammunition runs out; two assignments means 2-3 shots; and three assignments means only 1 shot. Four assignments of Ammo represents a Weapon that is destroyed after a single use, such as a grenade or mine.",
    compatible_with: ["weapon"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Backblast",
    key: "backblast",
    description: "The Weapon produces some sort of Backblast or other side effect that affects people and objects directly behind the attacker (within 1-2 metres). An example is a rocket launcher that produces a hazardous backblast to anyone standing behind the gunner, with some spells or supernatural abilities potentially having similar risks. With one assignment, such Weapons inflict one-fifth their normal damage (round down) to people or objects caught in the Backblast. With two assignments, the attacking character is also unavoidably caught in their own Weapon Backblast. Backblast cannot normally be combined with a Weapon that has both the Area and Aura Enhancements.",
    compatible_with: ["weapon"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Broad Category",
    key: "broad_category",
    description: "The character's Attribute is restricted to a broad category of targets or subjects, defined when the Limiter is applied. Examples depend on the Attribute: for Mind Control or Telepathy, targets might be 'all humans and similar sapient beings', 'all non-sentient animals', or 'all machine intelligences'; for Transmutation, subjects might be 'metal', 'weapons', 'clothing', 'food', etc. The GM may restrict any categories that seem overly broad or too powerful.",
    compatible_with: ["mind_control", "telepathy", "transmutation"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Conditional",
    key: "conditional",
    description: "Some characters need exposure to a particular substance or energy source in order to regenerate their Health or Energy Points. The speed of this Regeneration depends on the strength of exposure. The substance can be common, such as sunlight or positive emotions, but should not be something that is omnipresent under most practical circumstances (such as breathable air). The GM should rate the strength of exposure to a particular condition or substance using five degrees of intensity, each of which provides a different rate of regeneration: Extremely Weak (1 Point/Level per round), Weak (2 Points/Level per round), Average (3 Points/Level per round), Strong (4 Points/Level per round), or Extremely Strong (5 Points/Level per round). Characters should usually be able to find Average magnitude intensity substances easily. For example, if a character regenerates from sunlight, a sunny day would be sufficient. To continue that particular example, a Strong intensity might be the midday sun at the equator or unfiltered sunlight in space, while an Extremely strong intensity might be sunlight very close to a star (or during daytime on a planet near a star, such as Mercury). Similarly, Weak intensities should be common (indoor light through a window) and extremely weak should be very common (such as any exposure at all to solar radiation). Characters may also find themselves unable to regenerate when the substance is absent (such as at night or when underground). The default assumption is that the substance that triggers the Conditional Regeneration is easy to find (sunlight, noise, heat, an emotion, plants, etc.). If the substance is rare, also take the Environmental Limiter (page 150).",
    compatible_with: ["regeneration"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Emphasised",
    key: "emphasised",
    description: "The Armour is focussed against a particular uncommon attack form such as fire, cold, acid, electricity, etc. It provides double Armour Rating protection against the particular attack form but only half protection against other sources of damage. A character can acquire both Emphasised Armour and ordinary Armour, even at different Levels, by assigning the Armour Attribute twice.",
    compatible_with: ["armour"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Exclusive",
    key: "exclusive",
    description: "The Weapon has no effect on anyone beyond a small class of targets specified when the Weapon Attribute is assigned. One assignment limits the effect to a large target group (such as a common race or ethos), two assignments limits the effect to a small target group (such as a rare race or organisation) and three assignments limits the effect to a single individual (or to a singular position, such as the King of a specific country).",
    compatible_with: ["weapon"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Fieldless",
    key: "fieldless",
    description: "This Limiter can only be assigned if the character or Item also has the Force Field Attribute. The Weapon cannot be used unless all Force Fields are turned off before using the attack. The Force Fields remain off until the character's first opportunity to act in the following combat round.",
    compatible_with: ["weapon", "item", "force_field"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Focussed",
    key: "focussed",
    description: "This Limiter restricts the character to telekinetically moving or sculpting one specific type of matter – such as air, earth, fire, metal, water, wood, etc. – that is selected during character creation. Context is provided below for each of these examples:\nAIR: The character can only move air (or other gases). A cubic metre of air masses about 1.3 kg. Enough air to fill a 3 metre by 3 metre by 3 metre (roughly 1,000 cubic feet) room masses 35 kg.\nEARTH: The character can only move dirt, rock, stone, sand, etc. and cannot affect treated metals such as iron or lead. A cubic metre of packed dirt masses about 2 tonnes; the same mass of concrete masses about 2.5 tonnes, while a cubic metre of solid granite masses about 2.8 tonnes.\nFIRE: The character can only affect flames of an existing fire, or can possibly start small ones (and manipulate them into larger ones, as appropriate) with their mind as well. Since fire does not have mass, the Level indicates the size of the flames that can be controlled and manipulated: small fires at Level 1 (like a candle or match flame), up to a large conflagrations that could encompass an apartment building at Level 6.\nMETAL: The character's Telekinesis only works on metal. This may be a mystical limitation, or it may be the character's Attribute is actually magnetic (or pseudo-magnetic if it works on most metals). A cubic metre of steel masses about 8 tonnes.\nWATER: The character can lift and move water. A cubic metre of water (1,000 litres) masses one tonne while a gallon of water (about 4 litres) masses about 4 kilograms.\nWOOD: The character's Attribute only works on wood (living or dead). This ability is usually mystical in origin and common to druids and woodland spirits. A cubic metre of wood masses just under a tonne.",
    compatible_with: ["telekinesis"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Focussed Damage",
    key: "focussed_damage",
    description: "Additional damage is only inflicted when the character uses one specific class of attacks. For example, it might represent a special talent with a type of weapon (such as guns, swords, bows, etc.), knowledge of a particular unarmed martial arts form, or ability with a particular offensive magical technique (such as fire spells).",
    compatible_with: ["massive_damage", "weapon"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Hands",
    key: "hands",
    description: "The Weapon requires two appropriately sized hands or equivalent appendages/devices to operate and wield properly and is typically not usable with only one hand (either due to extreme weight, size, awkwardness, or design).",
    compatible_with: ["weapon"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Inaccurate",
    key: "inaccurate",
    description: "The Weapon is extremely inaccurate and gives the character a minor obstacle (1 assignment) or major obstacle (2 assignments) on attack rolls (see page 189). Normally only assigned to Items.",
    compatible_with: ["weapon", "item"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Ingest",
    key: "ingest",
    description: "The Weapon – usually a poisonous liquid, powder, or plant – must actually be ingested by the target in order to have an effect. This Limiter is often associated with the Blight and Drain Enhancements, as well as the Toxic Limiter. The nature of the Weapon usually makes it incompatible with the Trap Enhancement.",
    compatible_with: ["weapon"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Narrow Category",
    key: "narrow_category",
    description: "Counts as 2 Limiters (Attribute effectiveness increased by 2 Levels). The character's Attribute is restricted to a narrow category of targets, such as 'any reptile', 'any male', or 'any faeries'. The specific category is defined when the Limiter is applied.",
    compatible_with: ["mind_control", "telepathy"],
    source: "BESM4e",
    picks: 2
  },
  {
    name: "Narrow Category",
    key: "narrow_category_summoning",
    description: "The summoning is restricted to a narrow category of animals or creatures, such as mammals, insects, reptiles, amphibians, fish, avians, micro-demons, fae, etc.",
    compatible_with: ["summon_creatures"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Non-Penetrating",
    key: "non_penetrating",
    description: "The Weapon has an inferior ability to penetrate existing Armour and Force Fields (with Armour Ratings of at least 5 AR) to inflict damage. Examples include unarmed attacks, shotgun blasts, hollow-point bullets, bated swords, caltrops, a storm of icicles, etc. The Armour Rating of Armour and Force Fields is increased by 10 against such Weapons each time Non-Penetrating is assigned. For example, two assignments of Non-Penetrating increase the target's chainmail Armour Rating by 20. This Limiter can only be assigned to Weapons that are somehow reduced in effectiveness by a target's Armour Rating, and consequently cannot be assigned to those with Enhancements such as Insidious and Quake.",
    compatible_with: ["weapon"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Nonadjacent",
    key: "nonadjacent",
    description: "The character is only Undetectable at distances exceeding a few metres. At close range, the character can be perceived as normal or with a minor or major obstacle (page 182) to the Stat rolls of those nearby.",
    compatible_with: ["undetectable"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Optimised",
    key: "optimised",
    description: "Counts as 2 Limiters (Attribute effectiveness increased by 2 Levels). Similar to the Emphasised Limiter with double Armour Rating protection but the Armour provides no protection against sources of damage other than the uncommon attack form.",
    compatible_with: ["armour"],
    source: "BESM4e",
    picks: 2
  },
  {
    name: "Single Category",
    key: "single_category_mind_control",
    description: "Counts as 4 Limiters (Attribute effectiveness increased by 4 Levels). The character's Mind Control is restricted to a single targetted group, such as members of the character's family, or mutants with a specific gene, or poodles.",
    compatible_with: ["mind_control"],
    source: "BESM4e",
    picks: 4
  },
  {
    name: "Single Category",
    key: "single_category_summoning",
    description: "Counts as 3 Limiters (Attribute effectiveness increased by 3 Levels). The summoning is restricted to a single category of animals or creatures, such as poodles, tigers, rats, fire ants, crocodiles, tree frogs, hammerhead sharks, eagles, blood imps, water pixies, etc.",
    compatible_with: ["summon_creatures"],
    source: "BESM4e",
    picks: 3
  },
  {
    name: "Single Category",
    key: "single_category_telepathy",
    description: "Counts as 4 Limiters (Attribute effectiveness increased by 4 Levels). The character's Telepathy is restricted to a single targetted group, such as family members, or mutants with a specific gene, or poodles.",
    compatible_with: ["telepathy"],
    source: "BESM4e",
    picks: 4
  },
  {
    name: "Specific Attribute (Transfer)",
    key: "specific_attribute_transfer",
    description: "Counts as 2 Limiters (Attribute effectiveness increased by 2 Levels). The character can only transfer one of their Attributes, the identity of which must be specified when this ability is assigned during character creation.",
    compatible_with: ["transfer"],
    source: "BESM4e",
    picks: 2
  },
  {
    name: "Specific Category",
    key: "specific_category_mind_control",
    description: "Counts as 3 Limiters (Attribute effectiveness increased by 3 Levels). The character's Mind Control is restricted to a specific category of targets, such as \"dogs\" or \"people obsessed with beauty\" or \"any being, but only on Sundays\".",
    compatible_with: ["mind_control"],
    source: "BESM4e",
    picks: 3
  },
  {
    name: "Specific Category",
    key: "specific_category_summoning",
    description: "Counts as 2 Limiters (Attribute effectiveness increased by 2 Levels). The summoning is restricted to a specific category of animals or creatures, such as dogs, cats, rodents, ants, bees, large reptiles, frogs, sharks, birds of prey, imps, pixies, etc.",
    compatible_with: ["summon_creatures"],
    source: "BESM4e",
    picks: 2
  },
  {
    name: "Specific Category",
    key: "specific_category_telepathy",
    description: "Counts as 3 Limiters (Attribute effectiveness increased by 3 Levels). The character's Telepathy is restricted to a specific category of targets, such as \"dogs\" or \"people obsessed with beauty\" or \"any being, but only on Sundays\".",
    compatible_with: ["telepathy"],
    source: "BESM4e",
    picks: 3
  },
  {
    name: "Stoppable",
    key: "stoppable",
    description: "Stoppable is only assigned to Weapons that also have the Range Enhancement. These Weapons fire projectiles or energy bolts that are sufficiently massive and slow enough to be shot down since the attack does not reach the target quickly. One assignment means the attack takes one round to reach its destination; two assignments means the attack takes 5 rounds; three assignments means the attack takes one minute; four assignments means the attack takes one hour. Thus, a cannon shell, bullet, or lightning bolt would usually not qualify since the projectiles travel incredibly quickly over a short distance, but a guided missile (fast, but travels a long distance) or fireball (short distance, but may travel slowly) might have Stoppable. Attacking the Stoppable projectile requires a successful attack with a major obstacle (page 182) on the attack roll. Furthermore, the defending Weapon attack must deliver at least 10 damage to the Stoppable projectile for each Level of the Stoppable Weapon or the projectile is not intercepted. For example, an attack must inflict at least 60 damage to a Level 6 Weapon with the Stoppable Enhancement in order to block/intercept/destroy it.",
    compatible_with: ["weapon"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Targetted Damage",
    key: "targetted_damage",
    description: "Additional damage is only inflicted when the character attacks a specific type of foe. For example, it might represent a holy avenger who delivers extra damage against undead creatures, a galactic hunter who greatly understand the physiology of an alien species, an orphaned barbarian who likes to beat on members of the invading clan that killed their family and destroyed their village, or an android programmed to destroy competing AIs with great efficiency.",
    compatible_with: ["massive_damage", "weapon"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Toxic",
    key: "toxic",
    description: "The Weapon is a gas, toxin, biological agent, sound, radiation, or other harmful effect that only damages living things. One assignment means that targets who have the appropriate Resilient Attribute are completely immune to its effects. Two assignments means that a target who is expecting the attack can also render themselves immune for at least one round (usually enough time to escape) if they had prepared for the attack by taking a simple precaution such as holding one's breath or using a wet rag to resist a toxic gas.",
    compatible_with: ["weapon"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Unique (Weapon Limiter)",
    key: "unique_weapon_limiter",
    description: "The attack has some other unspecified limitation, which is subject to GM approval. Examples could include a weapon that fires in a random direction, one that is extremely costly to operate, an attack that drains Heath Points from the user, etc. The number of Unique Limiter assignments required is determined by the GM based on the ineffectiveness of the Unique Weapon.",
    compatible_with: ["weapon"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Unreliable",
    key: "unreliable",
    description: "Any time an Unreliable Weapon is used and the attack roll results in an unmodified (or \"natural\") 2, the attack fails to take place and the Weapon burns out, jams, overheats, or otherwise malfunctions. For two assignments, an unmodified roll of 2 or 3 produces the same results and for three assignments, unmodified rolls of 2, 3, or 4 also trigger the malfunction. The Weapon will not work again until some condition is fulfilled as determined by the GM. For example, repairing a technological weapon may require a skilled individual to make a successful average Mind Stat roll (Target Number 12). Other remedies might be appropriate for recovering different attacks, such as a supernatural monster whose breath weapon has \"burned out\" might have to eat a hearty meal first.",
    compatible_with: ["weapon"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Activation",
    key: "activation",
    description: "The ability requires time to prepare before use.",
    compatible_with: ["ranged_attack", "flight", "force_field"],
    source: "BESM4e",
    picks: 1,
    max_selections: 1,
    assignments: {
      "1": "Requires 1 round of preparation time before use.",
      "2": "Requires 1 minute of preparation time before use.",
      "3": "Requires 10 minutes of preparation time before use."
    }
  },
  {
    name: "Charges (4-6/day)",
    key: "charges_1",
    description: "Attribute can only be used occasionally (due to recharge, drain, fuel, etc.). Can use the Attribute four to six times a day (or session). (Usually for instantaneous/finite duration effects like Jumping/Teleport; ongoing effects typically use Recovery).",
    compatible_with: ["various_attributes"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Charges (2-3/day)",
    key: "charges_2",
    description: "Attribute can only be used occasionally (due to recharge, drain, fuel, etc.). Can use the Attribute two or three times a day (or session). (Usually for instantaneous/finite duration effects like Jumping/Teleport; ongoing effects typically use Recovery).",
    compatible_with: ["various_attributes"],
    source: "BESM4e",
    picks: 2
  },
  {
    name: "Charges (1/day)",
    key: "charges_3",
    description: "Attribute can only be used occasionally (due to recharge, drain, fuel, etc.). Can use the Attribute once a day (or session). (Usually for instantaneous/finite duration effects like Jumping/Teleport; ongoing effects typically use Recovery).",
    compatible_with: ["various_attributes"],
    source: "BESM4e",
    picks: 3
  },
  {
    name: "Concentration (Slight)",
    key: "concentration_1",
    description: "Character must concentrate while using an ongoing Attribute (not instantaneous effects). Requires slight Concentration: Can perform other general actions but no combat actions or other Concentration Attributes. If concentration breaks, Attribute ceases.",
    compatible_with: ["various_attributes"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Concentration (Intense)",
    key: "concentration_2",
    description: "Character must concentrate while using an ongoing Attribute (not instantaneous effects). Requires intense Concentration: Can move slowly and talk but no complex actions (including combat) or other Attributes. If concentration breaks, Attribute ceases.",
    compatible_with: ["various_attributes"],
    source: "BESM4e",
    picks: 2
  },
  {
    name: "Concentration (Full)",
    key: "concentration_3",
    description: "Character must concentrate while using an ongoing Attribute (not instantaneous effects). Requires full Concentration: Cannot do anything else; must remain still. If concentration breaks, Attribute ceases.",
    compatible_with: ["various_attributes"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Consumable (Easy Replace)",
    key: "consumable_easy",
    description: "Attribute requires a focus (e.g., candles, incense) that is destroyed upon activation. Focus is easy to replace.",
    compatible_with: ["various_attributes", "item"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Consumable (Hard Replace)",
    key: "consumable_hard",
    description: "Attribute requires a focus (e.g., candles, incense) that is destroyed upon activation. Focus is hard to replace.",
    compatible_with: ["various_attributes", "item"],
    source: "BESM4e",
    picks: 2
  },
  {
    name: "Consumable (Very Difficult Replace)",
    key: "consumable_very_difficult",
    description: "Attribute requires a focus (e.g., candles, incense) that is destroyed upon activation. Focus is very difficult to replace.",
    compatible_with: ["various_attributes", "item"],
    source: "BESM4e",
    picks: 3
  },
  {
    name: "Delay (Few Minutes)",
    key: "delay_minutes",
    description: "Attribute does not take effect immediately, activating some time later. Delay of a few minutes before full effect.",
    compatible_with: ["various_attributes"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Delay (Few Hours)",
    key: "delay_hours",
    description: "Attribute does not take effect immediately, activating some time later. Delay of a few hours before full effect.",
    compatible_with: ["various_attributes"],
    source: "BESM4e",
    picks: 2
  },
  {
    name: "Delay (Few Days)",
    key: "delay_days",
    description: "Attribute does not take effect immediately, activating some time later. Delay of a few days before full effect.",
    compatible_with: ["various_attributes"],
    source: "BESM4e",
    picks: 3
  },
  {
    name: "Emotional",
    key: "emotional",
    description: "The Attribute only manifests in situations where the character is experiencing a very strong emotional trigger that calls for the use of the Attribute. For example, a cleric with this Limiter might only be able to use the Healing Attribute on someone with whom the character had a strong emotional tie (such as a friend or family member). Similarly, a Weapon may only function if the character was striking to avenge a loved one, reverse a humiliation, or save the world.",
    compatible_with: ["various_attributes", "weapon"],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "Use requires significant Emotional investment.",
      "2": "Use requires strong Emotional investment.",
      "3": "Use requires extreme Emotional investment.",
    }
  },
  {
    name: "Environmental",
    key: "environmental",
    description: "The Attribute only functions in a particular limited setting or condition. For example Weapon (Environmental: Water) can represent a torpedo, while Alternate Form (Environmental: Virtual Reality) could represent an avatar of the character whose existence is limited to a lifelike cyberspace realm. The environment can be common (one assignment), but should not be one characters will always encounter during the campaign. For example, “only in atmosphere” is not a valid setting unless much of the game action takes place in airless environments. This Limiter is also inappropriate if a limited environment is implicit in the Attribute, such as Water Speed being limited to travel through liquids. Environmental is useful for creating an internal Attribute such as a Weapon or Sixth Sense that are only usable within a specific structure or inside a large Item such as a starship.",
    compatible_with: ["various_attributes", "weapon", "alternate_form", "item"],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "Adventures often take place in or near the specific environment",
      "2": "Adventures occasionally take place in or near the specific environment",
      "3": "Adventures rarely take place in or near the specific environment",
    }
  },
  {
    name: "Equipment (Portable)",
    key: "equipment_portable",
    description: "Attribute requires specific external materials/machinery/accessories to function. Required Equipment is easily portable (smartphone, wagon, spell book).",
    compatible_with: ["various_attributes"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Imbue (4-5 people)",
    key: "imbue_4_5",
    description: "Character grants Attribute use (excluding Imbue) to others for one scene. Can Imbue 4-5 people. (Often used with Charges).",
    compatible_with: ["armour", "augmented", "heightened_awareness", "immutable", "massive_damage", "melee_attack", "melee_defence", "mulligan", "ranged_attack", "ranged_defence", "resilient", "special_movement"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Irreversible (Hours/Circumstance)",
    key: "irreversible_hours",
    description: "Applies to appearance/structure changing Attributes. Cannot transform back without meeting conditions. Takes several hours of work or special circumstances to transform back.",
    compatible_with: ["alternate_form", "alternate_identity", "change_state", "elasticity", "undetectable"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Localised (Large Part)",
    key: "localised_large",
    description: "Only part of the character's body is affected. Affects a large part (torso, both legs or arms, etc.). (For Item Armour, usually implies riding on vehicle).",
    compatible_with: ["absorption", "alternate_form", "armour", "change_state", "conversion", "resilient", "superstrength", "undetectable", "item"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Object (Moderate Benefit)",
    key: "object_moderate",
    description: "Usually for Attributes within Items contrary to 'normal use'. Benefits Item, not user directly. The Item's Attribute still provides moderate benefit to the character.",
    compatible_with: ["item"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Permanent",
    key: "permanent",
    description: "The Attribute is always functioning and the character cannot turn it off. This Limiter only applies to Attributes that would inconvenience the character if the Attribute is always active, such as Change State, Force Field, Nullify, Undetectable, etc. The player and GM should discuss the problems and limitations associated with an eternally active Attribute.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "Permanent Attribute is a slight inconvenience",
      "2": "Permanent Attribute is a minor inconvenience",
      "3": "Permanent Attribute is a moderate inconvenience",
    }
  },
  {
    name: "Recovery",
    key: "recovery",
    description: "After the character uses the ongoing Attribute, they cannot use it again for a specific period of time. The longer the Attribute is used, the longer the rest period must be. For example, the muscles of a character with Superstrength may need time to recuperate after use, or an Item that grants Flight may need to be recharged between uses. Only under exceptional circumstances (and at a great sacrifice, as determined by the GM) can the character use the Attribute again before the waiting period has elapsed. This Limiter is usually incompatible with the Deplete and Charges Limiter.",
    compatible_with: ["various_attributes", "item"],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "For every 1 minute the character uses the Attribute, the Recovery time is 1 minute before the Attribute functions again. The Attribute can be used for a maximum of 12 hours.",
      "2": "For every 1 minute the character uses the Attribute, the Recovery time is 10 minutes before the Attribute functions again. The Attribute can be used for a maximum of 4 hours.",
      "3": "For every 1 minute the character uses the Attribute, the Recovery time is 1 hour before the Attribute functions again. The Attribute can be used for a maximum of 1 hour.",
    }
  },
  {
    name: "Semi-Permanent",
    key: "semi_permanent",
    description: "The Attribute is always functioning, though the character can turn it off for short periods by expending Energy Points (and thus enjoy a normal life for brief periods). This Limiter only applies to Attributes that would inconvenience the character if the Attribute is always active, such as Change State, Force Field, Nullify, Undetectable, etc. The player and GM should discuss the problems and limitations associated with an eternally active Attribute.",
    compatible_with: [],
    source: "BESM4e",
    picks: 1,
    max_selections: 3,
    assignments: {
      "1": "Semi-Permanent Attribute is a minor inconvenience to the character; can be turned off at a cost of 1 Energy Points/minute",
      "2": "Semi-Permanent Attribute is a moderate inconvenience to the character; can be turned off at a cost of 10 Energy Points/minute",
      "3": "Semi-Permanent Attribute is a major inconvenience to the character; can be turned off at a cost of 10 Energy Points/round",
    }
  },
  {
    name: "Unpredictable (Average TN 12)",
    key: "unpredictable_tn12",
    description: "Attribute doesn't always function when desired or functions unexpectedly; requires Stat roll (usually Soul). Must make a successful average Stat roll (TN 12) to use correctly.",
    compatible_with: ["various_attributes"],
    source: "BESM4e",
    picks: 1
  },
  {
    name: "Ignore",
    key: "ignore",
    description: "The Attribute does not register a specific substance (such as wood, metal, lead, salt, etc.), a specific colour (such as yellow, blue, green, etc.), or a specific condition (such as one emotion, shape, number, environment, target group, type of damage, Attribute, etc.) - which is known as the 'aspect'.",
    compatible_with: ["various_attributes"],
    source: "Multiverse",
    picks: 1,
    "assignments": {
      "1": "The substance, colour, or condition plays a rare role in the game. Examples include marble stone, a specific shade of yellow, paranoia, pentagrams, etc.",
      "2": "The substance, colour, or condition plays a uncommon role in the game. Examples include wood, teal, jealousy, numbers divisible by 10, etc.",
      "3": "The substance, colour, or condition plays a common role in the game. Examples include metal, blue, fear, circles, etc."
    }
  },
  {
    name: "Acceleration",
    key: "acceleration",
    description: "The base effect of many Attributes – such as Illusion, Metamorphosis, Transfer, and more – remain in effect for one minute or dramatic scene, as outlined in their descriptions. The Acceleration Limiter can be assigned, with GM permission, to shorten this effective time as most appropriate for the Attribute and player’s vision for the character.",
    compatible_with: ["various_attributes"],
    source: "Multiverse",
    picks: 1,
    "assignments": {
      "0": "Remains in effect as long as the Attribute description indicates (which is usually one minute or dramatic scene)",
      "1": "Remains in effect for 30 seconds (or only part of a dramatic scene)",
      "2": "Remains in effect for 5 rounds",
      "3": "Remains in effect for 2 rounds",
      "4": "Remains in effect for 1 round",
      "5": "Remains in effect for 1-2 seconds",
      "6": "The effect is instantaneous or has no significant duration"
    }
  },
  {
    name: "Haywire",
    key: "haywire",
    description: "The character’s Attribute is unstable. Whenever the character encounters a specific substance or condition, the Attribute fluctuates wildly and cannot be easily controlled.",
    compatible_with: ["various_attributes"],
    source: "Multiverse",
    picks: 1,
    "assignments": {
      "1": "The substance or condition is rare (meteor rock, ginger, eucalyptus, hurricanes), and the fluctuation lasts for one to several rounds.",
      "2": "The substance or condition is uncommon (gold, cinnamon, bamboo, storms), and the fluctuation lasts for one minute or dramatic scene.",
      "3": "The substance or condition is common (lead, pepper, maple tree, rain), and the fluctuation lasts for one to several hours."
    }
  },
  {
    name: "Timed",
    key: "timed",
    description: "This Limiter can only be assigned to Attributes that are ongoing or permanent (not instantaneous) which are typically also incompatible with the Duration Enhancement.",
    compatible_with: ["various_attributes"],
    source: "Multiverse",
    picks: 1,
    "assignments": {
      "1": "Attribute remains in effect for up to one hour",
      "2": "Attribute remains in effect for up to one minute or dramatic scene",
      "3": "Attribute remains in effect for up to five rounds"
    }
  },
  {
    name: "Replenishment",
    key: "replenishment",
    description: "This is the defining Limiter for Mana Flux. Nearly every character with this Attribute should have at least 1 assignment of this Limiter and the majority will have 2–4 assignments (or more).",
    compatible_with: ["mana_flux"],
    source: "Ikaris",
    picks: 1,
    "assignments": {
      "1": "Mana replenishes at a rate of 1/minute",
      "2": "Mana replenishes at a rate of 1/5 minutes",
      "3": "Mana replenishes at a rate of 5/hour",
      "4": "Mana replenishes at a rate of 10/day",
      "5": "Mana replenishes at a rate of 1/day",
      "6": "Mana replenishes at a rate of 1/week"
    }
  },
  {
    name: "Capped",
    key: "capped",
    description: "Absorption has a defined upper cap per round or per scene (GM adjudicates), limiting how much damage/energy can be absorbed before overflow applies normally. This Limiter increases effective level by 1 per pick per BESM rules.",
    compatible_with: ["absorption"],
    source: "BESM4e",
    picks: 1,
    max_selections: 3
  }
];

export function getLimiterByKey(key: string): LimiterTemplate | undefined {
  return LIMITERS_LIBRARY.find(l => l.key === key);
}

export function searchLimiters(query: string): LimiterTemplate[] {
  const lowercaseQuery = query.toLowerCase();
  return LIMITERS_LIBRARY.filter(l =>
    l.name.toLowerCase().includes(lowercaseQuery) ||
    l.description.toLowerCase().includes(lowercaseQuery)
  );
} 