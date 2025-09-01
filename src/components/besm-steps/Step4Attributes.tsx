import React, { useState, useEffect, CSSProperties } from 'react';
import { BesmCharacter, CharacterAttribute, AttributeEnhancement, AlternateFormConfig, MinionsConfig } from '../../types/besm-character';
import { AttributeTemplate, ATTRIBUTES_LIBRARY } from '../../data/attributesLibrary';
import EnhancementsModal from '../modals/EnhancementsModal';
import LimitersModal from '../modals/LimitersModal';
import AlternateFormBuilderModal from '../modals/AlternateFormBuilderModal';
import MetamorphosisBuilderModal from '../modals/MetamorphosisBuilderModal';
import CompanionBuilderModal, { CompanionConfig } from '../modals/CompanionBuilderModal';
import ItemBuilderModal, { ItemConfig } from '../modals/ItemBuilderModal';
import MinionsBuilderModal from '../modals/MinionsBuilderModal';

// Extended AttributeTemplate interface to include custom_inputs
interface ExtendedAttributeTemplate extends AttributeTemplate {
  custom_inputs?: Array<{
    label: string;
    key: string;
    type: string;
    placeholder?: string;
    min?: number;
    max?: number;
    options?: Array<{
      label: string;
      value: string;
    }>;
  }>;
}

interface Step4AttributesProps {
  character: BesmCharacter;
  onAttributeAdd: (attribute: AttributeTemplate, level: number, customInputs?: Record<string, any>, enhancements?: AttributeEnhancement[], limiters?: any[], selectedOptions?: string[], notes?: string) => void;
  onAttributeUpdate: (id: string, updates: { level?: number; customInputs?: Record<string, any>; enhancements?: AttributeEnhancement[]; limiters?: any[], selectedOptions?: string[], notes?: string, alternateForm?: AlternateFormConfig, metamorphosis?: AlternateFormConfig, minions?: MinionsConfig }) => void;
  onAttributeRemove: (id: string) => void;
}

// Define styles as React inline styles objects
const styles: Record<string, CSSProperties> = {
  attributesStep: {
    fontFamily: 'var(--font-main)',
    color: 'var(--besm-dark-text)',
  },
  header: {
    fontFamily: 'var(--font-header)',
    color: 'var(--besm-purple)',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    textAlign: 'center',
    marginBottom: '8px',
  },
  description: {
    textAlign: 'center',
    marginBottom: '24px',
    fontSize: '1rem',
    color: 'var(--besm-dark-text)',
  },
  mainContent: {
    display: 'grid',
    gap: '24px',
    marginBottom: '24px',
    height: 'auto',
  },
  leftPanel: {},
  rightPanel: {},
  searchFilterContainer: {
    display: 'flex',
    gap: '16px',
    marginBottom: '16px',
  },
  searchInput: {
    flex: '2 1 0%',
    padding: '12px',
    border: '2px solid var(--besm-purple)',
    borderRadius: '8px',
    fontSize: '1rem',
    fontFamily: 'var(--font-main)',
  },
  filterSelect: {
    flex: '1 1 0%',
    padding: '12px',
    border: '2px solid var(--besm-purple)',
    borderRadius: '8px',
    fontSize: '1rem',
    fontFamily: 'var(--font-main)',
    cursor: 'pointer',
  },
  attributesList: {
    height: '621px',
    overflowY: 'auto',
    border: '2px solid var(--besm-purple)',
    borderRadius: '8px',
    backgroundColor: 'var(--besm-light-bg)',
    boxSizing: 'border-box',
  },
  attributeItem: {
    padding: '12px',
    borderBottom: '2px solid var(--besm-purple)',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  attributeItemSelected: {
    backgroundColor: 'var(--besm-light-pink-bg)',
    borderLeft: '4px solid var(--besm-pink)',
  },
  attributeItemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '4px',
  },
  attributeName: {
    fontWeight: 'bold',
    fontSize: '1.1rem',
    color: 'var(--besm-drk-blue)',
  },
  attributeCost: {
    backgroundColor: 'var(--besm-purple)',
    color: 'white',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '0.8rem',
    fontWeight: 'bold',
  },
  attributeItemDescription: {
    fontSize: '0.9rem',
  },
  attributeDetails: {
    padding: '16px',
    paddingBottom: '24px',
    border: '2px solid var(--besm-purple)',
    borderRadius: '8px',
    backgroundColor: 'var(--besm-light-bg)',
    height: '700px',
    overflowY: 'auto',
    boxSizing: 'border-box',
  },
  detailHeader: {
    fontFamily: 'var(--font-header)',
    color: 'var(--besm-pink)',
    fontSize: '1.5rem',
    marginBottom: '4px',
  },
  costPerLevel: {
    fontWeight: 'bold',
    color: 'var(--besm-purple)',
    marginBottom: '16px',
  },
  levelSelector: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    margin: '16px 0',
  },
  inputLabel: {
    fontWeight: 'bold',
    fontSize: '1.1rem',
  },
  levelInput: {
    width: '80px',
    padding: '8px',
    border: '2px solid var(--besm-purple)',
    borderRadius: '8px',
    textAlign: 'center',
    fontSize: '1.1rem',
  },
  totalCost: {
    fontWeight: 'bold',
    fontSize: '1.2rem',
    color: 'var(--besm-pink)',
    textAlign: 'center',
    margin: '16px 0',
  },
  addButton: {
    width: '100%',
    padding: '12px',
    backgroundColor: 'var(--besm-blue)',
    color: 'black',
    border: '2px solid black',
    borderRadius: '8px',
    fontSize: '1.2rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  placeholder: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    textAlign: 'center',
    padding: '16px',
    border: '2px dashed var(--besm-light-gray)',
    borderRadius: '8px',
  },
  selectedAttributesSection: {
    marginTop: '24px',
  },
  selectedAttributesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px',
  },
  selectedAttributeCard: {
    padding: '12px',
    border: '2px solid var(--besm-purple)',
    borderRadius: '8px',
    backgroundColor: 'var(--besm-light-bg)',
    cursor: 'pointer',
  },
  selectedCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  removeButton: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    border: 'none',
    backgroundColor: 'var(--besm-pink)',
    color: 'white',
    fontWeight: 'bold',
    cursor: 'pointer',
    fontSize: '1rem',
  },
  actionButton: {
    padding: '10px 20px',
    fontSize: '1rem',
    fontWeight: 'bold',
    color: '#000',
    backgroundColor: 'var(--besm-yellow)',
    border: '2px solid black',
    borderRadius: '5px',
    cursor: 'pointer',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginTop: '10px',
    width: '100%',
  },
  enhancementButtons: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  enhancementButton: {
    padding: '8px 12px',
    fontSize: '0.9rem',
    fontWeight: 'bold',
    color: '#000',
    backgroundColor: 'var(--besm-yellow)',
    border: '2px solid black',
    borderRadius: '5px',
    cursor: 'pointer',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginTop: '10px',
    width: '48%',
  },
  customInputsContainer: {
    margin: '16px 0',
  },
};

