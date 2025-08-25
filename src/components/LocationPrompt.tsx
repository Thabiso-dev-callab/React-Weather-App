import React from "react";

interface LocationPromptProps {
  onAllow: () => void;
  onDeny: () => void;
}

const LocationPrompt: React.FC<LocationPromptProps> = ({ onAllow, onDeny }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg w-80 text-center">
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">
          Allow Location Access?
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
          This app can show the weather for your current location. Do you want to allow access?
        </p>
        <div className="flex justify-between">
          <button
            onClick={onDeny}
            className="px-4 py-2 bg-gray-300 dark:bg-gray-600 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition"
          >
            Deny
          </button>
          <button
            onClick={onAllow}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Allow
          </button>
        </div>
      </div>
    </div>
  );
};

export default LocationPrompt;
