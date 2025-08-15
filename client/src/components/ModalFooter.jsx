import React from "react";

const ModalFooter = ({ action, actionLabel, onCancel }) => {
  return (
    <div className='flex justify-end gap-x-2'>
      <button
        onClick={onCancel}
        className='w-20 bg-blue-500 text-white rounded-sm text-center cursor-pointer text-sm p-1 hover:opacity-75'
      >
        Batal
      </button>
      <button
        onClick={action}
        className='w-20 bg-red-500 text-white rounded-sm text-center cursor-pointer text-sm p-1 hover:opacity-75'
      >
        {actionLabel}
      </button>
    </div>
  );
};

export default ModalFooter;
