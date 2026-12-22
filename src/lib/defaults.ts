// المحتوى الأصلي للصفحة الرئيسية، يُستخدم في زر «استعادة الأصل»
import type { Section } from "./types";
export const HOME_SECTIONS: Section[] = [
  {
    "id": "h1",
    "type": "hero",
    "on": true,
    "title": "قوة تبدأ من اختيارك",
    "text": "اكتشف عالم LINEGYMIQ، حيث تجتمع الجودة والابتكار لتمنحك تجربة رياضية بمستوى احترافي.",
    "image": "/img/hero.jpg",
    "b1": "تسوق الآن",
    "l1": "/products",
    "b2": "اكتشف منتجاتنا",
    "l2": "/categories"
  },
  {
    "id": "h2",
    "type": "categories",
    "on": true,
    "tone": "white",
    "title": "اختر ساحة تمرينك",
    "text": "",
    "limit": 9
  },
  {
    "id": "h3",
    "type": "products",
    "on": true,
    "tone": "white",
    "title": "منتجات مميزة",
    "text": "",
    "mode": "featured",
    "limit": 8
  },
  {
    "id": "h4",
    "type": "banners",
    "on": true,
    "tone": "white"
  },
  {
    "id": "h5",
    "type": "products",
    "on": true,
    "tone": "mist",
    "title": "وصل حديثاً",
    "text": "",
    "mode": "latest",
    "limit": 8
  },
  {
    "id": "h6",
    "type": "offers",
    "on": true,
    "tone": "orange",
    "title": "عروض خاصة"
  },
  {
    "id": "h7",
    "type": "features",
    "on": true,
    "tone": "dark",
    "title": "لماذا LINEGYMIQ؟",
    "image": "/img/body.jpg",
    "items": [
      {
        "title": "تجهيزات رياضية متنوعة",
        "text": "من السير الكهربائي إلى قفص القوة، كل ما تحتاجه في مكان واحد."
      },
      {
        "title": "جودة واحترافية",
        "text": "أجهزة نختارها بعناية لتتحمل التمرين اليومي."
      },
      {
        "title": "خيارات متعددة",
        "text": "للمنزل وللصالة التجارية، ولكل مستوى تدريب."
      },
      {
        "title": "خدمة عملاء",
        "text": "نساعدك في اختيار الجهاز المناسب لمساحتك وهدفك."
      },
      {
        "title": "سهولة الطلب",
        "text": "اطلب من الموقع أو عبر واتساب بخطوات قليلة."
      },
      {
        "title": "توفير مستلزمات التدريب",
        "text": "إكسسوارات وأدوات تُكمل جهازك وتمرينك."
      }
    ]
  },
  {
    "id": "h8",
    "type": "cta",
    "on": true,
    "tone": "white",
    "title": "محتار أي جهاز يناسبك؟",
    "text": "أخبرنا بهدفك ومساحة المكان، ونساعدك في الاختيار.",
    "image": "/img/home.jpg",
    "b1": "تواصل معنا",
    "l1": "/contact"
  }
];
