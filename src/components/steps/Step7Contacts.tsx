import React, { useState } from 'react';
import { Plus, Trash2, Search, Filter, X, Users, Shield, AlertTriangle, ShoppingCart, RefreshCw, Gift } from 'lucide-react';
import { Character, RankPool } from '../../types/character';
import { CONTACT_TYPES, CONTACT_CATEGORIES, IDENTITY_TYPES, ContactType, CharacterContact } from '../../data/contactsData';
import { usePow } from '../PowEffect';

interface Step7ContactsProps {
  character: Character;
  onContactsChange: (contacts: CharacterContact[]) => void;
  canSpendRank: (rank: keyof RankPool, amount?: number) => boolean;
  spendRank: (rank: keyof RankPool, amount?: number) => void;
  refundRank: (rank: keyof RankPool, amount?: number) => void;
  getFreeContactsAvailable?: () => number;
  useFreeContact?: () => boolean;
  freeOriginContact?: () => void;
}

export const Step7Contacts: React.FC<Step7ContactsProps> = ({
  character,
  onContactsChange,
  canSpendRank,
  spendRank,
  refundRank,
  getFreeContactsAvailable,
  useFreeContact,
  freeOriginContact
}) => {
  const [showContactBrowser, setShowContactBrowser] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingCustom, setIsAddingCustom] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [selectedContactForPurchase, setSelectedContactForPurchase] = useState<{
    contact: ContactType;
    subcategory?: string;
    useFree?: boolean;
  } | null>(null);
  const [contactForm, setContactForm] = useState({
    name: '',
    relationship: '',
    identity: 'secret' as 'secret' | 'heroic' | 'both'
  });
  const [customContactForm, setCustomContactForm] = useState({
    name: '',
    type: '',
    subcategory: '',
    relationship: '',
    identity: 'secret' as 'secret' | 'heroic' | 'both',
    customDescription: ''
  });

  const pow = usePow();

  // POW! on field focus helper
  const powOnFocus = () => {
    if (Math.random() > 0.7) pow(['ZAP!', 'BOOM!', 'WOW!'][Math.floor(Math.random() * 3)]);
  };

  const filteredContacts = CONTACT_TYPES.filter(contact => {
    const matchesCategory = selectedCategory === 'all' || contact.category === selectedCategory;
    const matchesSearch = contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Calculate contact slots properly - separate free from purchased
  const purchasedContactSlots = (character.rankPool.GD10 - character.availableRanks.GD10) * 2;
  const freeContacts = character.contacts.filter(c => c.isFree).length;
  const purchasedContacts = character.contacts.filter(c => !c.isFree).length;
  const totalContacts = character.contacts.length;
  const availableSlots = purchasedContactSlots - purchasedContacts;
  const excessContacts = Math.max(0, purchasedContacts - purchasedContactSlots);
  const freeContactsAvailable = getFreeContactsAvailable ? getFreeContactsAvailable() : 0;

  const handlePurchaseContactSlots = () => {
    if (canSpendRank('GD10', 1)) {
      spendRank('GD10', 1);
    }
  };

  const handleRefundContactSlots = () => {
    const spentGD10 = character.rankPool.GD10 - character.availableRanks.GD10;
    if (spentGD10 > 0) {
      // Calculate how many GD10 ranks we can safely refund
      const contactsToKeep = purchasedContacts;
      const minGD10Needed = Math.ceil(contactsToKeep / 2);
      const canRefund = spentGD10 - minGD10Needed;
      
      if (canRefund > 0) {
        refundRank('GD10', 1);
      } else {
        alert('Cannot refund GD10 ranks - you need at least ' + minGD10Needed + ' GD10 ranks to support your current purchased contacts.');
      }
    }
  };

  const handleInitiatePurchase = (contactType: ContactType, subcategory?: string, useFree: boolean = false) => {
    if (!useFree && availableSlots <= 0) {
      alert('You need to purchase more contact slots first. Each GD10 rank provides 2 contact slots.');
      return;
    }

    if (useFree && freeContactsAvailable <= 0) {
      alert('You have no free contacts available from your origin.');
      return;
    }

    setSelectedContactForPurchase({ contact: contactType, subcategory, useFree });
    setContactForm({
      name: '',
      relationship: '',
      identity: 'secret'
    });
    setShowPurchaseModal(true);
  };

  const handleCompletePurchase = () => {
    if (!selectedContactForPurchase || !contactForm.name || !contactForm.relationship) {
      alert('Please fill in all required fields.');
      return;
    }

    const { contact, subcategory, useFree } = selectedContactForPurchase;

    // Handle free contact from origin
    if (useFree && useFreeContact) {
      if (useFreeContact()) {
        const newContact: CharacterContact = {
          id: `${contact.id}_${Date.now()}`,
          name: contactForm.name,
          type: contact.id,
          subcategory: subcategory,
          relationship: contactForm.relationship,
          identity: contactForm.identity,
          isFree: true
        };

        const newContacts = [...character.contacts, newContact];
        onContactsChange(newContacts);
        
        setShowPurchaseModal(false);
        setSelectedContactForPurchase(null);
        setShowContactBrowser(false);
        setContactForm({
          name: '',
          relationship: '',
          identity: 'secret'
        });
        return;
      }
    }

    const newContact: CharacterContact = {
      id: `${contact.id}_${Date.now()}`,
      name: contactForm.name,
      type: contact.id,
      subcategory: subcategory,
      relationship: contactForm.relationship,
      identity: contactForm.identity,
      isFree: false
    };

    const newContacts = [...character.contacts, newContact];
    onContactsChange(newContacts);
    
    setShowPurchaseModal(false);
    setSelectedContactForPurchase(null);
    setShowContactBrowser(false);
    setContactForm({
      name: '',
      relationship: '',
      identity: 'secret'
    });
  };

  const handleAddCustomContact = (useFree: boolean = false) => {
    if (!customContactForm.name || !customContactForm.relationship) {
      alert('Please fill in all required fields.');
      return;
    }

    // Handle free contact from origin
    if (useFree && useFreeContact) {
      if (useFreeContact()) {
        const newContact: CharacterContact = {
          id: `custom_${Date.now()}`,
          name: customContactForm.name,
          type: 'custom',
          relationship: customContactForm.relationship,
          identity: customContactForm.identity,
          customDescription: customContactForm.customDescription,
          isFree: true
        };

        const newContacts = [...character.contacts, newContact];
        onContactsChange(newContacts);
        
        setCustomContactForm({
          name: '',
          type: '',
          subcategory: '',
          relationship: '',
          identity: 'secret',
          customDescription: ''
        });
        setIsAddingCustom(false);
        return;
      }
    }

    if (availableSlots <= 0) {
      alert('You need to purchase more contact slots first. Each GD10 rank provides 2 contact slots.');
      return;
    }

    const newContact: CharacterContact = {
      id: `custom_${Date.now()}`,
      name: customContactForm.name,
      type: 'custom',
      relationship: customContactForm.relationship,
      identity: customContactForm.identity,
      customDescription: customContactForm.customDescription,
      isFree: false
    };

    const newContacts = [...character.contacts, newContact];
    onContactsChange(newContacts);
    
    setCustomContactForm({
      name: '',
      type: '',
      subcategory: '',
      relationship: '',
      identity: 'secret',
      customDescription: ''
    });
    setIsAddingCustom(false);
  };

  const handleRemoveContact = (index: number) => {
    const contact = character.contacts[index];
    
    if (contact.isFree && freeOriginContact) {
      // Free up the origin contact slot
      freeOriginContact();
    }
    
    const newContacts = character.contacts.filter((_, i) => i !== index);
    onContactsChange(newContacts);
  };

  const handleUpdateContactIdentity = (index: number, identity: 'secret' | 'heroic' | 'both') => {
    const newContacts = [...character.contacts];
    newContacts[index] = { ...newContacts[index], identity };
    onContactsChange(newContacts);
  };

  const getContactTypeInfo = (typeId: string) => {
    return CONTACT_TYPES.find(t => t.id === typeId);
  };

  const getIdentityDisplay = (identity: string) => {
    switch (identity) {
      case 'secret': return '(S)';
      case 'heroic': return '(H)';
      case 'both': return '';
      default: return '';
    }
  };

  return (
    <div>
      <div className="form-group" style={{ textAlign: 'center', marginBottom: 24 }}>
        <h2 className="panel-title">Contacts</h2>
        <div className="speech-bubble" style={{ margin: '0 auto', maxWidth: 700 }}>
          Contacts are important allies, informants, and resources for your hero. Each contact costs a slot, which can be purchased with GD10 ranks or gained for free from your origin.
        </div>
        {character.origin && freeContactsAvailable > 0 && (
          <div className="speech-bubble" style={{ background: '#e0ffe0', color: '#008000', marginTop: 16 }}>
            <Gift style={{ marginRight: 8 }} />
            Your {character.origin.name} origin provides {freeContactsAvailable} free contact{freeContactsAvailable > 1 ? 's' : ''}!
          </div>
        )}
      </div>

      {/* Contact Slots Management */}
      <div className="mb-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-blue-900">Contact Slots</h3>
            <p className="text-blue-700">Each GD10 rank provides 2 contact slots</p>
          </div>
          <div className="text-right">
            <div className={`text-2xl font-bold ${excessContacts > 0 ? 'text-red-600' : 'text-blue-900'}`}>
              {purchasedContacts} / {purchasedContactSlots}
            </div>
            <div className="text-sm text-blue-600">Purchased Contacts</div>
            {freeContacts > 0 && (
              <div className="text-sm text-green-600 font-medium">
                +{freeContacts} free from origin
              </div>
            )}
            {excessContacts > 0 && (
              <div className="text-sm text-red-600 font-medium">
                {excessContacts} over limit
              </div>
            )}
            {freeContactsAvailable > 0 && (
              <div className="text-sm text-green-600 font-medium">
                {freeContactsAvailable} free available
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="text-sm text-blue-700">
            <p>Available GD10 ranks: {character.availableRanks.GD10}</p>
            <p>Available contact slots: {Math.max(0, availableSlots)}</p>
            <p>Total contacts: {totalContacts} ({purchasedContacts} purchased + {freeContacts} free)</p>
            {freeContactsAvailable > 0 && (
              <p className="text-green-600 font-medium">
                Free contacts available: {freeContactsAvailable}
              </p>
            )}
            {excessContacts > 0 && (
              <p className="text-red-600 font-medium">
                Warning: You have {excessContacts} purchased contacts over your limit
              </p>
            )}
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={handleRefundContactSlots}
              disabled={character.rankPool.GD10 - character.availableRanks.GD10 === 0}
              className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refund 1 GD10</span>
            </button>
            
            <button
              onClick={handlePurchaseContactSlots}
              disabled={!canSpendRank('GD10', 1)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Buy 2 Contact Slots (1 GD10)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4 mb-8 justify-center">
        <button
          onClick={() => setShowContactBrowser(true)}
          disabled={availableSlots <= 0 && freeContactsAvailable <= 0}
          className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Users className="w-5 h-5" />
          <span>Browse Contacts</span>
        </button>
        
        <button
          onClick={() => setIsAddingCustom(true)}
          disabled={availableSlots <= 0 && freeContactsAvailable <= 0}
          className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Create Custom Contact</span>
        </button>
      </div>

      {/* Current Contacts */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Current Contacts</h3>

        {character.contacts.length === 0 ? (
          <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No contacts added yet.</p>
            <p className="text-sm text-gray-400">Purchase contact slots and browse available contacts or create custom ones to build your network.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {character.contacts.map((contact, index) => {
              const contactType = getContactTypeInfo(contact.type);
              const isOverLimit = !contact.isFree && (character.contacts.filter((c, i) => i <= index && !c.isFree).length > purchasedContactSlots);
              
              return (
                <div key={index} className={`border rounded-lg p-4 transition-colors ${
                  contact.isFree 
                    ? 'bg-green-50 border-green-300' 
                    : isOverLimit 
                      ? 'bg-red-50 border-red-300' 
                      : 'bg-white border-gray-200'
                }`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className={`text-lg font-semibold ${
                          contact.isFree ? 'text-green-900' :
                          isOverLimit ? 'text-red-900' : 'text-gray-900'
                        }`}>
                          {contact.name} {getIdentityDisplay(contact.identity)}
                        </h4>
                        {contactType && (
                          <span className={`px-2 py-1 text-xs font-medium rounded ${
                            contact.isFree 
                              ? 'bg-green-200 text-green-800'
                              : isOverLimit 
                                ? 'bg-red-200 text-red-800' 
                                : 'bg-blue-100 text-blue-800'
                          }`}>
                            {contactType.name}
                          </span>
                        )}
                        {contact.isFree && (
                          <span className="px-2 py-1 bg-green-200 text-green-800 text-xs font-medium rounded">
                            Free from Origin
                          </span>
                        )}
                        {isOverLimit && !contact.isFree && (
                          <span className="px-2 py-1 bg-red-200 text-red-800 text-xs font-medium rounded">
                            Over Limit
                          </span>
                        )}
                      </div>
                      <p className={`text-sm mb-2 ${
                        contact.isFree ? 'text-green-700' :
                        isOverLimit ? 'text-red-700' : 'text-gray-600'
                      }`}>
                        {contact.relationship}
                      </p>
                      
                      {/* Identity Selection */}
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-xs font-medium text-gray-500">Identity:</span>
                        <select
                          value={contact.identity}
                          onChange={(e) => handleUpdateContactIdentity(index, e.target.value as any)}
                          className="text-xs px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                          onFocus={powOnFocus}
                        >
                          {IDENTITY_TYPES.map(type => (
                            <option key={type.id} value={type.id}>
                              {type.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {contactType && (
                        <div className={`text-xs ${
                          contact.isFree ? 'text-green-600' :
                          isOverLimit ? 'text-red-600' : 'text-gray-500'
                        }`}>
                          <div><strong>Resources:</strong> {contactType.resources}</div>
                          {contactType.risks && contactType.risks.length > 0 && (
                            <div className="text-orange-600 mt-1">
                              <AlertTriangle className="w-3 h-3 inline mr-1" />
                              <strong>Risks:</strong> {contactType.risks.join(', ')}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    
                    <button
                      onClick={() => handleRemoveContact(index)}
                      className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                      title="Remove Contact"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Contact Browser Modal */}
      {showContactBrowser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-7xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-gray-900">Contact Browser</h3>
                <button
                  onClick={() => setShowContactBrowser(false)}
                  className="p-2 text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              {freeContactsAvailable > 0 && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Gift className="w-4 h-4 text-green-600" />
                    <span className="text-green-800 font-medium">
                      You have {freeContactsAvailable} free contact{freeContactsAvailable > 1 ? 's' : ''} from your origin!
                    </span>
                  </div>
                </div>
              )}
              
              {/* Filters */}
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    onFocus={powOnFocus}
                  >
                    <option value="all">All Categories</option>
                    {CONTACT_CATEGORIES.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="flex items-center space-x-2 flex-1 max-w-md">
                  <Search className="w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Search contacts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    onFocus={powOnFocus}
                  />
                </div>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredContacts.map((contact) => (
                  <div key={contact.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-gray-900">{contact.name}</h4>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                            {CONTACT_CATEGORIES.find(c => c.id === contact.category)?.name}
                          </span>
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">
                            Max Resources: {contact.resources}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3">{contact.description}</p>
                    
                    {contact.specialServices.length > 0 && (
                      <div className="mb-3">
                        <h5 className="text-xs font-semibold text-gray-700 mb-1">Services:</h5>
                        <ul className="text-xs text-gray-600 space-y-1">
                          {contact.specialServices.slice(0, 3).map((service, index) => (
                            <li key={index}>• {service}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {contact.risks && contact.risks.length > 0 && (
                      <div className="mb-3">
                        <h5 className="text-xs font-semibold text-orange-700 mb-1 flex items-center">
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          Risks:
                        </h5>
                        <ul className="text-xs text-orange-600 space-y-1">
                          {contact.risks.map((risk, index) => (
                            <li key={index}>• {risk}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Subcategories */}
                    {contact.subcategories && contact.subcategories.length > 0 ? (
                      <div className="space-y-2">
                        <h5 className="text-xs font-semibold text-gray-700">Choose Specialization:</h5>
                        {contact.subcategories.map((sub) => (
                          <div key={sub.id} className="flex space-x-2">
                            {freeContactsAvailable > 0 && (
                              <button
                                onClick={() => handleInitiatePurchase(contact, sub.id, true)}
                                className="flex-1 text-left p-2 bg-green-100 border border-green-300 rounded hover:bg-green-200 transition-colors"
                              >
                                <div className="font-medium text-sm text-green-900">{sub.name}</div>
                                <div className="text-xs text-green-700">{sub.description}</div>
                                <div className="text-xs text-green-600 mt-1">Resources: {sub.resources} (FREE)</div>
                              </button>
                            )}
                            <button
                              onClick={() => handleInitiatePurchase(contact, sub.id, false)}
                              disabled={availableSlots <= 0}
                              className="flex-1 text-left p-2 bg-white border border-gray-200 rounded hover:bg-blue-50 hover:border-blue-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <div className="font-medium text-sm text-gray-900">{sub.name}</div>
                              <div className="text-xs text-gray-600">{sub.description}</div>
                              <div className="text-xs text-green-600 mt-1">Resources: {sub.resources}</div>
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex space-x-2">
                        {freeContactsAvailable > 0 && (
                          <button
                            onClick={() => handleInitiatePurchase(contact, undefined, true)}
                            className="flex-1 px-3 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                          >
                            Use Free
                          </button>
                        )}
                        <button
                          onClick={() => handleInitiatePurchase(contact, undefined, false)}
                          disabled={availableSlots <= 0}
                          className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Buy Contact
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              {filteredContacts.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500">No contacts found matching your criteria.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Purchase Contact Modal */}
      {showPurchaseModal && selectedContactForPurchase && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Add Contact</h3>
              <p className="text-sm text-gray-600 mt-1">
                {selectedContactForPurchase.contact.name}
                {selectedContactForPurchase.subcategory && 
                  ` - ${selectedContactForPurchase.contact.subcategories?.find(s => s.id === selectedContactForPurchase.subcategory)?.name}`
                }
                {selectedContactForPurchase.useFree && (
                  <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">
                    FREE from Origin
                  </span>
                )}
              </p>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Name *
                </label>
                <input
                  type="text"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Dr. Sarah Chen, Detective Martinez"
                  onFocus={powOnFocus}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Relationship *
                </label>
                <textarea
                  value={contactForm.relationship}
                  onChange={(e) => setContactForm({ ...contactForm, relationship: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Describe how you know this contact and what they can provide..."
                  onFocus={powOnFocus}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Identity Access
                </label>
                <select
                  value={contactForm.identity}
                  onChange={(e) => setContactForm({ ...contactForm, identity: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  onFocus={powOnFocus}
                >
                  {IDENTITY_TYPES.map(type => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-200 flex space-x-3">
              <button
                onClick={handleCompletePurchase}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Add Contact
              </button>
              <button
                onClick={() => {
                  setShowPurchaseModal(false);
                  setSelectedContactForPurchase(null);
                }}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Contact Form */}
      {isAddingCustom && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Custom Contact</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contact Name *
              </label>
              <input
                type="text"
                value={customContactForm.name}
                onChange={(e) => setCustomContactForm({ ...customContactForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Dr. Sarah Chen, Detective Martinez"
                onFocus={powOnFocus}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Relationship *
              </label>
              <textarea
                value={customContactForm.relationship}
                onChange={(e) => setCustomContactForm({ ...customContactForm, relationship: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe how you know this contact and what they can provide..."
                onFocus={powOnFocus}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Identity Access
              </label>
              <select
                value={customContactForm.identity}
                onChange={(e) => setCustomContactForm({ ...customContactForm, identity: e.target.value as any })}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                onFocus={powOnFocus}
              >
                {IDENTITY_TYPES.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Notes
              </label>
              <textarea
                value={customContactForm.customDescription}
                onChange={(e) => setCustomContactForm({ ...customContactForm, customDescription: e.target.value })}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Any special notes about this contact..."
                onFocus={powOnFocus}
              />
            </div>
            
            <div className="flex space-x-3">
              {freeContactsAvailable > 0 && (
                <button
                  onClick={() => handleAddCustomContact(true)}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                >
                  Use Free Contact
                </button>
              )}
              
              <button
                onClick={() => handleAddCustomContact(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Buy Contact
              </button>
              
              <button
                onClick={() => {
                  setIsAddingCustom(false);
                  setCustomContactForm({
                    name: '',
                    type: '',
                    subcategory: '',
                    relationship: '',
                    identity: 'secret',
                    customDescription: ''
                  });
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contact Guidelines */}
      <div className="space-y-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h4 className="font-semibold text-blue-800 mb-3">Contact System</h4>
          <div className="text-sm text-blue-700 space-y-2">
            <ul className="space-y-1">
              <li>• <strong>Cost:</strong> Contacts cost GD10 ranks at 2-for-1 rate</li>
              <li>• <strong>Friendly Status:</strong> All contacts are considered Friendly for response purposes</li>
              <li>• <strong>Resources:</strong> Contacts can provide equipment and materials according to their resource level</li>
              <li>• <strong>Identity Management:</strong> Assign contacts to secret (S), heroic (H), or both identities</li>
              <li>• <strong>Advancement:</strong> Contacts can be gained through adventures as Judge rewards</li>
              <li>• <strong>Origin Bonuses:</strong> Some origins provide free contacts</li>
            </ul>
          </div>
        </div>

        {character.origin && (
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
            <h4 className="font-semibold text-purple-800 mb-3">Origin: {character.origin.name}</h4>
            <div className="text-sm text-purple-700 space-y-2">
              {character.origin.bonuses.filter(b => b.type === 'contact').map((bonus, index) => (
                <div key={index}>
                  <p>• <strong>Free Contact:</strong> {
                    bonus.value === 'free_superhero' ? 'Any superhero contact of your choice' :
                    bonus.value === 'human_world' ? 'Any contact to help navigate human society' :
                    bonus.value === 'origin_related' ? 'Any contact related to your transformation origin' :
                    bonus.value
                  }</p>
                </div>
              ))}
              <p className="text-xs mt-2">Free contacts don't cost GD10 ranks and are marked with a green badge.</p>
            </div>
          </div>
        )}

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h4 className="font-semibold text-yellow-800 mb-3">Identity Considerations</h4>
          <div className="text-sm text-yellow-700 space-y-2">
            <ul className="space-y-1">
              <li>• <strong>Secret Identity (S):</strong> Contact only knows civilian identity - provides less risk</li>
              <li>• <strong>Heroic Identity (H):</strong> Contact only knows heroic identity - may call for heroic acts</li>
              <li>• <strong>Both Identities:</strong> Contact knows both - maximum trust but maximum risk</li>
              <li>• <strong>Risk vs. Reward:</strong> Secret identity contacts are safer but may be less useful in heroic situations</li>
            </ul>
          </div>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
          <h4 className="font-semibold text-orange-800 mb-3">Gaining and Losing Contacts</h4>
          <div className="text-sm text-orange-700 space-y-2">
            <ul className="space-y-1">
              <li>• <strong>Gaining:</strong> Through advancement spending or Judge rewards during adventures</li>
              <li>• <strong>Losing:</strong> Acting against contact's interests may result in loss</li>
              <li>• <strong>Recovery:</strong> Regaining lost contacts costs half the original cost</li>
              <li>• <strong>Powerful Contacts:</strong> Higher-level contacts may interfere more in your life</li>
              <li>• <strong>Criminal Contacts:</strong> May create Karma-losing situations</li>
            </ul>
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h4 className="font-semibold text-green-800 mb-3">Contact Categories</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-green-700">
            {CONTACT_CATEGORIES.map(category => (
              <div key={category.id}>
                <p className="font-medium">{category.name}:</p>
                <p className="text-xs">{category.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};