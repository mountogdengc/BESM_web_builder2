import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 py-8 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Copyright */}
        <div className="text-center">
          <p className="text-xs text-gray-500">
            BESM 4th Edition © Dyskami Publishing Company • Character Builder Tool by David Morris
          </p>
        </div>
      </div>
    </footer>
  );
};