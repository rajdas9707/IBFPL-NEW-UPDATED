export const dateToIst = (date) => {
  if (!date) return "N/A";

  const utcDate = new Date(date);
  if (isNaN(utcDate.getTime())) return "Invalid Date";

  // Convert to IST
  const istString = utcDate.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
  });

  return istString;
};
