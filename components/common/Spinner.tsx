
import React from 'react';

interface SpinnerProps {
    text: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ text }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-3 p-4">
      <div className="w-12 h-12 border-4 border-kompeki/20 border-t-kompeki rounded-full animate-spin"></div>
      <p className="text-kompeki font-semibold">{text}</p>
    </div>
  );
};
