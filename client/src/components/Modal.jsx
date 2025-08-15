import { useEffect } from "react";

const Modal = ({
  show,
  onClose,
  title,
  children,
  footer,
  size = "md",
  closeOnBackdropClick = false,
  showCloseIcon = true,
}) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (show) document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [show, onClose]);

  if (!show) return null;

  const sizeClass = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  }[size];

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4'
      onClick={() => closeOnBackdropClick && onClose()}
    >
      <div
        className={`bg-white rounded-lg shadow-xl w-full ${sizeClass} max-h-[90vh] overflow-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className='flex justify-between items-center border-b px-6 py-4'>
          {title && <div className='font-semibold'>{title}</div>}

          {showCloseIcon && (
            <button
              className='rounded-full hover:bg-slate-100 p-2 m-0 cursor-pointer'
              onClick={onClose}
            >
              <img
                width='15'
                height='15'
                src='https://img.icons8.com/ios/15/delete-sign.png'
                alt='delete-sign'
              />
            </button>
          )}
        </div>

        <div className='px-6 py-4'>{children}</div>

        {footer && <div className='px-6 py-4 border-t'>{footer}</div>}
      </div>
    </div>
  );
};

export default Modal;
