import React, { useState } from "react";
import PropTypes from "prop-types";

// Event photo with a typographic poster fallback, used when an event has no
// image or its URL fails to load (e.g. a removed remote photo).
function EventImage({ event, className = "", titleClassName = "text-3xl" }) {
  const [failed, setFailed] = useState(false);
  const src = typeof event?.image === "string" && event.image ? event.image : null;

  if (src && !failed) {
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        onError={() => setFailed(true)}
        className={`object-cover ${className}`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`flex flex-col justify-between gap-3 bg-surface-2 p-5 text-fg ${className}`}
    >
      <span className="font-mono text-xs tracking-[0.12em] text-accent-text">
        {(event?.category || "Event").toUpperCase()}
      </span>
      <span className={`font-display uppercase leading-[0.95] line-clamp-3 ${titleClassName}`}>
        {event?.title}
      </span>
    </div>
  );
}

EventImage.propTypes = {
  event: PropTypes.shape({
    image: PropTypes.string,
    title: PropTypes.string,
    category: PropTypes.string,
  }),
  className: PropTypes.string,
  titleClassName: PropTypes.string,
};

export default EventImage;
