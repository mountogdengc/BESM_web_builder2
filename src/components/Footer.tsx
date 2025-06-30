import React from 'react';
import { ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 py-8 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Attribution */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Attribution</h3>
            <p className="text-sm mb-2">
              This character builder is based on the <strong>Heroic RPG</strong> created by{' '}
              <span className="text-blue-400 font-medium">Andrew Collas</span>.
            </p>
            <p className="text-xs text-gray-400">
              Used under Creative Commons Attribution-ShareAlike (CC BY-SA) license.
            </p>
          </div>

          {/* License Information */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">License</h3>
            <div className="text-sm space-y-2">
              <div className="flex items-center space-x-2">
                <span className="bg-blue-600 text-white px-2 py-1 rounded text-xs font-medium">
                  CC BY-SA
                </span>
                <span>Creative Commons Attribution-ShareAlike</span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                This work is licensed under a Creative Commons Attribution-ShareAlike license. 
                You are free to distribute, remix, adapt, and build upon this material in any medium 
                or format, so long as attribution is given to the creator. If you remix, adapt, or 
                build upon the material, you must license the modified material under identical terms.
              </p>
            </div>
          </div>
        </div>

        {/* License Details */}
        <div className="mt-8 pt-6 border-t border-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-400">
            <div>
              <h4 className="font-medium text-gray-300 mb-2">License Requirements:</h4>
              <ul className="space-y-1">
                <li><strong>BY:</strong> Credit must be given to the creator (Andrew Collas)</li>
                <li><strong>SA:</strong> Adaptations must be shared under the same terms</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-300 mb-2">Permissions:</h4>
              <ul className="space-y-1">
                <li>✓ Commercial use allowed</li>
                <li>✓ Distribution and modification permitted</li>
                <li>✓ Adaptation and building upon the work encouraged</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-6 pt-4 border-t border-gray-700 text-center">
          <p className="text-xs text-gray-500">
            Heroic RPG © Andrew Collas • Character Builder Tool • Licensed under CC BY-SA
          </p>
        </div>
      </div>
    </footer>
  );
};