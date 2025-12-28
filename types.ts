
export enum CategoryType {
  IntlArticle = "1. Uluslararası Makale",
  NationalArticle = "2. Ulusal Makale",
  ThesisDerived = "3. Lisansüstü Tezlerden Üretilmiş Yayın",
  Book = "4. Kitap",
  Citation = "5. Atıf",
  Supervision = "6. Lisansüstü Tez Danışmanlığı",
  Project = "7. Bilimsel Araştırma Projesi",
  Meeting = "8. Bilimsel Toplantı",
  Teaching = "9. Eğitim-Öğretim",
  Patent = "10. Patent/Faydalı Model",
  Award = "11. Ödül",
  Editorship = "12. Editörlük",
  Other = "13. Diğer"
}

export interface ScoreRule {
  id: string;
  category: CategoryType;
  description: string;
  points: number;
  subCategory?: string;
}

export interface WorkEntry {
  id: string;
  ruleId: string;
  title: string;
  authorCount: number;
  hasMainAuthor: boolean; // Yayında bir "başlıca yazar" tanımı/belirlenmesi var mı?
  isMainAuthor: boolean;  // Kullanıcı o "başlıca yazar" mı?
  isPostPhD: boolean;
  isThesisDerived: boolean;
  year?: number;
  calculatedPoints: number;
}

export interface SummaryResult {
  totalPoints: number;
  postPhDPoints: number;
  isMin100Met: boolean;
  isMin90PostPhDMet: boolean;
  isMin40IntlMet: boolean;
}
