const CategoryModalChildren = ({ name, handleChange, errors }) => {
  return (
    <div className='mb-4'>
      <label
        className='mb-2 block text-sm font-semibold'
        htmlFor='nama_kategori'
      >
        Nama kategori
      </label>
      <input
        id='nama_kategori'
        type='text'
        name='nama_kategori'
        placeholder='Masukkan nama kategori'
        className='w-full rounded-lg border p-2 focus:outline-none focus:ring-2'
        value={name || ""}
        onChange={handleChange}
        required
      />
      {errors &&
        Object.keys(errors).length > 0 &&
        Object.keys(errors).map((errorKey) => (
          <p key={errorKey} className='mt-1 text-sm text-red-500'>
            {errors[errorKey]}
          </p>
        ))}
    </div>
  );
};

export default CategoryModalChildren;
