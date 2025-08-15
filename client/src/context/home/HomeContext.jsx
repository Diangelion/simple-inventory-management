import { NavLink, Outlet, useLocation } from "react-router";
import useGlobal from "../global/useGlobal";
import { useState, useMemo, useEffect, useCallback } from "react";
import { HomeContext, initialContextValue } from "./home.context";
import { debounce, validateInput } from "../../utils/input.utils";

const HomeProvider = () => {
  const location = useLocation();
  const page = location.pathname.split("/").pop();

  const { globalState } = useGlobal();

  const [homeState, setHomeState] = useState(initialContextValue.homeState);
  const [errors, setErrors] = useState({});
  const [inputValueHelper, setInputValueHelper] = useState("");

  const debouncedUpdateFilter = useMemo(
    () =>
      debounce((value) => {
        const validationErrors = validateInput(value, "Filter", true);
        if (Object.keys(validationErrors).length > 0) {
          setErrors(validationErrors);
          return;
        }

        setErrors({});
        setHomeState((prev) => ({ ...prev, filter: value }));
        homeState.refetch(value);
      }, 1000),
    [homeState]
  );

  const handleFilter = (e) => {
    const value = e.target.value;
    setInputValueHelper(value);
    debouncedUpdateFilter(value);
  };

  useEffect(() => {
    setInputValueHelper("");
    setHomeState((prev) => ({ ...prev, filter: "" }));
  }, [page]);

  const handleShowModal = useCallback(
    (show, isUpdate = false, callback = () => {}) => {
      setHomeState((prev) => ({
        ...prev,
        showModal: show,
        actionLabel: isUpdate ? "Perbarui" : "Tambah",
      }));
      callback();
    },
    []
  );

  const contextValue = useMemo(
    () => ({
      homeState,
      setHomeState,
      handleShowModal,
    }),
    [homeState, setHomeState, handleShowModal]
  );

  return (
    <HomeContext.Provider value={contextValue}>
      <div className='Home__Container w-full h-full p-10'>
        <h1 className='text-4xl font-bold mb-5'>
          Selamat datang, {globalState.name}!
        </h1>

        <div className='w-full flex items-center gap-x-5 mb-20'>
          <NavLink
            to='/home/kategori'
            className={`w-40 bg-slate-600 rounded-sm py-2 hover:opacity-75 text-center text-white ${
              page === "kategori" ? "active" : ""
            }`}
          >
            Kategori
          </NavLink>
          <NavLink
            to='/home/produk'
            className={`w-40 bg-slate-600 rounded-sm py-2 hover:opacity-75 text-center text-white ${
              page === "produk" ? "active" : ""
            }`}
          >
            Produk
          </NavLink>
          <NavLink
            to='/home/laporan'
            className={`w-40 bg-slate-600 rounded-sm py-2 hover:opacity-75 text-center text-white ${
              page === "laporan" ? "active" : ""
            }`}
          >
            Laporan
          </NavLink>
        </div>

        {page !== "home" && page !== "laporan" && (
          <>
            <div className='mb-5'>
              <div className='w-1/2 md:w-[calc(100%/3)] relative '>
                <input
                  type='text'
                  name='filter'
                  placeholder={`Cari nama ${page}...`}
                  className='w-full rounded-lg border px-2 py-1 focus:outline-none focus:ring-1'
                  value={inputValueHelper || ""}
                  onChange={handleFilter}
                  required
                />
                <img
                  width='20'
                  height='20'
                  src='https://img.icons8.com/ios-glyphs/30/8E8E8E/search--v1.png'
                  className='absolute top-1/2 right-2 translate-y-[-50%]'
                  alt='Search'
                />
              </div>
              {Object.keys(errors).length > 0 &&
                Object.keys(errors).map((errorKey) => (
                  <p key={errorKey} className='mt-1 text-sm text-red-500'>
                    {errors[errorKey]}
                  </p>
                ))}
            </div>

            <div className='w-full mb-10'>
              <button
                className='p-2 w-40 cursor-pointer text-center text-white bg-slate-600 rounded-sm'
                onClick={() => handleShowModal(true, false)}
              >
                Tambah {page}
              </button>
            </div>
          </>
        )}

        <Outlet />
      </div>
    </HomeContext.Provider>
  );
};

export default HomeProvider;
