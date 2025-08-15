import {
  post,
  // get,
  patch,
  // del
} from "../api/client";

// export const getAllProductService = async (productName) => {
//   try {
//     const { data: productData } = await get(
//       `products?_expand=category&_embed=stocks&nama_produk_like=${
//         productName || ""
//       }`,
//       {
//         requiresAuth: true,
//       }
//     );
//     return await beautifyProductData(productData);
//   } catch (error) {
//     console.error("getAllProductService | Get product failed:", error);
//   }
// };

export const addStockService = async (data) => {
  try {
    await post("stocks", data, { requiresAuth: true });
  } catch (error) {
    console.error("addStockService | Add stocks failed: ", error);
  }
};

export const updateStockService = async (id, data) => {
  try {
    await patch(`stocks/${id}`, data, { requiresAuth: true });
  } catch (error) {
    console.error("updateStockService | Update stocks failed: ", error);
  }
};

// export const deleteCategoryService = async (dbIds, categoryIds) => {
//   try {
//     const productPromise = [];
//     const stockPromise = [];
//     const categoryPromise = [];

//     for (let i = 0; i < categoryIds.length; i++) {
//       const dbId = dbIds[i];
//       const categoryId = categoryIds[i];

//       categoryPromise.push(del(`categories/${dbId}`));

//       const { data: productData } = await get(
//         `categories?id_kategori=${categoryId}`
//       );

//       if (productData?.length > 0) {
//         for (const product of productData) {
//           productPromise.push(del(`categories/${product.id}`));

//           const { data: stockData } = await get(
//             `tbl_stok?id_produk=${product.id_produk}`
//           );

//           if (stockData?.length > 0) {
//             for (const stock of stockData) {
//               stockPromise.push(del(`tbl_stok/${stock.id}`));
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
