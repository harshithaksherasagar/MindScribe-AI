import natural from "natural";

export function summarizeText(text, maxSentences = 4) {
  if (!text) return "";

  const tokenizer = new natural.SentenceTokenizer();
  const sentences = tokenizer.tokenize(text);

  // If text is already short
  if (sentences.length <= maxSentences) {
    return sentences.join(" ");
  }

  // Pick first important sentences
  return sentences.slice(0, maxSentences).join(" ");
}