export const Step4Attributes: React.FC<Step4AttributesProps> = ({
  character,
  onAttributeAdd,
  onAttributeUpdate,
  onAttributeRemove
}) => {
  const [attributes, setAttributes] = useState<ExtendedAttributeTemplate[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [humanFilter, setHumanFilter] = useState<'all' | 'human' | 'nonhuman'>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [availableSources, setAvailableSources] = useState<string[]>([]);
  const [selectedAttribute, setSelectedAttribute] = useState<ExtendedAttributeTemplate | null>(null);
  const [editingAttribute, setEditingAttribute] = useState<CharacterAttribute | null>(null);
  const [attributeLevel, setAttributeLevel] = useState(1);
  const [attributeNotes, setAttributeNotes] = useState('');
  // Alternate Form builder modal state (for both new selection and editing)
  const [isAfBuilderOpen, setIsAfBuilderOpen] = useState(false);
  const [afDraft, setAfDraft] = useState<AlternateFormConfig | undefined>(undefined);
  // Metamorphosis builder modal state (mirrors AF)
  const [isMetaBuilderOpen, setIsMetaBuilderOpen] = useState(false);
  const [metaDraft, setMetaDraft] = useState<AlternateFormConfig | undefined>(undefined);
  const [customInputs, setCustomInputs] = useState<Record<string, any>>({});
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  // Companion builder modal state
  const [isCompanionOpen, setIsCompanionOpen] = useState(false);
  const [companionConfig, setCompanionConfig] = useState<CompanionConfig | undefined>(undefined);
  // Item builder modal state
  const [isItemOpen, setIsItemOpen] = useState(false);
  const [itemConfig, setItemConfig] = useState<ItemConfig | undefined>(undefined);
  // Minions builder modal state
  const [isMinionsOpen, setIsMinionsOpen] = useState(false);
  const [minionsConfig, setMinionsConfig] = useState<MinionsConfig | undefined>(undefined);

  const formatAttributeDetails = (attribute: CharacterAttribute): string => {
    const parts: string[] = [];

    // Build sections
    // Primary label: specific Gear text; Item/AF/Metamorph/Minions name from their modals
    const primaryNames: string[] = (() => {
      const out: string[] = [];
      const key = attribute.template?.key || attribute.template?.name?.toLowerCase();
      const nameLower = attribute.template?.name?.toLowerCase();
      // Gear specific text
      if (key === 'gear' || nameLower === 'gear') {
        const txt = (attribute.customInputs as any)?.gearSpecific as string | undefined;
        if (txt) out.push(txt);
      }
      // Item name from ItemBuilderModal
      if (key === 'items' || nameLower === 'item') {
        const itemName = (attribute.customInputs as any)?.itemConfig?.name as string | undefined;
        if (itemName) out.push(itemName);
      }
      // Alternate Form name from saved attribute or draft while adding
      if (key === 'alternate_form' || nameLower === 'alternate form') {
        const afName = (attribute as any)?.alternateForm?.name || (attribute.customInputs as any)?.alternateFormDraft?.name;
        if (afName) out.push(String(afName));
      }
      // Metamorphosis name from saved attribute or draft while adding
      if (key === 'metamorphosis' || nameLower === 'metamorphosis') {
        const metaName = (attribute as any)?.metamorphosis?.name || (attribute.customInputs as any)?.metamorphosisDraft?.name;
        if (metaName) out.push(String(metaName));
      }
      // Minions name
      if (key === 'minions' || nameLower === 'minions') {
        const minionsName = (attribute as any)?.minions?.name || (attribute.customInputs as any)?.minionsConfig?.name;
        if (minionsName) out.push(String(minionsName));
      }
      // Companion name
      if (key === 'companion' || nameLower === 'companion') {
        const companionName = (attribute.customInputs as any)?.companionConfig?.name;
        if (companionName) out.push(String(companionName));
      }
      return out;
    })();
    const enhancementsSection: string[] = ([...(attribute.enhancements || [])]
      .sort((a, b) => a.template.name.localeCompare(b.template.name))
      .map(e => `${e.template.name} -${e.template.picks || 1}`));
    const limitersSection: string[] = ([...(attribute.limiters || [])]
      .sort((a, b) => a.template.name.localeCompare(b.template.name))
      .map(l => `${l.template.name} +${l.assignments ?? (l.template.picks ?? 1)}`));
    const techniquesSection: string[] = (attribute.selectedOptions && attribute.selectedOptions.length > 0)
      ? [attribute.selectedOptions.join(', ')]
      : [];

    // Always list: primary names first, then techniques/options, then enhancements, then limiters
    parts.push(...primaryNames, ...(techniquesSection.length ? techniquesSection : []), ...enhancementsSection, ...limitersSection);

    if (parts.length === 0) {
      return '';
    }

    return `(${parts.join('; ')})`;
  };
  
  // Enhancement modal state
  const [isEnhancementModalOpen, setIsEnhancementModalOpen] = useState(false);
  const [currentEnhancements, setCurrentEnhancements] = useState<AttributeEnhancement[]>([]);
  
  // Limiter modal state
  const [isLimiterModalOpen, setIsLimiterModalOpen] = useState(false);
  const [currentLimiters, setCurrentLimiters] = useState<any[]>([]);

  useEffect(() => {
    setAttributes(ATTRIBUTES_LIBRARY);
    // Compute unique sources from primary source and sourcesRefs abbreviations
    const srcsSet = new Set<string>();
    (ATTRIBUTES_LIBRARY || []).forEach(a => {
      const primary = (a as any).source || 'BESM4e';
      if (primary) srcsSet.add(String(primary));
      const refs = (a as any).sourcesRefs as { abbr: string; page: number }[] | undefined;
      if (refs && Array.isArray(refs)) {
        refs.forEach(r => r?.abbr && srcsSet.add(String(r.abbr)));
      }
    });
    const srcs = Array.from(srcsSet).sort((a, b) => String(a).localeCompare(String(b)));
    setAvailableSources(srcs);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  // Category filter removed per request

  const handleAttributeSelect = (attribute: ExtendedAttributeTemplate, existingAttribute?: CharacterAttribute) => {
    setSelectedAttribute(attribute);
    if (existingAttribute) {
      setEditingAttribute(existingAttribute);
      setAttributeLevel(existingAttribute.level);
      setCustomInputs(existingAttribute.customInputs || {});
      setSelectedOptions(existingAttribute.selectedOptions || []);
      setCurrentEnhancements(existingAttribute.enhancements || []);
      setCurrentLimiters(existingAttribute.limiters || []);
      setAttributeNotes(existingAttribute.notes || '');
    } else {
      setEditingAttribute(null);
      setAttributeLevel(1);
      setCustomInputs({});
      setSelectedOptions([]);
      setCurrentEnhancements([]);
      setCurrentLimiters([]);
    }
  };

  const handleLevelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const level = parseInt(e.target.value);
    setAttributeLevel(level);
  };

  const handleCustomInputChange = (key: string, value: any) => {
    setCustomInputs(prev => ({ ...prev, [key]: value }));
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...selectedOptions];
    newOptions[index] = value;
    setSelectedOptions(newOptions);
  };

  const renderAttributeOptions = () => {
    if (selectedAttribute && selectedAttribute.options_per_level && selectedAttribute.options_per_level.length > 0) {
      return Array.from({ length: attributeLevel }, (_, i) => (
        <div key={i} style={{ marginTop: '10px' }}>
          <label style={styles.inputLabel}>Technique {i + 1}:</label>
          <select
            value={selectedOptions[i] || ''}
            onChange={(e) => handleOptionChange(i, e.target.value)}
            style={styles.filterSelect} // Re-using existing style for consistency
          >
            <option value="">-- Select a Technique --</option>
            {selectedAttribute.options_per_level!.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      ));
    }
    return null;
  };

  const handleAddOrUpdateAttribute = () => {
    if (selectedAttribute) {
      const payload = {
        level: attributeLevel,
        customInputs: (() => {
          // Merge companion config into custom inputs if present
          const base = { ...customInputs };
          if (selectedAttribute && (selectedAttribute.key === 'companion' || selectedAttribute.name.toLowerCase() === 'companion') && companionConfig) {
            base.companionConfig = companionConfig;
          }
          // Merge item config into custom inputs for Item attribute
          if (selectedAttribute && (selectedAttribute.key === 'items' || selectedAttribute.name.toLowerCase() === 'item') && itemConfig) {
            (base as any).itemConfig = itemConfig;
          }
          // Stash Minions config in custom inputs for Minions attribute
          if (selectedAttribute && (selectedAttribute.key === 'minions' || selectedAttribute.name.toLowerCase() === 'minions') && minionsConfig) {
            (base as any).minionsConfig = minionsConfig;
          }
          // Stash Alternate Form draft in customInputs when adding new Alternate Form
          if (selectedAttribute && (selectedAttribute.key === 'alternate_form' || selectedAttribute.name.toLowerCase() === 'alternate form') && afDraft) {
            (base as any).alternateFormDraft = afDraft;
          }
          // Stash Metamorphosis draft in customInputs when adding new Metamorphosis
          if (selectedAttribute && (selectedAttribute.key === 'metamorphosis' || selectedAttribute.name.toLowerCase() === 'metamorphosis') && metaDraft) {
            (base as any).metamorphosisDraft = metaDraft;
          }
          return Object.keys(base).length > 0 ? base : undefined;
        })(),
        enhancements: currentEnhancements.length > 0 ? currentEnhancements : undefined,
        limiters: currentLimiters.length > 0 ? currentLimiters : undefined,
        selectedOptions: selectedOptions.length > 0 ? selectedOptions : undefined,
        notes: attributeNotes
      };
      if (editingAttribute) {
        onAttributeUpdate(editingAttribute.id, payload);
      } else {
        onAttributeAdd(selectedAttribute, attributeLevel, payload.customInputs, currentEnhancements, currentLimiters, payload.selectedOptions, attributeNotes);
      }
      setSelectedAttribute(null);
      setEditingAttribute(null);
      setAttributeLevel(1);
      setCustomInputs({});
      setCurrentEnhancements([]);
      setCurrentLimiters([]);
      setSelectedOptions([]);
      setAttributeNotes('');
      setCompanionConfig(undefined);
      setItemConfig(undefined);
      setMinionsConfig(undefined);
      setAfDraft(undefined);
    }
  };
  
  // Enhancement handlers
  const handleOpenEnhancementModal = () => {
    if (selectedAttribute) {
      setIsEnhancementModalOpen(true);
    }
  };
  
  const handleCloseEnhancementModal = () => {
    setIsEnhancementModalOpen(false);
  };
  
  const handleAddEnhancement = (enhancement: AttributeEnhancement) => {
    setCurrentEnhancements(prev => [...prev, enhancement]);
    setIsEnhancementModalOpen(false);
  };
  
  const handleRemoveEnhancement = (enhancementId: string) => {
    setCurrentEnhancements(prev => prev.filter(enhancement => enhancement.id !== enhancementId));
  };
  
  // Limiter handlers
  const handleOpenLimiterModal = () => {
    if (selectedAttribute) {
      setIsLimiterModalOpen(true);
    }
  };
  
  const handleCloseLimiterModal = () => {
    setIsLimiterModalOpen(false);
  };
  
  const handleAddLimiter = (limiter: any) => {
    setCurrentLimiters(prev => [...prev, limiter]);
    setIsLimiterModalOpen(false);
  };
  
  const handleRemoveLimiter = (limiterId: string) => {
    setCurrentLimiters(prev => prev.filter(limiter => limiter.id !== limiterId));
  };

  const handleRemoveAttribute = (attributeId: string) => {
    onAttributeRemove(attributeId);
    if (editingAttribute?.id === attributeId) {
      setSelectedAttribute(null);
      setEditingAttribute(null);
      setAttributeLevel(1);
      setCustomInputs({});
    }
  };

  // Helpers: format refs and clean description
  const formatRefs = (attr: any): string => {
    const refs = (attr?.sourcesRefs || []) as { abbr: string; page: number }[];
    if (!refs || refs.length === 0) return '';
    const list = refs.map(r => `${r.abbr} p. ${r.page}`).join('; ');
    return `Source(s): ${list}`;
  };
  const cleanDescription = (attr: any): string => {
    const desc = String(attr?.description || '');
    // Remove any trailing "Source: ..." fragments for display
    return desc.replace(/\s*Source:\s*[^.]+\.?/i, '').trim();
  };

  const filteredAttributes = attributes
    .filter(attribute => {
      const name = attribute.name.toLowerCase();
      const refsStr = formatRefs(attribute).toLowerCase();
      const description = cleanDescription(attribute).toLowerCase();
      const search = searchTerm.toLowerCase();
      const matchesSearch = name.includes(search) || description.includes(search) || (!!refsStr && refsStr.includes(search));

      // Human/Supernatural filter
      const isHuman = (attribute as any).is_human_attribute ?? (attribute as any).isHumanAttribute ?? false;
      const matchesHuman =
        humanFilter === 'all' ||
        (humanFilter === 'human' && !!isHuman) ||
        (humanFilter === 'nonhuman' && !isHuman);

      // Source filter
      const src = (attribute as any).source || 'BESM4e';
      const refs = ((attribute as any).sourcesRefs || []) as { abbr: string; page: number }[];
      const matchesSource =
        sourceFilter === 'all' ||
        src === sourceFilter ||
        (refs && refs.some(r => r.abbr === sourceFilter));

      return matchesSearch && matchesHuman && matchesSource;
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const calculateAttributeCost = () => {
    if (!selectedAttribute) return 0;
    // Special case: Item attribute cost = floor(item points / 2), minimum 0
    if (selectedAttribute.key === 'items' || selectedAttribute.name.toLowerCase() === 'item') {
      const points = (customInputs as any)?.itemConfig?.spentCP ?? itemConfig?.spentCP ?? 0;
      return Math.max(0, Math.floor((Number(points) || 0) / 2));
    }
    
    // According to BESM rules: Enhancements and Limiters do NOT change cost
    // Cost is always based on the actual attribute level
    return (selectedAttribute.cost_per_level || 0) * attributeLevel;
  };
  
  const calculateEffectiveLevel = () => {
    if (!selectedAttribute) return 0;
    
    // Calculate enhancement picks (decreases effective level)
    const enhancementPicks = currentEnhancements.reduce((total, enhancement) => {
      return total + (enhancement.template.picks || 0);
    }, 0);
    
    // Calculate limiter picks (increases effective level)
    const limiterPicks = currentLimiters.reduce((total, limiter) => {
      return total + (limiter.template.picks || 0);
    }, 0);
    
    // Calculate raw effective level
    const rawEffectiveLevel = attributeLevel - enhancementPicks + limiterPicks;
    
    // Apply BESM rules for minimum effective level
    const isWeaponAttribute = selectedAttribute.name.toLowerCase().includes('weapon');
    
    if (isWeaponAttribute) {
      // Weapon attributes can have effective level 0 or -1, but not below -1
      return Math.max(-1, rawEffectiveLevel);
    } else {
      // All other attributes must have minimum effective level of 1
      return Math.max(1, rawEffectiveLevel);
    }
  };
  
  const renderCustomInputs = () => {
    if (!selectedAttribute?.custom_inputs) return null;
    return (
      <div style={styles.customInputsContainer}>
        {selectedAttribute.custom_inputs.map(input => (
          <div key={input.key}>
            <label style={styles.inputLabel}>{input.label}</label>
            <input
              type={input.type}
              value={customInputs[input.key] || ''}
              onChange={e => handleCustomInputChange(input.key, e.target.value)}
              style={styles.levelInput}
            />
          </div>
        ))}
      </div>
    );
  };

  // Initialize enhancements and limiters from editing attribute if available
  useEffect(() => {
    if (editingAttribute) {
      setCurrentEnhancements(editingAttribute.enhancements || []);
      setCurrentLimiters(editingAttribute.limiters || []);
      // Preload companion config when editing a Companion attribute
      const isCompanion = editingAttribute.template?.key === 'companion' || editingAttribute.template?.name?.toLowerCase() === 'companion';
      if (isCompanion) {
        const cfg = (editingAttribute.customInputs as any)?.companionConfig;
        setCompanionConfig(cfg);
      } else {
        setCompanionConfig(undefined);
      }
      // Preload item config when editing an Item attribute
      const isItem = editingAttribute.template?.key === 'items' || editingAttribute.template?.name?.toLowerCase() === 'item';
      if (isItem) {
        const icfg = (editingAttribute.customInputs as any)?.itemConfig as ItemConfig | undefined;
        setItemConfig(icfg);
      } else {
        setItemConfig(undefined);
      }
      // Preload minions config when editing a Minions attribute
      const isMinions = editingAttribute.template?.key === 'minions' || editingAttribute.template?.name?.toLowerCase() === 'minions';
      if (isMinions) {
        const mcfg = (editingAttribute as any)?.minions ?? (editingAttribute.customInputs as any)?.minionsConfig;
        setMinionsConfig(mcfg);
      } else {
        setMinionsConfig(undefined);
      }
    } else {
      setCurrentEnhancements([]);
      setCurrentLimiters([]);
      setCompanionConfig(undefined);
      setItemConfig(undefined);
      setMinionsConfig(undefined);
    }
  }, [editingAttribute]);

  return (
    <div style={styles.attributesStep}>
      <h2 style={styles.header}>Character Attributes</h2>
      <p style={styles.description}>
        Attributes are special abilities, powers, and positive traits that define what your character can do. Each attribute costs Character Points based on its level.
      </p>
      
      {/* Enhancements Modal */}
      <EnhancementsModal
        isOpen={isEnhancementModalOpen}
        onClose={handleCloseEnhancementModal}
        attribute={selectedAttribute!}
        currentEnhancements={currentEnhancements}
        onAddEnhancement={handleAddEnhancement}
      />
      
      {/* Limiters Modal */}
      <LimitersModal
        isOpen={isLimiterModalOpen}
        onClose={handleCloseLimiterModal}
        attribute={selectedAttribute!}
        currentLimiters={currentLimiters}
        onAddLimiter={handleAddLimiter}
      />

      {/* Companion Builder Modal */}
      {selectedAttribute && (selectedAttribute.key === 'companion' || selectedAttribute.name.toLowerCase() === 'companion') && (
        <CompanionBuilderModal
          open={isCompanionOpen}
          onClose={() => setIsCompanionOpen(false)}
          initial={companionConfig}
          onSave={(cfg) => {
            setCompanionConfig(cfg);
            setIsCompanionOpen(false);
            // Provide a handy summary in the notes if empty
            if (!attributeNotes) {
              const budget = cfg.level * 10;
              setAttributeNotes(`Companion: ${cfg.name} • Level ${cfg.level} • Budget ${budget} CP`);
            }
          }}
        />
      )}

      {/* Item Builder Modal */}
      {selectedAttribute && (selectedAttribute.key === 'items' || selectedAttribute.name.toLowerCase() === 'item') && (
        <ItemBuilderModal
          open={isItemOpen}
          onClose={() => setIsItemOpen(false)}
          initial={itemConfig}
          onSave={(cfg) => {
            setItemConfig(cfg);
            setIsItemOpen(false);
            if (!attributeNotes) {
              const cost = Math.max(0, Math.floor((cfg.spentCP || 0) / 2));
              setAttributeNotes(`Item: ${cfg.name} • Points ${cfg.spentCP || 0} • Attribute Cost ${cost} CP`);
            }
          }}
        />
      )}

      {/* Minions Builder Modal */}
      {selectedAttribute && (selectedAttribute.key === 'minions' || selectedAttribute.name.toLowerCase() === 'minions') && (
        <MinionsBuilderModal
          open={isMinionsOpen}
          onClose={() => setIsMinionsOpen(false)}
          attributeId={editingAttribute?.id}
          level={attributeLevel}
          effectiveLevel={(() => {
            const enh = (currentEnhancements || []).reduce((s, e) => s + (e.template?.picks || 1), 0);
            const lim = (currentLimiters || []).reduce((s, l: any) => s + (l.assignments ?? l.template?.picks ?? 1), 0);
            return Math.max(1, attributeLevel - enh + lim);
          })()}
          character={character}
          existingConfig={minionsConfig}
          onSave={(cfg) => {
            setMinionsConfig(cfg);
            setIsMinionsOpen(false);
            // If editing an existing attribute, immediately persist via update so hook normalizes to attribute.minions
            if (editingAttribute?.id) {
              onAttributeUpdate(editingAttribute.id, { minions: cfg } as any);
            }
            if (!attributeNotes) {
              setAttributeNotes(`Minions: ${cfg.name} • Per-Min Budget ${cfg.perMinionBudgetCP} CP • Spent ${cfg.spentCP} CP`);
            }
          }}
        />
      )}

      <div className="attributes-main-content" style={styles.mainContent}>
        <div style={styles.leftPanel}>
          <div style={styles.searchFilterContainer}>
            <input
              type="text"
              placeholder="Search attributes..."
              value={searchTerm}
              onChange={handleSearchChange}
              style={styles.searchInput}
            />
            <select
              value={humanFilter}
              onChange={(e) => setHumanFilter(e.target.value as 'all' | 'human' | 'nonhuman')}
              style={styles.filterSelect}
            >
              <option value="all">All</option>
              <option value="human">Human</option>
              <option value="nonhuman">Supernatural</option>
            </select>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              style={styles.filterSelect}
            >
              <option value="all">All Sources</option>
              {availableSources.map(src => (
                <option key={src} value={src}>{src}</option>
              ))}
            </select>
          </div>
          <div style={styles.attributesList}>
            {filteredAttributes.map(attr => (
              <div
                key={attr.id}
                style={selectedAttribute?.id === attr.id ? { ...styles.attributeItem, ...styles.attributeItemSelected } : styles.attributeItem}
                onClick={() => handleAttributeSelect(attr)}
              >
                <div style={styles.attributeItemHeader}>
                  <span style={styles.attributeName}>{attr.name}</span>
                  <span style={styles.attributeCost}>{attr.cost_per_level} CP/Lvl</span>
                </div>
                <p style={styles.attributeItemDescription}>
                  {(() => {
                    const base = cleanDescription(attr);
                    const refs = formatRefs(attr);
                    return refs ? `${base} ${refs}` : base;
                  })()}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.rightPanel}>
          {selectedAttribute ? (
            <div style={styles.attributeDetails}>
              <h3 style={styles.detailHeader}>{selectedAttribute.name}</h3>
              <p style={styles.costPerLevel}>Cost: {selectedAttribute.cost_per_level} CP per level</p>
              <p className="desc-desktop" style={styles.description}>
                {(() => {
                  const base = cleanDescription(selectedAttribute);
                  const refs = formatRefs(selectedAttribute);
                  return refs ? `${base} ${refs}` : base;
                })()}
              </p>

              <div style={styles.levelSelector}>
                <label style={styles.inputLabel}>Level:</label>
                <input
                  type="number"
                  value={attributeLevel}
                  onChange={handleLevelChange}
                  min="1"
                  style={styles.levelInput}
                />
              </div>

              {/* Specific Gear input for Gear attribute */}
              {selectedAttribute && (selectedAttribute.key === 'gear' || selectedAttribute.name.toLowerCase() === 'gear') && (
                <div style={{ marginTop: '12px' }}>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Specific Gear</label>
                  <input
                    type="text"
                    value={(customInputs as any)?.gearSpecific || ''}
                    onChange={e => handleCustomInputChange('gearSpecific', e.target.value)}
                    placeholder="e.g., Ninja Supplies, Lockpicks, Utility Belt"
                    style={{ width: '100%', padding: '8px', border: '1px solid var(--besm-light-gray)', borderRadius: '6px' }}
                  />
                </div>
              )}

              {/* Show Companion editor for Companion attribute */}
              {selectedAttribute && (selectedAttribute.key === 'companion' || selectedAttribute.name.toLowerCase() === 'companion') && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '8px 0 4px 0' }}>
                  <button
                    style={{ ...styles.enhancementButton, backgroundColor: 'var(--besm-green)' }}
                    onClick={() => setIsCompanionOpen(true)}
                  >
                    Edit Companion...
                  </button>
                  {companionConfig && (
                    <span style={{ fontSize: '0.9rem', color: 'var(--besm-dark-text)' }}>
                      {companionConfig.name} • L{companionConfig.level} • Budget {companionConfig.level * 10} CP
                    </span>
                  )}
                </div>
              )}

              {/* Show Item editor for Item attribute */}
              {selectedAttribute && (selectedAttribute.key === 'items' || selectedAttribute.name.toLowerCase() === 'item') && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '8px 0 4px 0' }}>
                  <button
                    style={{ ...styles.enhancementButton, backgroundColor: 'var(--besm-green)' }}
                    onClick={() => setIsItemOpen(true)}
                  >
                    Edit Item...
                  </button>
                  {(() => {
                    const cfg = (customInputs as any)?.itemConfig ?? itemConfig;
                    const pts = cfg?.spentCP;
                    if (pts == null) return null;
                    const count = Array.isArray(cfg?.attributes) ? cfg!.attributes!.length : 0;
                    const cost = Math.max(0, Math.floor((Number(pts) || 0) / 2));
                    return (
                      <span style={{ fontSize: '0.9rem', color: 'var(--besm-dark-text)' }}>
                        Items {count} • Points {pts} • Attribute Cost {cost} CP
                      </span>
                    );
                  })()}
                </div>
              )}

              {/* Show Minions editor for Minions attribute */}
              {selectedAttribute && (selectedAttribute.key === 'minions' || selectedAttribute.name.toLowerCase() === 'minions') && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '8px 0 4px 0' }}>
                  <button
                    style={{ ...styles.enhancementButton, backgroundColor: 'var(--besm-green)' }}
                    onClick={() => setIsMinionsOpen(true)}
                  >
                    Edit Minions...
                  </button>
                  {(() => {
                    const cfg = (customInputs as any)?.minionsConfig ?? minionsConfig;
                    if (!cfg) return null;
                    return (
                      <span style={{ fontSize: '0.9rem', color: 'var(--besm-dark-text)' }}>
                        {cfg.name} • Per-Min Budget {cfg.perMinionBudgetCP} CP • Spent {cfg.spentCP} CP
                      </span>
                    );
                  })()}
                </div>
              )}

              {/* Show Alternate Form editor button for Alternate Form attribute */}
              {selectedAttribute && (selectedAttribute.key === 'alternate_form' || selectedAttribute.name.toLowerCase() === 'alternate form') && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '8px 0 4px 0' }}>
                  <button
                    style={{ ...styles.enhancementButton, backgroundColor: 'white', borderColor: 'black', color: 'var(--besm-black)' }}
                    onClick={() => setIsAfBuilderOpen(true)}
                  >
                    EDIT FORM...
                  </button>
                  {afDraft && (
                    <span style={{ fontSize: '0.9rem', color: 'var(--besm-dark-text)' }}>
                      {afDraft.name || 'Form'} • L{attributeLevel} • Budget {Math.max(1, attributeLevel - (currentEnhancements?.length||0) + (currentLimiters||[]).reduce((s:any,l:any)=> s + (l.assignments ?? l.template?.picks ?? 1),0)) * 5} CP
                    </span>
                  )}
                </div>
              )}

              {/* Show Metamorphosis editor button for Metamorphosis attribute */}
              {selectedAttribute && (selectedAttribute.key === 'metamorphosis' || selectedAttribute.name.toLowerCase() === 'metamorphosis') && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '8px 0 4px 0' }}>
                  <button
                    style={{ ...styles.enhancementButton, backgroundColor: 'white', borderColor: 'black', color: 'var(--besm-black)' }}
                    onClick={() => setIsMetaBuilderOpen(true)}
                  >
                    EDIT FORM...
                  </button>
                  {metaDraft && (
                    <span style={{ fontSize: '0.9rem', color: 'var(--besm-dark-text)' }}>
                      {metaDraft.name || 'Form'} • L{attributeLevel} • Budget {Math.max(1, attributeLevel - (currentEnhancements?.length||0) + (currentLimiters||[]).reduce((s:any,l:any)=> s + (l.assignments ?? l.template?.picks ?? 1),0)) * 5} CP
                    </span>
                  )}
                </div>
              )}

              {renderCustomInputs()}

              {renderAttributeOptions()}

              {/* Mobile-only attribute description placed after controls */}
              <p className="desc-mobile" style={styles.description}>{selectedAttribute.description}</p>

              {/* Show attribute notes (preview) if any */}
              {attributeNotes && (
                <div style={{ marginTop: '12px', padding: '10px', backgroundColor: 'var(--besm-light-bg)', borderRadius: '6px' }}>
                  <h4 style={{ margin: 0, marginBottom: '6px', fontWeight: 'bold' }}>Attribute Description</h4>
                  <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{attributeNotes}</p>
                </div>
              )}

              {/* Alternate Form summary if present on editing attribute */}
              {editingAttribute?.alternateForm && (
                <div style={{ marginTop: '12px', padding: '10px', backgroundColor: 'var(--besm-light-bg)', borderRadius: '6px' }}>
                  <h4 style={{ margin: 0, marginBottom: '6px', fontWeight: 'bold' }}>Alternate Form</h4>
                  <div style={{ fontWeight: 600 }}>{editingAttribute.alternateForm.name}</div>
                  {editingAttribute.alternateForm.notes && (
                    <p style={{ marginTop: 6, whiteSpace: 'pre-wrap' }}>{editingAttribute.alternateForm.notes}</p>
                  )}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                    {(() => {
                      const enh = currentEnhancements?.length || 0;
                      const lim = (currentLimiters || []).reduce((s, l: any) => s + (l.assignments ?? l.template.picks ?? 1), 0);
                      const eff = Math.max(1, attributeLevel - enh + lim);
                      return (
                        <span style={{ background: 'var(--besm-light-bg)', padding: '4px 8px', borderRadius: 999, fontSize: 12 }}>Level: {attributeLevel} ({eff})</span>
                      );
                    })()}
                    <span style={{ background: 'var(--besm-light-bg)', padding: '4px 8px', borderRadius: 999, fontSize: 12 }}>Budget: {editingAttribute.alternateForm.budgetCP} CP</span>
                    <span style={{ background: 'var(--besm-light-bg)', padding: '4px 8px', borderRadius: 999, fontSize: 12 }}>Spent: {editingAttribute.alternateForm.spentCP} CP</span>
                    <span style={{ background: 'var(--besm-light-bg)', padding: '4px 8px', borderRadius: 999, fontSize: 12 }}>Remaining: {editingAttribute.alternateForm.remainingCP} CP</span>
                  </div>
                  {editingAttribute.alternateForm.formAttributes?.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>Form Attributes</div>
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                        {editingAttribute.alternateForm.formAttributes.map(fa => (
                          <li key={fa.id} style={{ border: '1px solid var(--besm-light-gray)', borderRadius: 6, padding: 8, marginBottom: 6, background: 'white' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span style={{ fontWeight: 600 }}>{fa.template.name}</span>
                              <span style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>L{fa.level} • {fa.cpCost} CP</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Metamorphosis summary if present on editing attribute */}
              {editingAttribute?.metamorphosis && (
                <div style={{ marginTop: '12px', padding: '10px', backgroundColor: 'var(--besm-light-bg)', borderRadius: '6px' }}>
                  <h4 style={{ margin: 0, marginBottom: '6px', fontWeight: 'bold' }}>Metamorphosis</h4>
                  <div style={{ fontWeight: 600 }}>{editingAttribute.metamorphosis.name}</div>
                  {editingAttribute.metamorphosis.notes && (
                    <p style={{ marginTop: 6, whiteSpace: 'pre-wrap' }}>{editingAttribute.metamorphosis.notes}</p>
                  )}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                    {(() => {
                      const enh = currentEnhancements?.length || 0;
                      const lim = (currentLimiters || []).reduce((s, l: any) => s + (l.assignments ?? l.template.picks ?? 1), 0);
                      const eff = Math.max(1, attributeLevel - enh + lim);
                      return (
                        <span style={{ background: 'var(--besm-light-bg)', padding: '4px 8px', borderRadius: 999, fontSize: 12 }}>Level: {attributeLevel} ({eff})</span>
                      );
                    })()}
                    <span style={{ background: 'var(--besm-light-bg)', padding: '4px 8px', borderRadius: 999, fontSize: 12 }}>Budget: {editingAttribute.metamorphosis.budgetCP} CP</span>
                    <span style={{ background: 'var(--besm-light-bg)', padding: '4px 8px', borderRadius: 999, fontSize: 12 }}>Spent: {editingAttribute.metamorphosis.spentCP} CP</span>
                    <span style={{ background: 'var(--besm-light-bg)', padding: '4px 8px', borderRadius: 999, fontSize: 12 }}>Remaining: {editingAttribute.metamorphosis.remainingCP} CP</span>
                  </div>
                  {editingAttribute.metamorphosis.formAttributes?.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>Form Attributes</div>
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                        {editingAttribute.metamorphosis.formAttributes.map(fa => (
                          <li key={fa.id} style={{ border: '1px solid var(--besm-light-gray)', borderRadius: 6, padding: 8, marginBottom: 6, background: 'white' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span style={{ fontWeight: 600 }}>{fa.template.name}</span>
                              <span style={{ fontSize: 12, color: 'var(--besm-dark-text)' }}>L{fa.level} • {fa.cpCost} CP</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <div style={styles.enhancementButtons}>
                <button 
                  style={styles.enhancementButton}
                  onClick={handleOpenEnhancementModal}
                >
                  Enhancements {currentEnhancements.length > 0 && `(${currentEnhancements.length})`}
                </button>
                <button 
                  style={styles.enhancementButton}
                  onClick={handleOpenLimiterModal}
                >
                  Limiters {currentLimiters.length > 0 && `(${currentLimiters.length})`}
                </button>
              </div>

              {/* Display current enhancements */}
              {currentEnhancements.length > 0 && (
                <div style={{marginTop: '16px', padding: '12px', backgroundColor: 'var(--besm-light-bg)', borderRadius: '8px'}}>
                  <h4 style={{fontWeight: 'bold', marginBottom: '8px'}}>Selected Enhancements:</h4>
                  <ul style={{listStyle: 'none', padding: '0'}}>
                    {[...currentEnhancements]
                      .sort((a, b) => a.template.name.localeCompare(b.template.name))
                      .map(enhancement => (
                      <li key={enhancement.id} style={{marginBottom: '8px', padding: '8px', backgroundColor: 'white', borderRadius: '4px', border: '1px solid var(--besm-light-gray)'}}>
                        <div style={{display: 'flex', justifyContent: 'space-between'}}>
                          <span style={{fontWeight: 'bold'}}>{enhancement.template.name}</span>
                          <div>
                            <span style={{marginRight: '10px'}}>Picks: {enhancement.template.picks}</span>
                            <button 
                              onClick={() => handleRemoveEnhancement(enhancement.id)}
                              style={{
                                backgroundColor: 'var(--besm-red)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                padding: '2px 6px',
                                cursor: 'pointer',
                                fontSize: '0.8rem'
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                        {enhancement.notes && <p style={{fontSize: '0.9rem', marginTop: '4px'}}>{enhancement.notes}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Display current limiters */}
              {currentLimiters.length > 0 && (
                <div style={{marginTop: '16px', padding: '12px', backgroundColor: 'var(--besm-light-bg)', borderRadius: '8px'}}>
                  <h4 style={{fontWeight: 'bold', marginBottom: '8px'}}>Selected Limiters:</h4>
                  <ul style={{listStyle: 'none', padding: '0'}}>
                    {[...currentLimiters]
                      .sort((a, b) => a.template.name.localeCompare(b.template.name))
                      .map(limiter => (
                      <li key={limiter.id} style={{marginBottom: '8px', padding: '8px', backgroundColor: 'white', borderRadius: '4px', border: '1px solid var(--besm-light-gray)'}}>
                        <div style={{display: 'flex', justifyContent: 'space-between'}}>
                          <span style={{fontWeight: 'bold'}}>{limiter.template.name}</span>
                          <div>
                            <span style={{marginRight: '10px'}}>Picks: {limiter.assignments ?? limiter.template.picks}</span>
                            <button 
                              onClick={() => handleRemoveLimiter(limiter.id)}
                              style={{
                                backgroundColor: 'var(--besm-red)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                padding: '2px 6px',
                                cursor: 'pointer',
                                fontSize: '0.8rem'
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                        {limiter.notes && <p style={{fontSize: '0.9rem', marginTop: '4px'}}>{limiter.notes}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Attribute notes input */}
              <div style={{ marginTop: '12px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Description / Notes</label>
                <textarea
                  value={attributeNotes}
                  onChange={(e) => setAttributeNotes(e.target.value)}
                  placeholder="Add a description for this attribute..."
                  style={{ width: '100%', minHeight: '70px', padding: '8px', border: '1px solid var(--besm-light-gray)', borderRadius: '6px', resize: 'vertical' }}
                />
              </div>

              {/* Cost and effective level */}
              <div style={{marginBottom: '16px'}}>
                <p style={styles.totalCost}>Total Cost: {calculateAttributeCost()} CP</p>
                {(currentEnhancements.length > 0 || currentLimiters.length > 0) && (
                  <p style={{...styles.totalCost, fontSize: '0.9rem', color: 'var(--besm-dark-text)'}}>
                    Level: {attributeLevel} ({calculateEffectiveLevel()})
                  </p>
                )}
              </div>

              {/* Validation warnings for effective level limits */}
              {(() => {
                const effectiveLevel = calculateEffectiveLevel();
                const isWeaponAttribute = selectedAttribute.name.toLowerCase().includes('weapon');

                if (!isWeaponAttribute && effectiveLevel === 1 && currentEnhancements.length > 0) {
                  return (
                    <p style={{fontSize: '0.8rem', color: 'var(--besm-red)', marginTop: '4px'}}>
                      ⚠️ Warning: Cannot add more enhancements - effective level cannot drop below 1
                    </p>
                  );
                }

                if (isWeaponAttribute && effectiveLevel === -1) {
                  return (
                    <p style={{fontSize: '0.8rem', color: 'var(--besm-red)', marginTop: '4px'}}>
                      ⚠️ Warning: Cannot add more enhancements - weapon effective level cannot drop below -1
                    </p>
                  );
                }

                if (isWeaponAttribute && effectiveLevel <= 0) {
                  return (
                    <p style={{fontSize: '0.8rem', color: 'var(--besm-orange)', marginTop: '4px'}}>
                      ℹ️ Note: Level {effectiveLevel} weapons have special damage rules (see BESM rulebook)
                    </p>
                  );
                }

                return null;
              })()}

              {/* Alternate Form Builder Modal mount for both new selection and editing */}
              {(() => {
                // Only mount when the selected or editing attribute is Alternate Form
                const isSelectedAF = selectedAttribute && (selectedAttribute.key === 'alternate_form' || selectedAttribute.name.toLowerCase() === 'alternate form');
                const isEditingAF = editingAttribute && (editingAttribute.template.key === 'alternate_form' || editingAttribute.template.name.toLowerCase() === 'alternate form');
                if (!isSelectedAF && !isEditingAF) return null;
                const enh = currentEnhancements?.length || 0;
                const lim = (currentLimiters || []).reduce((s, l: any) => s + (l.assignments ?? l.template?.picks ?? 1), 0);
                const eff = Math.max(1, attributeLevel - enh + lim);
                const budgetOverride = eff * 5;
                const existingConfig = isEditingAF ? editingAttribute!.alternateForm : afDraft;
                const attributeId = isEditingAF ? editingAttribute!.id : 'new';
                const handleSave = (config: AlternateFormConfig) => {
                  if (isEditingAF) {
                    onAttributeUpdate(editingAttribute!.id, { alternateForm: config });
                  } else {
                    setAfDraft(config);
                  }
                };
                return (
                  <AlternateFormBuilderModal
                    open={isAfBuilderOpen}
                    onClose={() => setIsAfBuilderOpen(false)}
                    attributeId={attributeId}
                    level={attributeLevel}
                    effectiveLevel={eff}
                    character={character}
                    existingConfig={existingConfig}
                    budgetOverride={budgetOverride}
                    onSave={handleSave}
                  />
                );
              })()}

              {/* Metamorphosis Builder Modal mount for both new selection and editing */}
              {(() => {
                // Only mount when the selected or editing attribute is Metamorphosis
                const isSelectedMeta = selectedAttribute && (selectedAttribute.key === 'metamorphosis' || selectedAttribute.name.toLowerCase() === 'metamorphosis');
                const isEditingMeta = editingAttribute && (editingAttribute.template.key === 'metamorphosis' || editingAttribute.template.name.toLowerCase() === 'metamorphosis');
                if (!isSelectedMeta && !isEditingMeta) return null;
                const enh = currentEnhancements?.length || 0;
                const lim = (currentLimiters || []).reduce((s, l: any) => s + (l.assignments ?? l.template?.picks ?? 1), 0);
                const eff = Math.max(1, attributeLevel - enh + lim);
                const budgetOverride = eff * 5;
                const existingConfig = isEditingMeta ? editingAttribute!.metamorphosis : metaDraft;
                const attributeId = isEditingMeta ? editingAttribute!.id : 'new';
                const handleSave = (config: AlternateFormConfig) => {
                  if (isEditingMeta) {
                    onAttributeUpdate(editingAttribute!.id, { metamorphosis: config });
                  } else {
                    setMetaDraft(config);
                  }
                };
                return (
                  <MetamorphosisBuilderModal
                    open={isMetaBuilderOpen}
                    onClose={() => setIsMetaBuilderOpen(false)}
                    attributeId={attributeId}
                    level={attributeLevel}
                    effectiveLevel={eff}
                    character={character}
                    existingConfig={existingConfig}
                    budgetOverride={budgetOverride}
                    onSave={handleSave}
                  />
                );
              })()}
              
              <button
                onClick={handleAddOrUpdateAttribute}
                style={styles.actionButton}
                disabled={!editingAttribute && character.availableCP < calculateAttributeCost()}
              >
                {editingAttribute ? 'Update Attribute' : 'Add Attribute'}
              </button>
              
            </div>
          ) : (
            <div style={styles.placeholder}>
              <p>Select an attribute from the list to see details.</p>
            </div>
          )}
        </div>
      </div>

      <div style={styles.selectedAttributesSection}>
        <h3 style={styles.header}>Selected Attributes</h3>
        {character.attributes.length === 0 ? (
          <p style={styles.description}>No attributes selected yet.</p>
        ) : (
          <div style={styles.selectedAttributesGrid}>
            {[...character.attributes]
              .sort((a, b) => {
                const nameCmp = a.template.name.localeCompare(b.template.name, undefined, { numeric: true, sensitivity: 'base' });
                if (nameCmp !== 0) return nameCmp;
                const aLvl = a.level ?? 0;
                const bLvl = b.level ?? 0;
                return aLvl - bLvl;
              })
              .map(attr => (
              <div key={attr.id} style={styles.selectedAttributeCard} onClick={() => handleAttributeSelect(attributes.find(a => a.id === attr.template.id)!, attr)}>
                <div style={styles.selectedCardHeader}>
                  <span style={styles.attributeName}>{attr.template.name}</span>
                  <button style={styles.removeButton} onClick={() => handleRemoveAttribute(attr.id)}>×</button>
                </div>
                <div>{(() => { const enh = (attr.enhancements||[]).length; const lim = (attr.limiters||[]).reduce((s,l:any)=> s + (l.assignments ?? l.template?.picks ?? 1),0); const eff = Math.max(1, (attr.level||1) - enh + lim); return `Level: ${attr.level}${(enh||lim)?` (${eff})`:''}`; })()}</div>
                <div>Cost: {attr.cpCost} CP</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--besm-drk-blue)', marginTop: '4px' }}>
                  {formatAttributeDetails(attr)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Step4Attributes;