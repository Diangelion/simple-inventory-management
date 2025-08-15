import { useEffect, useState, useCallback } from "react";
import { getAllCategoryService } from "../services/category.service";
import { indexedDBStorage } from "../services/browser.storage.service";
import { generateShortIdentifier } from "../utils/data.processing.utils";

const ProductModalChildren = ({
  productForm,
  handleChange,
  errors,
  setErrors,
}) => {
  const [category, setCategory] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  useEffect(() => {
    const fetchCategory = async () => {
      const categoryData = await getAllCategoryService();
      setCategory(categoryData);
    };
    fetchCategory();
  }, []);

  const loadImagePreviews = useCallback(async () => {
    if (productForm.foto_produk.length > 0) {
      try {
        const previews = await Promise.all(
          productForm.foto_produk.map(async (photo) => {
            const base64 = await indexedDBStorage.get(photo);
            return {
              name: photo,
              preview: base64 || null,
            };
          })
        );
        setImagePreviews(previews);
      } catch (error) {
        console.error(
          "loadImagePreviews | Failed to load image previews:",
          error
        );
        setImagePreviews([]);
      }
    } else {
      setImagePreviews([]);
    }
  }, [productForm.foto_produk]);

  useEffect(() => {
    loadImagePreviews();
  }, [loadImagePreviews]);

  const handleImageChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length + productForm.foto_produk.length < 3) {
      setErrors((prev) => ({
        ...prev,
        image_error: "Unggah minimal 3 foto produk",
      }));
      return;
    }

    // eslint-disable-next-line no-unused-vars
    setErrors(({ image_error: _any, ...rest }) => rest);

    const invalidFiles = files.filter(
      (file) => !file.type.startsWith("image/")
    );
    if (invalidFiles.length > 0) {
      setErrors((prev) => ({
        ...prev,
        image_error: "Hanya gambar yang boleh diunggah",
      }));
      return;
    }

    const filePromises = files.map((file, index) => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = async (e) => {
          const base64 = e.target.result;
          const uniqueName = `p${generateShortIdentifier()}_${index}.jpg`;

          await indexedDBStorage.set(uniqueName, base64);

          resolve({
            preview: base64,
            name: uniqueName,
          });
        };
        reader.readAsDataURL(file);
      });
    });

    const imageData = await Promise.all(filePromises);
    const { name } = e.target;

    setImagePreviews(imageData);

    const newValue = [
      ...productForm.foto_produk,
      ...imageData.map((img) => img.name),
    ];
    handleChange({
      target: {
        name,
        value: newValue,
      },
    });
  };

  const removeImage = async (index, name) => {
    const removed = imagePreviews[index];

    try {
      await indexedDBStorage.remove(removed.name);
    } catch (err) {
      console.error("removeImage | Remove image from localforage error: ", err);
    }

    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    setImagePreviews(newPreviews);

    const newPhotos = Array.from(productForm.foto_produk).filter(
      (_, i) => i !== index
    );
    if (newPhotos.length < 3 && newPhotos.length > 0) {
      setErrors((prev) => ({
        ...prev,
        image_error: "Unggah minimal 3 foto produk",
      }));
    } else {
      if (errors) delete errors["image_error"];
    }

    handleChange({ target: { name, value: newPhotos } });
  };

  return (
    <>
      <div className='mb-4'>
        <label
          className='mb-2 block text-sm font-semibold'
          htmlFor='nama_produk'
        >
          Nama produk
        </label>
        <input
          id='nama_produk'
          type='text'
          name='nama_produk'
          placeholder='Masukkan nama produk'
          className='w-full rounded-lg border p-2 focus:outline-none focus:ring-2'
          value={productForm.nama_produk || ""}
          onChange={handleChange}
          required
        />
      </div>

      <div className='mb-4'>
        <label
          className='mb-2 block text-sm font-semibold'
          htmlFor='kode_produk'
        >
          Kode produk
        </label>
        <input
          id='kode_produk'
          type='text'
          name='kode_produk'
          placeholder='Masukkan kode produk'
          className='w-full rounded-lg border p-2 focus:outline-none focus:ring-2'
          value={productForm.kode_produk || ""}
          onChange={handleChange}
          required
        />
      </div>

      <div className='mb-4'>
        <label
          className='mb-2 block text-sm font-semibold'
          htmlFor='kategori_produk'
        >
          Kategori produk
        </label>
        <select
          id='categoryId'
          name='categoryId'
          value={productForm.categoryId || ""}
          className='w-full border rounded-lg py-2 px-1 focus:outline-none focus:ring-2 cursor-pointer'
          onChange={handleChange}
          required
        >
          <option value='' disabled>
            -- Pilih kategori --
          </option>
          {category?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nama_kategori}
            </option>
          ))}
        </select>
      </div>

      <div className='mb-4'>
        <label
          className='mb-2 block text-sm font-semibold'
          htmlFor='jumlah_barang'
        >
          Stok produk
        </label>
        <input
          id='jumlah_barang'
          type='number'
          name='jumlah_barang'
          placeholder='Masukkan stok produk'
          className='w-full rounded-lg border p-2 focus:outline-none focus:ring-2'
          value={productForm.jumlah_barang || ""}
          onChange={handleChange}
          required
        />
      </div>

      <div className='mb-4'>
        <label
          className='mb-2 block text-sm font-semibold'
          htmlFor='foto_produk'
        >
          Gambar produk <span className='text-red-500'>*</span>
          <span className='text-xs text-gray-500 ml-2'>(minimal 3 gambar)</span>
        </label>
        <div
          className='
            border-2 border-dashed border-gray-300 rounded-lg p-6 text-center
            hover:border-blue-400 transition-colors
          '
        >
          <input
            id='foto_produk'
            type='file'
            name='foto_produk'
            multiple
            accept='image/*'
            className='hidden'
            onChange={handleImageChange}
            required
          />
          <label htmlFor='foto_produk' className='cursor-pointer'>
            <div className='flex flex-col items-center'>
              <svg
                className='w-12 h-12 text-gray-400 mb-3'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 48 48'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02'
                />
              </svg>
              <p className='text-lg font-medium'>Tekan untuk unggah gambar</p>
              <p className='text-sm text-gray-500'>
                JPG, PNG, GIF (Maksimal 10MB per file)
              </p>
              <p className='text-sm text-red-500 mt-1'>
                Minimal 3 foto wajib diunggah
              </p>
            </div>
          </label>
        </div>

        {imagePreviews.length > 0 && (
          <div className='mt-4'>
            <h4 className='text-sm font-semibold mb-3'>Preview foto produk</h4>
            <div className='grid grid-cols-2 md:grid-cols-3 gap-4'>
              {imagePreviews.map((image, index) => (
                <div key={index} className='relative group'>
                  <div className='aspect-square rounded-lg overflow-hidden border-2 border-gray-200'>
                    <img
                      src={
                        image.preview || "https://placehold.co/200?text=Error"
                      }
                      alt={`Preview ${index + 1}`}
                      className='w-full h-full object-cover'
                    />
                  </div>

                  <button
                    type='button'
                    onClick={() => removeImage(index, "foto_produk")}
                    className='absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors cursor-pointer'
                  >
                    <img
                      width='15'
                      height='15'
                      src='https://img.icons8.com/ios/15/FFFFFF/delete-sign.png'
                      alt='delete-sign'
                    />
                  </button>

                  <div className='absolute bottom-0 left-0 right-0 bg-black bg-opacity-75 text-white text-xs p-2'>
                    <p className='truncate'>{image.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {errors &&
        Object.keys(errors).length > 0 &&
        Object.keys(errors).map((errorKey) => (
          <p key={errorKey} className='mt-1 text-sm text-red-500'>
            {errors[errorKey]}
          </p>
        ))}
    </>
  );
};

export default ProductModalChildren;
