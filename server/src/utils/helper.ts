export function normalizedText(text: string) {
    const newTxt = text.trim().toLowerCase().replaceAll(" ", "");
    if (newTxt) {
      return newTxt;
    }
    return null;
}

export function generateSlug(text: string) {
  if (!text) return '';
  
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')  
    .replace(/[\s_-]+/g, '-')      
    .replace(/^-+|-+$/g, '');      
}
