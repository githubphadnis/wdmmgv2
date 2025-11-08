// packages/0_api-gateway/src/middleware/fileUpload.js
import multer from 'multer';

// Use memoryStorage to handle the file as a buffer
const storage = multer.memoryStorage();

// Filter to accept only images
const fileFilter = (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
        return cb(new Error('Only image files are allowed!'), false);
    }
    cb(null, true);
};

export const uploadSingleImage = (fieldName) => multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: fileFilter
}).single(fieldName); 
