const LANGUAGE_PAIR_MAP: Record<string, string> = {
  'Português (Brasil)': 'pt-BR',
  'Português (Portugal)': 'pt-PT',
  'Inglês': 'en-US',
  'Espanhol': 'es-ES',
  'Francês': 'fr-FR',
  'Italiano': 'it-IT',
};

export interface ApproachBlockInput {
  key: string;
  text: string;
}

export async function translateApproachBlocks(
  blocks: ApproachBlockInput[],
  targetLanguageLabel: string,
): Promise<Record<string, string>> {
  if (targetLanguageLabel === 'Português (Brasil)') {
    return {};
  }

  const targetCode = LANGUAGE_PAIR_MAP[targetLanguageLabel];
  if (!targetCode) {
    throw new Error('Idioma não suportado.');
  }

  const entries = await Promise.all(
    blocks.map(async (block) => {
      try {
        const params = new URLSearchParams({
          q: block.text,
          langpair: `pt-BR|${targetCode}`,
        });
        const response = await fetch(
          `https://api.mymemory.translated.net/get?${params.toString()}`,
        );
        if (!response.ok) {
          return [block.key, block.text] as const;
        }

        const payload = (await response.json()) as {
          responseData?: { translatedText?: string };
        };
        const translated = payload.responseData?.translatedText?.trim();
        const looksBroken =
          !translated ||
          translated.toUpperCase().includes('MYMEMORY WARNING') ||
          translated.toUpperCase().includes('INVALID LANGUAGE PAIR');

        return [block.key, looksBroken ? block.text : translated] as const;
      } catch {
        return [block.key, block.text] as const;
      }
    }),
  );

  return Object.fromEntries(entries);
}