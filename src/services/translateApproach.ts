export interface ApproachBlockInput {
  key: string;
  text: string;
}

async function requestMyMemory(text: string, targetCode: string): Promise<string | null> {
  const params = new URLSearchParams({
    q: text,
    langpair: `pt-BR|${targetCode}`,
  });
  const response = await fetch(`https://api.mymemory.translated.net/get?${params.toString()}`);
  if (!response.ok) return null;

  const payload = (await response.json()) as {
    responseData?: { translatedText?: string };
  };
  const translated = payload.responseData?.translatedText?.trim();
  if (!translated) return null;

  const upper = translated.toUpperCase();
  if (
    upper.includes('MYMEMORY WARNING') ||
    upper.includes('INVALID LANGUAGE PAIR') ||
    upper.includes('NO QUERY SPECIFIED')
  ) {
    return null;
  }
  return translated;
}

export async function translateApproachBlocks(
  blocks: ApproachBlockInput[],
  targetCode: string,
): Promise<Record<string, string>> {
  if (!targetCode || targetCode === 'pt-BR') {
    return {};
  }

  const shortCode = targetCode.split('-')[0];

  const entries = await Promise.all(
    blocks.map(async (block) => {
      try {
        const primary = await requestMyMemory(block.text, targetCode);
        if (primary) return [block.key, primary] as const;

        if (shortCode && shortCode !== targetCode) {
          const fallback = await requestMyMemory(block.text, shortCode);
          if (fallback) return [block.key, fallback] as const;
        }

        return [block.key, block.text] as const;
      } catch {
        return [block.key, block.text] as const;
      }
    }),
  );

  return Object.fromEntries(entries);
}