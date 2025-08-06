export function getRandomHexColor() {
  // Generate a random number between 0 and 16777215 (0xFFFFFF in decimal)
  const randomColor = Math.floor(Math.random() * 16777216);

  // Convert to hexadecimal and pad with zeros if necessary
  return '#' + randomColor.toString(16).padStart(6, '0');
}
