export const validateInput = (input, label, onlySecurity = false) => {
  const errors = {};
  let localInput = input;

  if (!onlySecurity) {
    if (localInput === null || localInput === undefined) {
      errors.empty = `${label} tidak boleh kosong`;
      return;
    }

    if (typeof localInput === "number" || !isNaN(Number(localInput))) {
      const num = Number(localInput);
      if (isNaN(num)) {
        errors.numeric = `${label} harus berupa angka valid`;
      } else if (num <= 0) {
        errors.positive = `${label} harus lebih besar dari 0`;
      }
    } else {
      localInput = String(localInput).trim();
      if (!localInput) {
        errors.empty = `${label} tidak boleh kosong`;
        return;
      }
    }
  } else {
    if (localInput !== null && localInput !== undefined) {
      localInput = String(localInput);
    }
  }

  const securityValidations = [
    {
      key: "xss",
      pattern: /[<>"'`]/,
      message: `${label} mengandung karakter yang tidak diizinkan (XSS)`,
    },
    {
      key: "sql",
      pattern:
        /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|EXEC|ALTER|CREATE|TRUNCATE)\b)|(--)|(;)/i,
      message: `${label} mengandung kata kunci SQL berbahaya`,
    },
    {
      key: "dangerous",
      pattern: /(javascript:|on\w+=)/i,
      message: `${label} mengandung pola berbahaya`,
    },
  ];

  securityValidations
    .filter(({ pattern }) => pattern.test(localInput))
    .forEach(({ key, message }) => {
      errors[key] = message;
    });

  return errors;
};

export const debounce = (fn, delay) => {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
};

export const getFormattedDate = (currentDate = new Date()) =>
  currentDate.toISOString().split("T")[0];
