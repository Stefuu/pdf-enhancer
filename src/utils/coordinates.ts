export function pixelToFractional(
  px: number,
  py: number,
  width: number,
  height: number,
) {
  return { x: px / width, y: py / height };
}

export function fractionalToPixel(
  fx: number,
  fy: number,
  width: number,
  height: number,
) {
  return { x: fx * width, y: fy * height };
}
