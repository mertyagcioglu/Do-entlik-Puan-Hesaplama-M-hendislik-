
import { WorkEntry, ScoreRule, CategoryType } from './types';

/**
 * ÜAK Mühendislik Temel Alanı Puan Dağılım Kuralları:
 * - Makaleler:
 *   - Tek yazarlı: Tam puan.
 *   - Çok yazarlı (Başlıca yazar BELİRLENMİŞ ise):
 *     - Başlıca yazar:
 *       - 2 yazarlı: 0.8
 *       - 3 ve daha fazla yazarlı: 0.5
 *     - Diğer yazarlar:
 *       - 2 yazarlı: 0.5
 *       - 3 ve daha fazla yazarlı: 0.5 / (Yazar Sayısı - 1)
 *   - Çok yazarlı (Başlıca yazar BELİRLENMEMİŞ ise):
 *     - Tüm yazarlar için: Puan / Yazar Sayısı (Eşit bölünür)
 * - Diğer yayınlar (Bildiri, Kitap): Eşit bölünür.
 */
export const calculatePointsForWork = (entry: { 
  rule: ScoreRule, 
  authorCount: number, 
  hasMainAuthor: boolean, 
  isMainAuthor: boolean 
}): number => {
  const { rule, authorCount, hasMainAuthor, isMainAuthor } = entry;
  const basePoints = rule.points;

  // 1 yazar varsa her zaman tam puan
  if (authorCount <= 1) return basePoints;

  const isArticle = rule.category === CategoryType.IntlArticle || 
                    rule.category === CategoryType.NationalArticle || 
                    (rule.category === CategoryType.ThesisDerived && rule.description.toLowerCase().includes('makale'));

  if (isArticle) {
    // Başlıca yazar tanımı yoksa puan eşit bölünür
    if (!hasMainAuthor) {
      return basePoints / authorCount;
    }

    // Başlıca yazar tanımı VAR ise
    if (authorCount === 2) {
      if (isMainAuthor) return basePoints * 0.8;
      return basePoints * 0.5;
    }
    
    // 3 ve daha fazla yazar
    if (isMainAuthor) return basePoints * 0.5;
    return (basePoints * 0.5) / (authorCount - 1);
  }

  // Diğer kategoriler (Bildiri, Kitap, Patent vb.) - Genelde eşit bölünür
  if (rule.category === CategoryType.Meeting || rule.category === CategoryType.Book || rule.category === CategoryType.Patent) {
    return basePoints / authorCount;
  }

  // Atıf, Danışmanlık vb. şahsi faaliyetler genelde tam puan kabul edilir
  return basePoints;
};
