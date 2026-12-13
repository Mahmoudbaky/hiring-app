import React from "react";

const FILES = { mark: "logo-mark.png", horizontal: "logo-horizontal.png", stacked: "logo-stacked.png" };
const RATIO = { mark: 553 / 612, horizontal: 2083 / 596, stacked: 1434 / 1315 };

/* `base` is the path to the design system's assets/ folder as seen from the page
   that renders the logo. Defaults to "assets/" (page at the project root). */
export function Logo({ variant = "horizontal", height = 48, base = "assets/", src, style, ...rest }) {
  const v = FILES[variant] ? variant : "horizontal";
  return (
    <img
      src={src || base + FILES[v]}
      alt="مجمع الصاعدي — Al-Saedy Polyclinic"
      style={{ height, width: height * RATIO[v], objectFit: "contain", display: "block", ...style }}
      {...rest}
    />
  );
}
