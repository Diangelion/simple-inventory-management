// const jsonServer = require("json-server");
// const router = jsonServer.router("db.json");

// const primaryKeyMap = {
//   tbl_user: "id_user",
//   tbl_produk: "id_produk",
//   tbl_kategori: "id_kategori",
//   tbl_stok: "id_stok",
// };

// module.exports = (req, res, next) => {
//   const allowedMethods = ["DELETE", "PATCH", "PUT"];
//   if (!allowedMethods.includes(req.method)) {
//     return next();
//   }

//   const [table, id] = req.path.split("/").slice(-2);
//   const primaryKey = primaryKeyMap[table];

//   if (!primaryKey) {
//     return res.status(500).json({ error: "Internal server error." });
//   }

//   const db = router.db.get(table);
//   const target = db.find({ [primaryKey]: parseInt(id) }).value();

//   if (!target) {
//     return res.status(404).json({ error: "Data not found" });
//   }

//   req.url = `/${table}/${target.id}`;

//   next();
// };
