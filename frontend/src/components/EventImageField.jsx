import React, { useState } from "react";
import PropTypes from "prop-types";
import { Box, Button, Typography, CircularProgress } from "@mui/material";
import imageCompression from "browser-image-compression";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB before compression
const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

// Picks an image, compresses it in the browser and hands back a data URL that
// is stored on the event's `image` field.
function EventImageField({ value, onChange, onError }) {
  const [processing, setProcessing] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file
    if (!file) return;

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      onError("Please upload an image file (JPEG, PNG, GIF or WebP)");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      onError("File size should be less than 5MB");
      return;
    }

    setProcessing(true);
    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: 0.4,
        maxWidthOrHeight: 1600,
        useWebWorker: false, // the worker would load its script from a CDN
      });
      onChange(await imageCompression.getDataUrlFromFile(compressed));
      onError(null);
    } catch (err) {
      console.error("Error processing image:", err);
      onError("Couldn't process that image. Please try another file.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Box>
      {value && (
        <Box
          component="img"
          src={value}
          alt="Event image preview"
          sx={{ width: "100%", maxHeight: 260, objectFit: "cover", borderRadius: 1, mb: 1.5 }}
        />
      )}
      <input
        accept={ALLOWED_FILE_TYPES.join(",")}
        style={{ display: "none" }}
        id="event-image-upload"
        type="file"
        onChange={handleFile}
      />
      <Box display="flex" gap={1.5}>
        <label htmlFor="event-image-upload" style={{ flex: 1 }}>
          <Button variant="outlined" component="span" fullWidth disabled={processing}>
            {processing ? (
              <CircularProgress size={20} />
            ) : value ? (
              "Change Event Image"
            ) : (
              "Upload Event Image"
            )}
          </Button>
        </label>
        {value && !processing && (
          <Button variant="text" color="inherit" onClick={() => onChange(null)}>
            Remove
          </Button>
        )}
      </Box>
      <Typography variant="caption" color="text.secondary" display="block" mt={1}>
        JPEG, PNG, GIF or WebP, up to 5MB. Resized automatically.
      </Typography>
    </Box>
  );
}

EventImageField.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  onError: PropTypes.func.isRequired,
};

export default EventImageField;
