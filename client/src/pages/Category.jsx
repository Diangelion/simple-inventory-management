import { useEffect, useCallback, useMemo, useState } from "react";
import {
  getAllCategoryService,
  addCategoryService,
  updateCategoryService,
  // deleteCategoryService,
} from "../services/category.service";
import DataTable from "react-data-table-component";
import useHome from "../context/home/useHome";
import {
  createDataTableColumns,
  generateNumberIdentifier,
} from "../utils/data.processing.utils";
import Modal from "../components/Modal";
import CategoryModalChildren from "../components/CategoryModalChildren";
import ModalFooter from "../components/ModalFooter";
import { validateInput } from "../utils/input.utils";

const Category = () => {
  const { homeState, setHomeState, handleShowModal } = useHome();
  const {
    data: categoryData,
    selectedData,
    columns,
    pending,
    toggleCleared,
    showModal,
    actionLabel,
  } = homeState;

  const fetchData = useCallback(
    async (categoryName) => {
      setHomeState((prev) => ({ ...prev, pending: true }));
      const categoryData = await getAllCategoryService(categoryName);
      const categoryColumns = createDataTableColumns(categoryData, ["id"]);
      setHomeState((prev) => ({
        ...prev,
        columns: categoryColumns,
        data: categoryData,
        pending: false,
      }));
    },
    [setHomeState]
  );

  useEffect(() => {
    fetchData();
    setHomeState((prev) => ({ ...prev, refetch: fetchData }));
  }, [fetchData, setHomeState]);

  const [categoryName, setCategoryName] = useState(null);
  const [errors, setErrors] = useState(null);

  const handleRowSelected = useCallback(
    (state) =>
      setHomeState((prev) => ({ ...prev, selectedData: state.selectedRows })),
    [setHomeState]
  );

  const handleOnCloseModal = () => {
    handleShowModal(false);
    setCategoryName(null);
    setErrors(null);
  };

  const handleOnSubmitModalForm = async () => {
    const validationErrors = validateInput(categoryName, "Nama kategori");

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (categoryName.length > 200) {
      setErrors({ string_length: "Nama kategori maksimal 200 karakter" });
      return;
    }

    setErrors(null);
    if (actionLabel === "Perbarui") {
      await updateCategoryService(selectedData[0].id, {
        nama_kategori: categoryName,
      });
      handleRowSelected({
        selectedRows: [{ id: selectedData[0].id, nama_kategori: categoryName }],
      });
    } else if (actionLabel === "Tambah")
      await addCategoryService({
        id: generateNumberIdentifier(),
        nama_kategori: categoryName,
      });

    await fetchData();
    handleOnCloseModal();
  };

  const contextActions = useMemo(() => {
    // const handleDelete = async () => {
    //   if (
    //     window.confirm(
    //       `Apakah Anda yakin ingin menghapus ${selectedData.length} kategori?`
    //     )
    //   ) {
    //     const categoryIds = selectedData?.map((data) => data.id);
    //     await deleteCategoryService(categoryIds);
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
            onClick={() =>
              handleShowModal(true, true, () =>
                setCategoryName(selectedData[0].nama_kategori)
              )
            }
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
  ]);

  return (
    <>
      <DataTable
        title='Kategori'
        columns={columns}
        data={categoryData}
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
        title={`${actionLabel} Kategori`}
        size='md'
        footer={
          <ModalFooter
            action={handleOnSubmitModalForm}
            actionLabel={actionLabel}
            onCancel={handleOnCloseModal}
          />
        }
      >
        <CategoryModalChildren
          name={categoryName}
          handleChange={(e) => setCategoryName(e.target.value)}
          errors={errors}
        />
      </Modal>
    </>
  );
};

export default Category;
