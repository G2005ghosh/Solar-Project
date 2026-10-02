export const calculateDesign = (roofArea: number, panelArea: number) => {
  return Math.floor(roofArea / panelArea);
};
