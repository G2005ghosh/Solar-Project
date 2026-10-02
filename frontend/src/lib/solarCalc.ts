export const calculateSolarOutput = (panelWatts, count, sunshineHours) => {
  return (panelWatts * count * sunshineHours * 365) / 1000;
};
