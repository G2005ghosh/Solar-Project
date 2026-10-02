export const calculateSolarOutput = (panelWatts: number, count: number, sunshineHours: number) => {
  return (panelWatts * count * sunshineHours * 365) / 1000;
};
