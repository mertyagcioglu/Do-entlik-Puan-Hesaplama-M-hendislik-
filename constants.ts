
import { CategoryType, ScoreRule } from './types';

export const SCORE_RULES: ScoreRule[] = [
  // 1. Uluslararası Makale
  { id: '1a_q1', category: CategoryType.IntlArticle, subCategory: 'a', description: 'SCIE veya SSCI kapsamındaki dergi - Q1', points: 30 },
  { id: '1a_q2', category: CategoryType.IntlArticle, subCategory: 'a', description: 'SCIE veya SSCI kapsamındaki dergi - Q2', points: 20 },
  { id: '1a_q3', category: CategoryType.IntlArticle, subCategory: 'a', description: 'SCIE veya SSCI kapsamındaki dergi - Q3', points: 15 },
  { id: '1a_q4', category: CategoryType.IntlArticle, subCategory: 'a', description: 'SCIE veya SSCI kapsamındaki dergi - Q4', points: 10 },
  { id: '1b', category: CategoryType.IntlArticle, subCategory: 'b', description: 'AHCI kapsamındaki dergi', points: 20 },
  { id: '1c', category: CategoryType.IntlArticle, subCategory: 'c', description: 'ESCI veya Scopus kapsamındaki dergi', points: 10 },
  { id: '1d', category: CategoryType.IntlArticle, subCategory: 'd', description: 'Diğer uluslararası indeksler', points: 5 },
  { id: '1e', category: CategoryType.IntlArticle, subCategory: 'e', description: 'Editöre mektup, özet, kitap kritiği (Intl)', points: 3 },

  // 2. Ulusal Makale
  { id: '2a', category: CategoryType.NationalArticle, subCategory: 'a', description: 'TR Dizin kapsamındaki dergi', points: 10 },
  { id: '2b', category: CategoryType.NationalArticle, subCategory: 'b', description: 'Diğer hakemli dergi', points: 4 },
  { id: '2c', category: CategoryType.NationalArticle, subCategory: 'c', description: 'Editöre mektup, özet, kitap kritiği (Ulusal)', points: 2 },

  // 3. Lisansüstü Tezlerden Üretilmiş
  { id: '3a', category: CategoryType.ThesisDerived, subCategory: 'a', description: 'SCIE, SSCI veya AHCI Makale (Tez)', points: 20 },
  { id: '3b', category: CategoryType.ThesisDerived, subCategory: 'b', description: 'ESCI veya Scopus Makale (Tez)', points: 10 },
  { id: '3c', category: CategoryType.ThesisDerived, subCategory: 'c', description: 'Diğer uluslararası indeks Makale (Tez)', points: 5 },
  { id: '3d', category: CategoryType.ThesisDerived, subCategory: 'd', description: 'TR Dizin Makale (Tez)', points: 8 },
  { id: '3e', category: CategoryType.ThesisDerived, subCategory: 'e', description: 'BKCI Kitap (Tez)', points: 20 },
  { id: '3f', category: CategoryType.ThesisDerived, subCategory: 'f', description: 'BKCI Kitap Bölümü (Tez)', points: 10 },
  { id: '3g', category: CategoryType.ThesisDerived, subCategory: 'g', description: 'Diğer kitap (Tez)', points: 5 },
  { id: '3h', category: CategoryType.ThesisDerived, subCategory: 'h', description: 'Diğer kitap bölümü (Tez)', points: 3 },
  { id: '3i_cpci', category: CategoryType.ThesisDerived, subCategory: 'ı', description: 'CPCI Bildiri (Tez)', points: 5 },
  { id: '3i_other', category: CategoryType.ThesisDerived, subCategory: 'i', description: 'Diğer Bildiri (Tez)', points: 2 },

  // 4. Kitap
  { id: '4a', category: CategoryType.Book, subCategory: 'a', description: 'BKCI Kitap', points: 20 },
  { id: '4b', category: CategoryType.Book, subCategory: 'b', description: 'BKCI Kitap Bölümü', points: 10 },
  { id: '4c', category: CategoryType.Book, subCategory: 'c', description: 'Diğer uluslararası/ulusal kitap', points: 5 },
  { id: '4d', category: CategoryType.Book, subCategory: 'd', description: 'Diğer uluslararası/ulusal kitap bölümü', points: 3 },

  // 5. Atıf
  { id: '5a', category: CategoryType.Citation, subCategory: 'a', description: 'SCIE, SSCI, AHCI, ESCI veya Scopus atıf', points: 3 },
  { id: '5b', category: CategoryType.Citation, subCategory: 'b', description: 'BKCI kitapta atıf', points: 2 },
  { id: '5c', category: CategoryType.Citation, subCategory: 'c', description: 'TR Dizin dergide atıf', points: 2 },
  { id: '5d', category: CategoryType.Citation, subCategory: 'd', description: 'Diğer atıf', points: 1 },

  // 6. Danışmanlık
  { id: '6a', category: CategoryType.Supervision, subCategory: 'a', description: 'Doktora Tezi', points: 5 },
  { id: '6b', category: CategoryType.Supervision, subCategory: 'b', description: 'Yüksek Lisans Tezi', points: 3 },

  // 7. Proje
  { id: '7a_coord', category: CategoryType.Project, subCategory: 'a', description: 'AB / TÜBİTAK Koordinatör', points: 15 },
  { id: '7a_research', category: CategoryType.Project, subCategory: 'a', description: 'AB / TÜBİTAK Araştırmacı', points: 10 },
  { id: '7a_advisor', category: CategoryType.Project, subCategory: 'a', description: 'AB / TÜBİTAK Danışman', points: 5 },
  { id: '7b', category: CategoryType.Project, subCategory: 'b', description: 'Uluslararası Destekli Proje', points: 10 },
  { id: '7c', category: CategoryType.Project, subCategory: 'c', description: 'Üniversite Dışı Kamu/Özel Ar-Ge', points: 5 },
  { id: '7d', category: CategoryType.Project, subCategory: 'd', description: 'BAP Projesi', points: 3 },

  // 8. Toplantı
  { id: '8a', category: CategoryType.Meeting, subCategory: 'a', description: 'Uluslararası CPCI Bildiri', points: 5 },
  { id: '8b', category: CategoryType.Meeting, subCategory: 'b', description: 'Diğer Bildiri', points: 3 },

  // 9. Eğitim
  { id: '9a', category: CategoryType.Teaching, subCategory: 'a', description: 'Dönemlik 4 farklı yarıyıl ders', points: 2 },
  { id: '9b', category: CategoryType.Teaching, subCategory: 'b', description: 'Yıllık 2 farklı yıl ders', points: 2 },

  // 10. Patent
  { id: '10a', category: CategoryType.Patent, subCategory: 'a', description: 'Uluslararası Patent', points: 20 },
  { id: '10b', category: CategoryType.Patent, subCategory: 'b', description: 'Ulusal Patent', points: 10 },
  { id: '10c', category: CategoryType.Patent, subCategory: 'c', description: 'Faydalı Model', points: 5 },
  { id: '10d', category: CategoryType.Patent, subCategory: 'd', description: 'Patent Başvurusu', points: 2 },

  // 11. Ödül
  { id: '11_all', category: CategoryType.Award, description: 'YÖK/TÜBİTAK/TÜBA Ödülleri', points: 25 },

  // 12. Editörlük
  { id: '12a', category: CategoryType.Editorship, subCategory: 'a', description: 'SCIE/SSCI/AHCI/ESCI/Scopus Editörlük', points: 2 },
  { id: '12b', category: CategoryType.Editorship, subCategory: 'b', description: 'BKCI/Scopus Kitap Editörlük', points: 1 },
  { id: '12c', category: CategoryType.Editorship, subCategory: 'c', description: 'TR Dizin Editörlük', points: 1 },

  // 13. Diğer
  { id: '13a', category: CategoryType.Other, subCategory: 'a', description: 'h-indeksi >= 5', points: 5 },
  { id: '13b', category: CategoryType.Other, subCategory: 'b', description: 'Yurt dışı faaliyet (6 ay)', points: 5 },
];
