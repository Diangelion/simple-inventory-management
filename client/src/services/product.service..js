import {
  post,
  get,
  patch,
  // del
} from "../api/client";
import {
  beautifyProductData,
  generateNumberIdentifier,
} from "../utils/data.processing.utils";
import { getFormattedDate } from "../utils/input.utils";
import { addStockService } from "./stock.service";

export const getAllProductService = async (productName) => {
  try {
    const { data: productData } = await get(
      `products?_expand=category&_embed=stocks&nama_produk_like=${
        productName || ""
      }`,
      {
        requiresAuth: true,
      }
    );
    return await beautifyProductData(productData);
  } catch (error) {
    console.error("getAllProductService | Get product failed:", error);
    return [];
  }
};

export const addProductService = async (data) => {
  try {
    const { jumlah_barang, ...productData } = data;
    const newProductData = { ...productData, tgl_register: getFormattedDate() };
    await post("products", newProductData, { requiresAuth: true });

    const stockData = {
      id: generateNumberIdentifier(),
      productId: productData.id,
      jumlah_barang,
      tgl_update: getFormattedDate(),
    };
    await addStockService(stockData);
  } catch (error) {
    console.error("addProductService | Add product failed: ", error);
  }
};

export const updateProductService = async (id, data, stockId) => {
  try {
    const { jumlah_barang, ...productData } = data;
    await patch(`products/${id}`, productData, { requiresAuth: true });

    const stockData = {
      jumlah_barang,
      tgl_update: getFormattedDate(),
    };
    await patch(`stocks/${stockId}`, stockData, { requiresAuth: true });
  } catch (error) {
    console.error("updateProductService | Update product failed: ", error);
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
