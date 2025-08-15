import {
  post,
  get,
  patch,
  // del
} from "../api/client";

export const getAllCategoryService = async (categoryName) => {
  try {
    const { data } = await get(
      `categories?nama_kategori_like=${categoryName || ""}`,
      {
        requiresAuth: true,
      }
    );
    return data;
  } catch (error) {
    console.error("getAllCategoryService | Get category failed:", error);
    return [];
  }
};

export const addCategoryService = async (data) => {
  try {
    await post("categories", data, { requiresAuth: true });
  } catch (error) {
    console.error("addCategoryService | Add category failed: ", error);
  }
};

export const updateCategoryService = async (categoryId, data) => {
  try {
    await patch(`categories/${categoryId}`, data, {
      requiresAuth: true,
    });
  } catch (error) {
    console.error("updateCategoryService | Update category failed: ", error);
  }
};

// export const deleteCategoryService = async (categoryIds) => {
//   try {
//     const productPromise = [];
//     const stockPromise = [];
//     const categoryPromise = [];

//     for (const categoryId of categoryIds) {
//       categoryPromise.push(del(`categories/${categoryId}`));

//       const { data: productData } = await get(
//         `products?tbl=${categoryId}`
//       );

//       if (productData?.length > 0) {
//         for (const product of productData) {
//           productPromise.push(del(`products/${product.id}`));

//           const { data: stockData } = await get(
//             `stocks?id_produk=${product.id_produk}`
//           );

//           if (stockData?.length > 0) {
//             for (const stock of stockData) {
//               stockPromise.push(del(`stocks/${stock.id}`));
//             }
//           }
//         }
//       }
//     }

//     await Promise.all([...categoryPromise, ...productPromise, ...stockPromise]);
//   } catch (error) {
//     console.error("deleteCategoryService | Delete category failed: ", error);
//     throw error;
//   }
// };

// export const deleteCategoryService = async (categoryIds) => {
//   try {
//     const stringIds = categoryIds.join("&id=");
//     const { data: categoryData } = await get(
//       `categories?id=${stringIds}&_embed=products`,
//       {
//         requiresAuth: true,
//       }
//     );
//   } catch (error) {
//     console.error("deleteCategoryService | Delete category failed: ", error);
//     throw error;
//   }
// };
