// utils/monthConverter.ts
export const monthNameToNumber = (monthName: string, year: string = '2023'): string => {
  const months: Record<string, string> = {
    'January': '01',
    'February': '02',
    'March': '03',
    'April': '04',
    'May': '05',
    'June': '06',
    'July': '07',
    'August': '08',
    'September': '09',
    'October': '10',
    'November': '11',
    'December': '12'
  };
  
  return `${year}-${months[monthName]}`;
};

export const monthNumberToName = (monthNumber: string): string => {
  const [year, month] = monthNumber.split('-');
  const monthNames = [
    'January', 'February', 'March', 'April',
    'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December'
  ];
  
  return monthNames[parseInt(month) - 1];
};