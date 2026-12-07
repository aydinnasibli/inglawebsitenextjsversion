const BACK_VOWELS = new Set(['a', 'ı', 'o', 'u'])
const FRONT_VOWELS = new Set(['e', 'ə', 'i', 'ö', 'ü'])

/**
 * Locative case ("in X") with vowel harmony: the suffix follows the word's last
 * vowel, -da after a, ı, o, u and -də after e, ə, i, ö, ü.
 * Almaniya → Almaniyada, Türkiyə → Türkiyədə, İsveç → İsveçdə.
 */
export function locative(word: string): string {
    const letters = word.trim().toLocaleLowerCase('az')
    for (let i = letters.length - 1; i >= 0; i--) {
        if (BACK_VOWELS.has(letters[i])) return `${word.trim()}da`
        if (FRONT_VOWELS.has(letters[i])) return `${word.trim()}də`
    }
    return `${word.trim()}də`
}
