import ProductImageCell from "../components/ProductImageCell";

export const capitalize = (str) =>
  str
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");

export const createDataTableColumns = (data, exception = []) => {
  if (!data || data?.length === 0) return data;

  const sample = data[0];
  return Object.keys(sample).reduce((init, curr) => {
    if (!exception.includes(curr)) {
      const name = capitalize(curr.replace(/_/g, " "));
      const newObj = { name, selector: (row) => row[curr] };

      if (curr === "foto_produk") {
        newObj["cell"] = (row) => <ProductImageCell row={row} curr={curr} />;
        newObj["ignoreRowClick"] = true;
        newObj["width"] = "300px";
      }

      init.push(newObj);
    }
    return init;
  }, []);
};

export const beautifyProductData = (data) => {
  if (!data || data?.length === 0) return data;

  return data.map(({ stocks, category, foto_produk, ...rest }) => {
    const stock_id = stocks[0].id;
    const jumlah_barang = stocks[0].jumlah_barang;
    const tanggal_update = stocks[0].tgl_update;
    const nama_kategori = category.nama_kategori;
    return {
      ...rest,
      foto_produk: foto_produk.split(","),
      jumlah_barang,
      tanggal_update,
      nama_kategori,
      stock_id,
    };
  });
};

export const generateNumberIdentifier = (maxLength = 11) => {
  if (maxLength < 1) throw new Error("Minimum length is 1");

  const timestamp = Date.now().toString();

  if (maxLength > 13) return parseInt(timestamp.padStart(maxLength, "0"), 10);
  return parseInt(timestamp.slice(-maxLength), 10);
};

export const generateShortIdentifier = () => {
  return Date.now().toString(36);
};

export const getBase64ImageExtension = (base64Image) => {
  const extensions = {
    jpeg: "data:image/jpeg",
    jpg: "data:image/jpg",
    png: "data:image/png",
    webp: "data:image/webp",
    svg: ["data:image/svg", "data:image/svg+xml"],
    gif: "data:image/gif",
  };

  const found = Object.entries(extensions).find(([, data]) => {
    if (Array.isArray(data)) {
      return data.some((prefix) => base64Image.includes(prefix));
    }
    return base64Image.includes(data);
  });

  return found?.[0] || "png";
};
