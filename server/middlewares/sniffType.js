const fs = require('fs');
const FileType = require('file-type');
const path = require('path');

module.exports = async function sniffType(req, res, next) {
  if (!req.file) return next();

  const ext = path.extname(req.file.originalname).toLowerCase();

  if (ext === '.pdf' || ext === '.doc' || ext === '.docx') {
    return next();
  }

  try {
    const buffer = fs.readFileSync(req.file.path);
    const type = await FileType.fromBuffer(buffer);

    if (!type || !['image/png', 'image/jpeg'].includes(type.mime)) {
      return res.status(415).json({
        title: 'Unsupported Media Type',
        detail: 'Only PDF, JPG, PNG, DOC, DOCX allowed'
      });
    }

    next();
  } catch (err) {
    next(err);
  }
};
