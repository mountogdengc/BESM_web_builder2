import React, { useState } from 'react';
import { useCharacter } from '../../context/CharacterContext';
import TemplateSelection from '../TemplateSelection';
import { RaceTemplate, ClassTemplate, SizeTemplate } from '../../data';

const TemplateStep: React.FC = () => {
  const { character, updateCharacter } = useCharacter();
  const [selectedTemplate, setSelectedTemplate] = useState<RaceTemplate | ClassTemplate | SizeTemplate | null>(null);

  const handleTemplateSelect = (template: RaceTemplate | ClassTemplate | SizeTemplate) => {
    setSelectedTemplate(template);
    
    // Update character based on template type
    if (template.template === 'race') {
      updateCharacter({
        race: template as RaceTemplate,
        // Apply race attributes, stats, etc.
      });
    } else if (template.template === 'class') {
      updateCharacter({
        class: template as ClassTemplate,
        // Apply class attributes, stats, etc.
      });
    } else if (template.template === 'size') {
      updateCharacter({
        size: template as SizeTemplate,
        // Apply size modifiers, etc.
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Select Your Character Templates</h2>
        <p className="text-gray-600">
          Choose from available race, class, and size templates to define your character's base attributes and abilities.
        </p>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium mb-4">Available Templates</h3>
        <TemplateSelection 
          onTemplateSelect={handleTemplateSelect}
          selectedTemplate={selectedTemplate}
        />
      </div>

      {selectedTemplate && (
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h3 className="font-medium text-blue-800 mb-2">
            Selected {selectedTemplate.template.charAt(0).toUpperCase() + selectedTemplate.template.slice(1)}: {selectedTemplate.name}
          </h3>
          {'description' in selectedTemplate && selectedTemplate.description && (
            <p className="text-blue-700">{selectedTemplate.description}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default TemplateStep;
