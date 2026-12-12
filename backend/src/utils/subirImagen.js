import cloudinary from "../config/cloudinary.js";

export const subirImagenACloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: "laBrasaRestaurante" }, (err, res) =>
        err ? reject(err) : resolve(res)
      )
      .end(buffer);
  });
