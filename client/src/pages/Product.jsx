import { useEffect, useCallback, useMemo, useState } from "react";
import DataTable from "react-data-table-component";
import useHome from "../context/home/useHome";
import {
  createDataTableColumns,
  generateNumberIdentifier,
} from "../utils/data.processing.utils";
import Modal from "../components/Modal";
import ModalFooter from "../components/ModalFooter";
import { validateInput } from "../utils/input.utils";
import {
  addProductService,
  getAllProductService,
  updateProductService,
} from "../services/product.service.";
import ProductModalChildren from "../components/ProductModalChildren";

const Product = () => {
  const { homeState, setHomeState, handleShowModal } = useHome();
  const {
    data: productData,
    selectedData,
    columns,
    pending,
    toggleCleared,
    showModal,
    actionLabel,
  } = homeState;

  const fetchData = useCallback(
    async (productName) => {
      setHomeState((prev) => ({ ...prev, pending: true }));
      const productData = await getAllProductService(productName);
      const productColumns = createDataTableColumns(productData, [
        "id",
        "categoryId",
        "stock_id",
      ]);
      setHomeState((prev) => ({
        ...prev,
        columns: productColumns,
        data: productData,
        pending: false,
      }));
    },
    [setHomeState]
  );

  useEffect(() => {
    fetchData();
    setHomeState((prev) => ({ ...prev, refetch: fetchData }));
  }, [fetchData, setHomeState]);

  const [productForm, setProductForm] = useState({
    nama_produk: "",
    kode_produk: "",
    categoryId: "",
    jumlah_barang: 0,
    foto_produk: [],
  });
  const [errors, setErrors] = useState({});

  const handleRowSelected = useCallback(
    (state) =>
      setHomeState((prev) => ({ ...prev, selectedData: state.selectedRows })),
    [setHomeState]
  );

  const handleProductFormChange = (e) => {
    const { name, value } = e.target;
    setProductForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleOnCloseModal = () => {
    handleShowModal(false);
    setProductForm({
      nama_produk: "",
      kode_produk: "",
      categoryId: "",
      jumlah_barang: 0,
      foto_produk: [],
    });
    setErrors({});
  };

  const validateForm = (finalData) => {
    let newErrors = {};

    if (finalData.foto_produk.length < 3) {
      newErrors.foto_produk = "Unggah minimal 3 foto produk";
    }

    Object.keys(finalData).forEach((key) => {
      if (key !== "foto_produk") {
        const fieldError = validateInput(finalData[key], key);
        if (fieldError) {
          newErrors = { ...newErrors, ...fieldError };
        }
      }
    });

    if (finalData.nama_produk.length > 200)
      newErrors.prod_length = "Nama produk maksimal 200 karakter.";
    if (finalData.kode_produk.length > 50)
      newErrors.kode_length = "Kode produk maksimal 50 karakter";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOnSubmitModalForm = async () => {
    const finalData = {
      ...productForm,
      categoryId: Number(productForm.categoryId),
      jumlah_barang: Number(productForm.jumlah_barang),
    };
    if (!validateForm(finalData)) return;

    setErrors(null);

    const newFotoProduk = productForm.foto_produk.join(",");
    finalData.foto_produk = newFotoProduk;
    if (actionLabel === "Perbarui") {
      const { id, stock_id } = selectedData[0];
      await updateProductService(id, finalData, stock_id);
      handleRowSelected({
        selectedRows: [
          { ...finalData, id, foto_produk: productForm.foto_produk, stock_id },
        ],
      });
    } else if (actionLabel === "Tambah") {
      const id = generateNumberIdentifier();
      await addProductService({ ...finalData, id });
    }

    await fetchData();
    handleOnCloseModal();
  };

  const handleSetFormProduct = useCallback(() => {
    setProductForm({
      nama_produk: selectedData[0].nama_produk,
      kode_produk: selectedData[0].kode_produk,
      categoryId: selectedData[0].categoryId,
      jumlah_barang: selectedData[0].jumlah_barang,
      foto_produk: selectedData[0].foto_produk,
    });
  }, [selectedData]);

  const contextActions = useMemo(() => {
    // const handleDelete = async () => {
    //   if (
    //     window.confirm(
    //       `Apakah Anda yakin ingin menghapus ${selectedData.length} produk?`
    //     )
    //   ) {
    //     const { dbIds, categoryIds } = (homeState.selectedData || []).reduce(
    //       (init, selected) => {
    //         init.dbIds.push(selected.id);
    //         init.categoryIds.push(selected.id_kategori);
    //         return init;
    //       },
    //       { dbIds: [], categoryIds: [] }
    //     );
    //     await deleteCategoryService(dbIds, categoryIds);
    //     setHomeState((prev) => ({
    //       ...prev,
    //       toggleCleared: !prev.toggleCleared,
    //     }));
    //   }
    // };

    return (
      <div className='flex items-center justify-center gap-x-2'>
        {selectedData?.length === 1 && (
          <button
            className='w-20 bg-blue-500 text-white rounded-sm text-center cursor-pointer text-sm p-1 hover:opacity-75'
            onClick={() => handleShowModal(true, true, handleSetFormProduct)}
          >
            Perbarui
          </button>
        )}
        {/* <button
          className='w-20 bg-red-500 text-white rounded-sm text-center cursor-pointer text-sm p-1 hover:opacity-75'
          onClick={handleDelete}
        >
          Hapus
        </button> */}
      </div>
    );
  }, [
    selectedData,
    // setHomeState,
    handleShowModal,
    handleSetFormProduct,
  ]);

  return (
    <>
      <DataTable
        title='Product'
        columns={columns}
        data={productData}
        progressPending={pending}
        contextActions={contextActions}
        onSelectedRowsChange={handleRowSelected}
        clearSelectedRows={toggleCleared}
        selectableRows
        pagination
      />

      <Modal
        show={showModal}
        onClose={handleOnCloseModal}
        title={`${productForm.nama_produk ? "Perbarui" : "Tambah"} Produk`}
        size='lg'
        footer={
          <ModalFooter
            action={handleOnSubmitModalForm}
            actionLabel={productForm.nama_produk ? "Perbarui" : "Tambah"}
            onCancel={handleOnCloseModal}
          />
        }
      >
        <ProductModalChildren
          productForm={productForm}
          handleChange={handleProductFormChange}
          errors={errors}
          setErrors={setErrors}
        />
      </Modal>
    </>
  );
};

export default Product;
