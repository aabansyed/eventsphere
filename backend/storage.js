// Uploads MongoDB (GridFS) mein, kyunke Vercel par disk par likh nahi sakte
var { GridFSBucket } = require("mongodb");
var { ConnectToDb } = require("./mongo");
async function bucket() {
  return new GridFSBucket(await ConnectToDb(), { "bucketName": "uploads" });
}
var storage = {
  _handleFile: function (req, file, cb) {
    var name = Date.now() + "-" + require("crypto").randomBytes(8).toString("hex") + "-" + String(file.originalname).replace(/[^A-Za-z0-9._-]/g, "_");
    bucket().then(function (b) {
      var out = b.openUploadStream(name, { "metadata": { "contentType": file.mimetype } });
      file.stream.on("error", cb);
      out.on("error", cb);
      out.on("finish", function () {
        cb(null, { "filename": name, "path": "uploads/" + name, "size": out.length, "gridId": out.id });
      });
      file.stream.pipe(out);
    }).catch(cb);
  },
  _removeFile: function (req, file, cb) {
    bucket().then(function (b) { return b.delete(file.gridId); }).then(function () { cb(null); }, cb);
  }
};
async function serveUpload(req, res, next) {
  try {
    var b = await bucket();
    var found = await b.find({ "filename": req.params.name }).limit(1).toArray();
    if (!found.length) return res.status(404).json({ "message": "File not found" });
    res.set("Content-Type", (found[0].metadata && found[0].metadata.contentType) || "application/octet-stream");
    res.set("X-Content-Type-Options", "nosniff");
    b.openDownloadStream(found[0]._id).on("error", next).pipe(res);
  } catch (err) {
    next(err);
  }
}
module.exports = { storage, serveUpload };
