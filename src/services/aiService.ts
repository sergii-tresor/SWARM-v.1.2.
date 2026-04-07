export const generateKeywords = async (themeTitle: string, languages: string[] = ['ru', 'ua']): Promise<{ keywords: { ru: string[], ua: string[] }, minusWords: string[] }> => {
  try {
    const response = await fetch('/api/settings/generate-keys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ theme: themeTitle, languages }),
    });
    
    if (!response.ok) throw new Error('Failed to generate keywords');
    
    const { data } = await response.json();
    return data;
  } catch (error) {
    console.error('Error generating keywords:', error);
    // Fallback if API fails
    return {
      keywords: {
        ru: [`ищу ${themeTitle}`, `нужен ${themeTitle}`, `заказать ${themeTitle}`],
        ua: [`шукаю ${themeTitle}`, `потрібен ${themeTitle}`, `замовити ${themeTitle}`]
      },
      minusWords: ['обучение', 'курсы', 'бесплатно']
    };
  }
};
