import { useEffect, useState } from "react";
import ExcelJS from "exceljs";
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import useHome from "../context/home/useHome";
import { getAllProductService } from "../services/product.service.";
import { getBase64ImageExtension } from "../utils/data.processing.utils";
import { indexedDBStorage } from "../services/browser.storage.service";
import { Buffer } from "buffer";
import { getFormattedDate } from "../utils/input.utils";
import useGlobal from "../context/global/useGlobal";

const Report = () => {
  const { globalState } = useGlobal();
  const { homeState, setHomeState } = useHome();
  const { data: reportData } = homeState;

  const [isDownloading, setIsDownloading] = useState({
    excel: false,
    pdf: false,
  });

  useEffect(() => {
    const fetchData = async () => {
      const data = await getAllProductService();
      setHomeState((prev) => ({ ...prev, data }));
    };
    fetchData();
  }, [setHomeState]);

  const downloadExcel = async () => {
    setIsDownloading((prev) => ({ ...prev, excel: true }));

    try {
      const rowHeight = 100;
      const imageColWidth = 20;

      const pixelPerPoint = 96 / 72; // 96dpi
      const pixelPerChar = 7;
      const scaleY = 0.5;

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Laporan Inventory");

      const baseCols = [
        { header: "Nama Produk", key: "nama_produk", width: 20 },
        { header: "Kode Produk", key: "kode_produk", width: 15 },
        { header: "Tgl Register", key: "tgl_register", width: 15 },
        { header: "Jumlah", key: "jumlah_barang", width: 10 },
        { header: "Tgl Update", key: "tanggal_update", width: 15 },
        { header: "Kategori", key: "nama_kategori", width: 15 },
      ];

      const maxImages = Math.max(
        ...reportData.map((item) => item.foto_produk?.length || 0)
      );
      const imageCols = [];
      for (let i = 0; i < maxImages; i++) {
        imageCols.push({
          header: `Foto ${i + 1}`,
          key: `foto_${i + 1}`,
          width: imageColWidth,
        });
      }
      worksheet.columns = [...baseCols, ...imageCols];

      for (let i = 0; i < reportData.length; i++) {
        const item = reportData[i];

        const base64Images = await Promise.all(
          Array.from({ length: maxImages }).map(async (_, idx) => {
            const key = item.foto_produk?.[idx];
            if (key) {
              const file = await indexedDBStorage.get(key);
              return file || import.meta.env.VITE_FALLBACK_IMAGE_BASE64;
            }
            return null;
          })
        );

        const rowData = {
          nama_produk: item.nama_produk,
          kode_produk: item.kode_produk,
          tgl_register: item.tgl_register,
          jumlah_barang: item.jumlah_barang,
          tanggal_update: item.tanggal_update,
          nama_kategori: item.nama_kategori,
        };
        imageCols.forEach((col) => {
          rowData[col.key] = "";
        });
        const excelRow = worksheet.addRow(rowData);
        excelRow.height = rowHeight;

        base64Images.forEach((img, idx) => {
          const imageColIndex = baseCols.length + idx;
          const rowIndex = i + 1;

          if (!img) return;

          const base64Data = img.replace(/^data:image\/[a-z]+;base64,/, "");
          const imageBuffer = Buffer.from(base64Data, "base64");
          const imageExt = getBase64ImageExtension(img);

          const imageId = workbook.addImage({
            buffer: imageBuffer,
            extension: imageExt,
          });

          worksheet.addImage(imageId, {
            tl: { col: imageColIndex, row: rowIndex },
            ext: {
              width: imageColWidth * pixelPerChar,
              height: rowHeight * pixelPerPoint * scaleY,
            },
          });
        });
      }

      worksheet.addRow([]);
      worksheet.addRow([`Diunduh oleh: ${globalState.name}`]);
      worksheet.addRow([`Total produk: ${reportData.length}`]);
      worksheet.addRow([`Tanggal: ${getFormattedDate()}`]);
      worksheet.addRow(["Keterangan: Gambar ditampilkan dalam ukuran kecil"]);

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `inventory-report-${
        new Date().toISOString().split("T")[0]
      }.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("downloadExcel | Error:", error);
      alert("Terjadi kesalahan saat mengunduh Excel dengan gambar.");
    } finally {
      setIsDownloading((prev) => ({ ...prev, excel: false }));
    }
  };

  const downloadPdf = async () => {
    setIsDownloading((prev) => ({ ...prev, pdf: true }));

    try {
      const doc = new jsPDF();
      const pageHeight = doc.internal.pageSize.height;
      const marginTop = 14;
      const marginLeft = 14;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);

      doc.setFontSize(14);
      doc.text(`Diunduh oleh: ${globalState.name}`, 14, 15);
      doc.setFontSize(12);
      doc.text(`Total produk: ${reportData.length}`, 14, 25);
      doc.text(`Tanggal: ${getFormattedDate()}`, 14, 30);
      doc.setFontSize(10);
      doc.text("Keterangan: Gambar ditampilkan dalam ukuran kecil", 14, 35);

      const pdfData = await Promise.all(
        reportData.map(async (item) => {
          const rowData = {
            nama_produk: item.nama_produk,
            kode_produk: item.kode_produk,
            tgl_register: item.tgl_register,
            jumlah_barang: item.jumlah_barang,
            tanggal_update: item.tanggal_update,
            nama_kategori: item.nama_kategori,
          };

          rowData.foto_produk = await Promise.all(
            (item.foto_produk || []).map(async (key) => {
              const file = await indexedDBStorage.get(key);
              return file || import.meta.env.VITE_FALLBACK_IMAGE_BASE64;
            })
          );

          return rowData;
        })
      );

      const textCols = [
        { header: "Name", dataKey: "nama_produk" },
        { header: "Kode", dataKey: "kode_produk" },
        { header: "Tgl Register", dataKey: "tgl_register" },
        { header: "Jumlah", dataKey: "jumlah_barang" },
        { header: "Tgl Update", dataKey: "tanggal_update" },
        { header: "Kategori", dataKey: "nama_kategori" },
      ];
      autoTable(doc, { columns: textCols, body: pdfData, startY: 45 });

      let yPos = doc.lastAutoTable.finalY + 10;
      pdfData.forEach((item, index) => {
        if (yPos + 10 > pageHeight) {
          doc.addPage();
          yPos = marginTop;
        }

        doc.setFontSize(10);
        doc.text(`${index + 1}. ${item.nama_produk}`, 14, yPos);
        yPos += 4;

        let xPos = 14;
        const imgWidth = 25;
        const imgHeight = 25;

        item.foto_produk.forEach((imageBase64) => {
          if (yPos + imgHeight > pageHeight) {
            doc.addPage();
            yPos = marginTop;
            xPos = marginLeft;
          }

          const imgExt = getBase64ImageExtension(imageBase64);
          doc.addImage(imageBase64, imgExt, xPos, yPos, imgWidth, imgHeight);
          xPos += imgWidth + 4;
        });

        yPos += imgHeight + 8;
      });

      doc.save(
        `inventory-report-${new Date().toISOString().split("T")[0]}.pdf`
      );
    } catch (error) {
      console.error("downloadPdf | Error downloading PDF:", error);
      alert("Terjadi kesalahan saat mengunduh berkas PDF.");
    } finally {
      setIsDownloading((prev) => ({ ...prev, pdf: false }));
    }
  };

  return (
    <div className='bg-gradient-to-br from-blue-50 to-indigo-100 py-8'>
      <div className='max-w-6xl mx-auto px-4'>
        <div className='text-center mb-5'>
          <h1 className='text-4xl font-bold text-gray-800 mb-2'>
            Laporan Inventory
          </h1>
          <p className='text-gray-600'>
            Ekspor data Anda menjadi berkas Excel atau PDF.
          </p>
        </div>

        <div className='bg-white rounded-lg shadow-md p-6'>
          <h3 className='text-lg font-semibold text-gray-800 mb-4'>
            Ekspor Data
          </h3>
          <div className='flex flex-col sm:flex-row gap-4'>
            <button
              onClick={downloadExcel}
              disabled={isDownloading.excel}
              className='flex items-center justify-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-green-400 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105'
            >
              {isDownloading.excel ? (
                <div className='animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2'></div>
              ) : (
                <img
                  width='25'
                  height='25'
                  src='https://img.icons8.com/ios-filled/25/FFFFFF/google-sheets.png'
                  className='mr-2'
                  alt='google-sheets'
                />
              )}
              {isDownloading.excel ? "Downloading..." : "Download Excel"}
            </button>

            <button
              onClick={downloadPdf}
              disabled={isDownloading.pdf}
              className='flex items-center justify-center px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-red-400 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105'
            >
              {isDownloading.pdf ? (
                <div className='animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2'></div>
              ) : (
                <img
                  width='25'
                  height='25'
                  src='https://img.icons8.com/material-sharp/25/FFFFFF/download.png'
                  className='mr-2'
                  alt='download'
                />
              )}
              {isDownloading.pdf ? "Downloading..." : "Download PDF"}
            </button>
          </div>

          <div className='mt-4 p-4 bg-blue-50 rounded-lg'>
            <p className='text-sm text-blue-800'>
              <strong>Tips:</strong> File akan didownload dengan nama yang
              menyertakan tanggal hari ini. Excel file cocok untuk data editing,
              sedangkan PDF cocok untuk reporting dan sharing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Report;
