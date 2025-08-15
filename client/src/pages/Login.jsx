import { useState } from "react";
import useGlobal from "../context/global/useGlobal";
import { validateInput } from "../utils/input.utils";

const Login = () => {
  const { login } = useGlobal();

  const [name, setName] = useState("");
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    const validationErrors = validateInput(name, "Nama");
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    login(name, (message) => setErrors({ credentials: message }));
  };

  return (
    <div className='h-full w-full flex flex-col justify-center gap-y-5 md:flex-row md:items-center md:gap-y-0'>
      <div className='mx-auto w-full text-center sm:w-1/2 md:w-[40%] md:text-left'>
        <h1 className='text-7xl font-bold'>Inventory</h1>
        <p>
          Inventory membantu Anda mengelola produk, kategori, dan stok dengan
          mudah, plus fitur ekspor laporan instan.
        </p>
      </div>
      <div className='w-xs sm:w-sm md:w-md mx-auto rounded-lg p-8'>
        <p className='mb-6 text-center'>Log in ke akun Anda</p>
        <form onSubmit={handleSubmit}>
          <div className='mb-4'>
            <label className='mb-2 block text-sm font-semibold' htmlFor='name'>
              Nama
            </label>
            <input
              id='name'
              type='text'
              name='name'
              placeholder='Masukkan nama Anda'
              className='w-full rounded-lg border p-2 focus:outline-none focus:ring-2'
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            {Object.keys(errors).length > 0 &&
              Object.keys(errors).map((errorKey) => (
                <p key={errorKey} className='mt-1 text-sm text-red-500'>
                  {errors[errorKey]}
                </p>
              ))}
          </div>

          <button
            type='submit'
            className='bg-black text-white w-full cursor-pointer rounded py-2 font-semibold transition duration-200 hover:opacity-85'
          >
            Log In
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
