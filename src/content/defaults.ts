import type { Content } from '@/lib/types';

/** Shown until the control panel saves its first version, and whenever the sheet cannot be reached. */
export const defaults: Content = {
  email: 'ahmad.a.asalia@gmail.com',
  whatsapp: '966590873178',
  photo: '',
  links: [
    { type: 'social', name_ar: 'لينكد إن', name_en: 'LinkedIn', url: 'https://linkedin.com/in/ahmxash', show: true },
    { type: 'code', name_ar: 'جيت هب', name_en: 'GitHub', url: 'https://github.com/mrvoroo', show: true },
    { type: 'cv', name_ar: 'السيرة الذاتية', name_en: 'CV', url: '', show: false },
  ],
  projects: [
    { id: 'muntaha', name_ar: 'منصة المنتهى', name_en: 'Muntaha', brief_ar: 'منصة تعليمية للأطفال: قصص الأنبياء، والقرآن، والصلاة، ومحاضرات مع المعلمات.', brief_en: 'A learning platform for children: stories of the prophets, Quran, prayer, and classes with teachers.', url: 'https://imuntaha.com', status: 'live', kind: 'normal', img: '', show: true },
    { id: 'truck', name_ar: 'كاشير الفود ترك', name_en: 'Food truck cashier', brief_ar: 'منصة كاشير وطلبات لعربات الأكل والمشروبات. المندوب ياخد الطلب من العربية، والمطبخ يشوفه في لحظتها.', brief_en: 'A cashier and ordering platform for food and drink trucks. Staff take the order at the car, and the kitchen sees it instantly.', url: '', status: 'trial', kind: 'normal', img: '', show: true },
    { id: 'crm', name_ar: 'نظام ماجمافاي', name_en: 'Magmafy CRM', brief_ar: 'نظام عملاء ومبيعات لوكالة تسويق: من أول ما العميل يظهر لحد ما يحجز مكالمة.', brief_en: 'A customer and sales system for a marketing agency, from the first lead to the booked call.', url: 'https://magmafyogp.com', status: 'live', kind: 'normal', img: '', show: true },
    { id: 'sales', name_ar: 'مركز مبيعات ماجمافاي', name_en: 'Magmafy sales centre', brief_ar: 'تطبيق موبايل لمتابعة العملاء كل يوم.', brief_en: 'A mobile app for daily lead follow-up.', url: '', status: 'live', kind: 'normal', img: '', show: true },
    { id: 'book', name_ar: 'صفحة حجز المكالمات', name_en: 'Call booking page', brief_ar: 'العميل يختار ميعاده بنفسه.', brief_en: 'Clients pick their own time.', url: 'https://book.magmafyogp.com', status: 'live', kind: 'normal', img: '', show: true },
    { id: 'site', name_ar: 'موقع ماجمافاي', name_en: 'Magmafy website', brief_ar: 'موقع الوكالة بالعربي والإنجليزي.', brief_en: 'The agency site in Arabic and English.', url: 'https://magmafyogp.com', status: 'live', kind: 'normal', img: '', show: true },
    { id: 'jobs', name_ar: 'فورم التوظيف', name_en: 'Hiring form', brief_ar: 'صفحة وظيفة وفورم تقديم.', brief_en: 'A job page with an application form.', url: 'https://careers.magmafyogp.com', status: 'live', kind: 'normal', img: '', show: true },
    { id: 'appl', name_ar: 'لوحة المتقدمين', name_en: 'Applicants dashboard', brief_ar: 'فرز المتقدمين وتقييمهم.', brief_en: 'Sorting and scoring applicants.', url: '', status: 'live', kind: 'normal', img: '', show: true },
    { id: 'office', name_ar: 'مخطط المكتب', name_en: 'Office planner', brief_ar: 'رتّب يوم الافتتاح قبل ما تحرك كرسي. النظام بيفحص الممرات والزحمة.', brief_en: 'Arrange opening day before moving a chair. It checks walkways and crowding.', url: 'https://mrvoroo.github.io/OpenHouse-Model/', status: 'live', kind: '3d', img: '/office.jpg', show: true },
    { id: 'malaysia', name_ar: 'قصة الدراسة في ماليزيا', name_en: 'Study in Malaysia story', brief_ar: 'نقط مضيئة بتحكي رحلة الطالب، وآخرها طلب استشارة.', brief_en: 'Points of light tell the student’s journey, ending in a consultation request.', url: 'https://mrvoroo.github.io/Pioneer/', status: 'live', kind: '3d', img: '/malaysia.jpg', show: true },
    { id: 'odoo', name_ar: 'تطبيق أودو', name_en: 'Odoo rollouts', brief_ar: 'تطبيق نظام أودو لمحلات أزياء وتجزئة: مخزون ومشتريات ومبيعات، من جمع المتطلبات لحد تدريب الناس.', brief_en: 'Odoo for fashion and retail stores: inventory, purchasing and sales, from requirements to user training.', url: '', status: 'delivered', kind: 'normal', img: '', show: true },
  ],
  facts: [
    { value: '5', text_ar: 'أنظمة أودو اتسلمت كاملة', text_en: 'Odoo systems delivered end to end', show: true },
    { value: '14', text_ar: 'حساب عميل اتدرب معايا تقريبًا', text_en: 'client accounts trained, roughly', show: true },
    { value: '10', text_ar: 'أطفال بيستخدموا منصة المنتهى بانتظام، من 15 مسجلين فعلًا', text_en: 'children use Muntaha regularly, out of 15 registered', show: true },
  ],
  about: [
    { title_ar: 'الخبرة', title_en: 'Experience', text_ar: 'استشاري أنظمة موارد في أديفكس، شريك أودو الرسمي: 11 شهر.\nتدريب أوراكل لسلاسل الإمداد: مشتريات، ومخزون، وتكاليف، وطلبات.\nمتدرب تقنية معلومات في شركة الجيل.', text_en: 'ERP functional consultant at Adevx, an official Odoo partner: 11 months.\nOracle Fusion supply chain training: procurement, inventory, costing and orders.\nIT co-op trainee at AlJeel Company.', show: true },
    { title_ar: 'التعليم', title_en: 'Education', text_ar: 'بكالوريوس نظم معلومات، جامعة الملك سعود، 2024. المعدل 4.1 من 5.', text_en: 'BSc in Information Systems, King Saud University, 2024. GPA 4.1 out of 5.', show: true },
    { title_ar: 'طريقة شغلي', title_en: 'How I work', text_ar: 'أشوف الناس بتشتغل إزاي قبل ما أسأل عن المميزات.\nأكتب التمن جنب كل قرار.\nأقفل الميزة اللي بتضايق المستخدم، حتى لو خلصت.', text_en: 'I watch how people work before I ask about features.\nI write the cost next to every decision.\nI switch off a feature that annoys users, even a finished one.', show: true },
    { title_ar: 'الموقع ده نفسه منتج', title_en: 'This site is a product too', text_ar: 'هدفه: تعرف أنا بفكر إزاي في دقيقة.\nحدوده: الكلام يظهر الأول، والـ 3D يتحمل بعده.\nالإصدار الأول: 4 دراسات حالة، بالعربي والإنجليزي.', text_en: 'Goal: show you how I think in one minute.\nLimit: words load first, and the 3D follows.\nFirst release: 4 case studies, in Arabic and English.', show: true },
  ],
};
