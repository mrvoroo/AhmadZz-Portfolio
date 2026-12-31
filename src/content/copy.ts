import type { Lang, LinkType, Status } from '@/lib/types';

export interface Option { text: string; verdict: string; gain: string; cost: string; ask: string }
export type Step =
  | { kind: 'about'; title: string; features: string[] }
  | { kind: 'text'; title: string; text: string }
  | { kind: 'quiz'; title: string; skill: string; question: string; options: Option[]; mine: number; did: string }
  | { kind: 'sim'; title: string }
  | { kind: 'lens'; title: string; views: { name: string; text: string }[] };
export interface Case { id: string; hook: string; steps: Step[] }

const o = (text: string, verdict: string, gain: string, cost: string, ask: string): Option => ({ text, verdict, gain, cost, ask });

const ar = {
  dir: 'rtl' as const,
  title: 'أحمد أشرف، من المشكلة للمنتج',
  description: 'بورتفوليو أحمد أشرف من الرياض: دراسات حالة بقرارات حقيقية، ومنتجات شغالة، من المشكلة لحد القياس.',
  other: { label: 'English', href: '/en/', lang: 'en' as Lang },
  skip: 'روح للمحتوى',
  nav: { cases: 'شغلي', about: 'عني', contact: 'كلمني' },
  h1: ['المشكلة تدخل.', 'المنتج يطلع.'],
  intro: 'أنا أحمد أشرف، من الرياض. بفهم الشغل من جوه، وبقرر إيه يتبني، وببنيه.',
  see: 'شوف شغلي',
  stageLabel: 'خط إنتاج ثلاثي الأبعاد: مكعبات مبعثرة بتتحول لمنتج، وبعدين لأرقام',
  stages: [
    ['اكتشاف', 'بسمع الناس وبدرس السوق. كل حاجة لسه مبعثرة.'],
    ['قرار', 'نص الأفكار بيقع هنا، وده مقصود.'],
    ['بناء', 'اللي فضل بيتركّب، وبيتكتب كود، وبيتختبر.'],
    ['إطلاق', 'المنتج في إيد الناس.'],
    ['قياس', 'الأرقام هي اللي بتقرر اللي بعده.'],
  ],
  count: (n: number): string => (n > 2 && n < 11 ? 'منتجات طورتها وشغالة فعليًا على النت' : 'منتج طورته وشغال فعليًا على النت'),
  casesTitle: 'أربع مشاكل، وأربع قرارات',
  casesSub: 'افتح اللي يهمك. كل قصة خطوات قصيرة.',
  open: 'افتح',
  labTitle: 'لما الـ 3D يبقى ليه لازمة',
  visit: 'افتح الموقع',
  aboutTitle: 'عني باختصار',
  liveTitle: (n: number) => `طورت ${n} ${n > 2 && n < 11 ? 'منتجات فعلية وشغالة' : 'منتج فعلي وشغال'} دلوقتي:`,
  contactTitle: 'عندك مشكلة تستاهل منتج؟',
  contactSub: 'اكتبلي هنا، أو كلمني على الواتساب من الزر العائم.',
  copy: 'انسخ الإيميل', copied: 'اتنسخ',
  whatsapp: 'كلمني على الواتساب',
  form: {
    name: 'الاسم', email: 'الإيميل', reason: 'سبب التواصل', message: 'الرسالة', send: 'ابعت الرسالة', sending: 'بتتبعت…',
    reasons: { job: 'فرصة وظيفية', project: 'مشروع أو منتج جديد', consult: 'استشارة', other: 'سبب تاني' },
    done: 'رسالتك وصلت. هيوصلك إيميل تأكيد، وهرد عليك في أقرب وقت.',
    fail: 'الرسالة ما اتبعتتش. كلامك لسه مكتوب، جرّب تاني أو ابعته على الإيميل.',
    limit: 'وصلني منك كذا رسالة ورا بعض. جرّب كمان ساعة، أو كلمني على الواتساب.',
    byMail: 'ابعت من الإيميل',
  },
  dialog: { close: 'قفل', prev: 'السابق', next: 'التالي', end: 'خلصت', step: (a: number, b: number) => `خطوة ${a} من ${b}` },
  features: 'أقوى المميزات',
  quiz: { gain: 'هتكسب', cost: 'هتدفع', ask: 'السؤال اللي يغيّر رأيك', settled: 'اللي حسم القرار', did: 'أنا عملت إيه', same: 'نفس قراري.' },
  sim: { intro: 'اقطع النت وسجّل طلب، وبعدين رجّعه.', cashier: 'الكاشير', kitchen: 'المطبخ', items: ['كرك', 'شاي'], order: 'طلب', waiting: 'مستني', empty: 'مفيش طلبات', cut: 'اقطع النت', back: 'رجّع النت' },
  footer: 'م. أحمد أشرف، الرياض',
  status: { live: 'شغال دلوقتي', trial: 'في مرحلة التجربة', delivered: 'اتسلم للعملاء', stopped: 'متوقف' } as Record<Status, string>,
  types: { social: 'سوشيال', cv: 'سيرة ذاتية', work: 'منصة شغل', code: 'كود', site: 'موقع', article: 'مقال', other: 'رابط' } as Record<LinkType, string>,
  cases: [
    { id: 'truck', hook: 'لما الفلوس تغيّر التصميم كله', steps: [
      { kind: 'about', title: 'المشروع إيه؟', features: ['بيكمل شغل حتى لو النت قطع', 'الطلب بيوصل المطبخ في لحظتها', 'كل عربة ليها رابطها وبياناتها لوحدها', 'كل حركة فلوس متسجلة ومبتتمسحش'] },
      { kind: 'text', title: 'المشكلة', text: 'عربة المشروبات محتاجة كاشير بسيط يشتغل حتى لو النت قطع، وصاحبها محتاج يثق في الحساب آخر اليوم.' },
      { kind: 'quiz', title: 'انت تقرر إيه؟', skill: 'إدارة المخاطر', question: 'الموظف يقدر يغيّر طريقة دفع طلب مدفوع من غير أثر، ومعاها 12 ثغرة تلاعب.', mine: 2, did: 'كل حركة فلوس بقت سطر مبيتمسحش، والتعديل بقى حركة جديدة باسم صاحبها. التمن كان مرحلة كاملة قبل الإطلاق.', options: [
        o('أقفل كل ثغرة لوحدها', 'حل سريع للعَرَض، والسبب لسه موجود.', 'تطلق في ميعادك، وكل إصلاح صغير وواضح.', 'الـ 12 ثغرة ليهم أصل واحد: الطلب المدفوع بيتعدّل. هتقفل دول، والتلاتاشر هتظهر عند العميل.', 'لو 12 مشكلة ليهم نفس السبب، دي 12 مهمة ولا مهمة واحدة؟'),
        o('أأجلها لبعد الإطلاق', 'ينفع مع ميزة ناقصة، مش مع فلوس الناس.', 'تعرف أسرع إذا كان السوق عايز المنتج.', 'أول عجز في الدرج هيخلي صاحب العربة يشك في النظام كله، والثقة في الفلوس صعب ترجع.', 'القرار ده ينفع أرجع فيه بعد ما العميل يخسر فلوس؟'),
        o('أغيّر التصميم من الأساس', 'أغلى دلوقتي، وأرخص على المدى الطويل.', 'نوع المشكلة كله يختفي، وكل عملية ليها أثر تقدر تراجعه.', 'مرحلة شغل كاملة قبل الإطلاق، ومميزات تانية بتستنى.', 'الفلوس هي قلب المنتج. لو العميل ماوثقش فيها، باقي المميزات ملهاش لازمة.')] },
      { kind: 'sim', title: 'جرّبه بنفسك' },
      { kind: 'lens', title: 'نفس المنتج، تلات عيون', views: [
        { name: 'المستخدم', text: 'المندوب بياخد الطلب برقم اللوحة، والمطبخ بيشوفه في لحظتها.' },
        { name: 'المنتج', text: 'الهدف: العربة تسجل وتبدأ تبيع في 5 دقايق. الباقة الأساسية 99 ريال.' },
        { name: 'الكود', text: 'بيانات كل عربة مفصولة جوه قاعدة البيانات نفسها، والسعر بييجي من السيرفر دايمًا.' }] },
      { kind: 'text', title: 'دلوقتي', text: 'النسخة الأولى خلصت برمجتها قبل ميعادها. لسه مفيش عميل بيدفع، والتجربة الحقيقية هي اللي جاية.' }] },
    { id: 'muntaha', hook: 'منتج للأطفال بيتحسن من كلام مستخدمينه', steps: [
      { kind: 'about', title: 'المشروع إيه؟', features: ['رحلة الأنبياء بالـ 3D، وقرآن وأذكار وصلاة', 'محاضرات مباشرة بتتسجل على سيرفر خاص', 'ألعاب واختبارات وشهادات', 'متابعة لولي الأمر، ولوحة للمعلمة'] },
      { kind: 'text', title: 'المشكلة', text: 'محاضرات الأطفال محتاجة مكان واحد للطفل والمعلمة وولي الأمر.' },
      { kind: 'quiz', title: 'انت تقرر إيه؟', skill: 'الوصول للسبب الأصلي', question: 'كل الإشعارات فجأة بقت بتظهر بنفس الجملة.', mine: 2, did: 'لقيت مفتاح بيتمسح مع تسجيل الخروج. صلحته، وخليت أي شاشة تصلّح الجهاز لوحدها من غير ما الأهل يعملوا حاجة.', options: [
        o('أغيّر نص الجملة', 'الشكل اتصلح، والعطل لسه شغال.', 'تحديث في دقايق، والشكوى تهدى يوم.', 'الإشعار لسه مش عارف هو بيقول إيه. هتستبدل جملة عامة بجملة عامة تانية.', 'المستخدم مضايق من الجملة، ولا من إن الإشعار مش بيفيده؟'),
        o('أطلب من الأهل يسجلوا تاني', 'رميت المشكلة على المستخدم.', 'ممكن يشتغل فورًا عند اللي هينفذ.', 'جزء من الأهالي مش هيعمل كده، والعطل هيرجع مع أول تسجيل خروج.', 'كام خطوة بطلبها من الناس عشان أداري غلطة عندي؟'),
        o('أدور على السبب الأصلي', 'أبطأ في الأول، وبيقفل الموضوع.', 'تصلّح العطل مرة واحدة لكل الأجهزة.', 'وقت تحقيق من غير نتيجة ظاهرة، ولازم تطمّن الناس لحد ما تخلص.', 'العطل ظهر عند الكل مرة واحدة، فالسبب عندنا مش عندهم.')] },
      { kind: 'text', title: 'النتيجة', text: '10 أطفال بيستخدموا المنصة بانتظام من 15 مسجلين فعلًا، ومعاهم 4 معلمات.' }] },
    { id: 'crm', hook: 'الميزة اللي خلصت، وقفلتها', steps: [
      { kind: 'about', title: 'المشروع إيه؟', features: ['كل العملاء المحتملين في مكان واحد', 'تذكير بالمتابعة في ميعادها', 'رسايل وردود جاهزة لكل مرحلة', 'صفحة حجز، والعميل يختار ميعاده'] },
      { kind: 'text', title: 'المشكلة', text: 'متابعة العملاء المحتملين كانت محتاجة نظام واحد، من غير ما نزعجهم.' },
      { kind: 'quiz', title: 'انت تقرر إيه؟', skill: 'قول لا في الوقت الصح', question: 'نظام الإرسال الآلي جاهز، وعليه أكتر من 140 اختبار. بس رسايله كتير ومزعجة.', mine: 2, did: 'قفلته. الإرسال بقى يدوي، والنظام بيفكّر بالمتابعة بس. ونقلت الأفكار المفيدة منه لنظام العملاء.', options: [
        o('أشغّله، تعبنا فيه', 'ده فخ التكلفة اللي اتدفعت خلاص.', 'رسايل أكتر من غير مجهود، وشغل الفريق يبان.', 'كل رسالة مزعجة بتقلل فرصة الرد على اللي بعدها، وممكن تخسر الرقم نفسه.', 'لو الميزة دي لسه ماتبنتش، كنت هبنيها النهارده؟'),
        o('أقلل عدد الرسايل', 'حل وسط معقول، لو عندك طريقة تقيسه.', 'تحافظ على الشغل، وتقلل الإزعاج.', 'هتفضل تضبط أرقام من غير ما تعرف الحد اللي بيضايق، والرسالة لسه آلية.', 'إيه الرقم اللي لو وصلتله هقول إنها نجحت، وإيه اللي هيخليني أقفلها؟'),
        o('أقفله', 'صعب على اللي بنى، ومريح للي بيستقبل.', 'علاقة أنضف مع العميل، ونظام أبسط تصونه.', 'شغل خلص ومش هيتستخدم، ومجهود يدوي أكتر كل يوم.', 'نجاح النظام يتقاس بالمحادثات المفيدة، مش بعدد الرسايل.')] },
      { kind: 'text', title: 'النتيجة', text: 'نظام عملاء ومبيعات وصفحة حجز، من غير إزعاج.' }] },
    { id: 'odoo', hook: 'من فهم المحل لتدريب الناس', steps: [
      { kind: 'about', title: 'المشروع إيه؟', features: ['مخزون وتحويلات بين الفروع', 'دورة مشتريات ومبيعات كاملة', 'تدريب المستخدمين بفيديوهات', 'دعم بعد التشغيل'] },
      { kind: 'text', title: 'المشكلة', text: 'محلات أزياء وتجزئة، المخزون والتحويلات بينها مش واضحين.' },
      { kind: 'quiz', title: 'انت تقرر إيه؟', skill: 'تبني المستخدمين', question: 'النظام اشتغل، بس نفس الأسئلة بتيجي للدعم كل يوم.', mine: 1, did: 'سجلت فيديوهات تدريب للأسئلة المتكررة، فقلّت.', options: [
        o('أرد على كل سؤال', 'خدمة ممتازة، ومش بتكبر.', 'العميل مبسوط، وبتفهم مشاكله من قريب.', 'وقتك بيروح في نفس الإجابة، وكل عميل جديد بيزود الحمل.', 'لو العملاء بقوا الضعف، هرد إزاي؟'),
        o('أعمل فيديوهات تدريب', 'إجابة واحدة بتخدم كل اللي بعدها.', 'المستخدم يلاقي الحل وقت ما يحتاجه، والدعم يفضى للمشاكل الصعبة.', 'وقت تحضير، وتحديث كل ما النظام يتغير.', 'السؤال المتكرر معلومة ناقصة، مش مستخدم ضعيف.'),
        o('أطلب تعديل النظام', 'ممكن يكون صح، بس مش أول خطوة.', 'لو الشاشة هي السبب، المشكلة تختفي من أصلها.', 'تخصيص أكتر يعني تكلفة وتحديثات أصعب، قبل ما تتأكد إن الشاشة هي السبب.', 'الناس مش فاهمة الخطوة، ولا الخطوة نفسها غلط؟')] },
      { kind: 'text', title: 'النتيجة', text: '5 أنظمة اتسلمت كاملة، وفيديوهات تدريب قللت أسئلة الدعم المتكررة.' }] },
  ] as Case[],
};

export type Copy = Omit<typeof ar, 'dir'> & { dir: 'rtl' | 'ltr' };

const en: Copy = {
  dir: 'ltr',
  title: 'Ahmad Ashraf, from problem to product',
  description: 'Portfolio of Ahmad Ashraf in Riyadh: case studies with real decisions and working products, from problem to measurement.',
  other: { label: 'العربية', href: '/', lang: 'ar' },
  skip: 'Skip to content',
  nav: { cases: 'Work', about: 'About', contact: 'Contact' },
  h1: ['Problem goes in.', 'Product comes out.'],
  intro: 'I’m Ahmad Ashraf, based in Riyadh. I learn how the work really runs, decide what to build, and build it.',
  see: 'See my work',
  stageLabel: 'A 3D production line: scattered cubes become a product, then numbers',
  stages: [
    ['Discover', 'I listen to people and study the market. Everything is still scattered.'],
    ['Decide', 'Half the ideas drop here, on purpose.'],
    ['Build', 'What’s left gets assembled, coded and tested.'],
    ['Launch', 'The product is in people’s hands.'],
    ['Measure', 'The numbers decide what comes next.'],
  ],
  count: (n) => (n === 1 ? 'product I built, live and working' : 'products I built, live and working'),
  casesTitle: 'Four problems, four decisions',
  casesSub: 'Open the one you care about. Each story is a few short steps.',
  open: 'Open',
  labTitle: 'When 3D earns its place',
  visit: 'Open the site',
  aboutTitle: 'About me, briefly',
  liveTitle: (n) => `I’ve built ${n} real ${n === 1 ? 'product that is' : 'products that are'} live today:`,
  contactTitle: 'Got a problem worth a product?',
  contactSub: 'Write to me here, or use the floating WhatsApp button.',
  copy: 'Copy email', copied: 'Copied',
  whatsapp: 'Message me on WhatsApp',
  form: {
    name: 'Name', email: 'Email', reason: 'Reason', message: 'Message', send: 'Send message', sending: 'Sending…',
    reasons: { job: 'Job opportunity', project: 'New project or product', consult: 'Consultation', other: 'Something else' },
    done: 'Your message arrived. A confirmation email is on its way, and I’ll reply soon.',
    fail: 'The message wasn’t sent. Your text is still here, so try again or send it by email.',
    limit: 'I’ve had several messages from you in a row. Try again in an hour, or use WhatsApp.',
    byMail: 'Send by email',
  },
  dialog: { close: 'Close', prev: 'Back', next: 'Next', end: 'Done', step: (a, b) => `Step ${a} of ${b}` },
  features: 'Strongest features',
  quiz: { gain: 'You gain', cost: 'You pay', ask: 'The question that could change your mind', settled: 'What settled it', did: 'What I did', same: 'Same call as mine.' },
  sim: { intro: 'Cut the connection, take an order, then bring it back.', cashier: 'Cashier', kitchen: 'Kitchen', items: ['Karak', 'Tea'], order: 'Order', waiting: 'waiting', empty: 'No orders', cut: 'Cut the internet', back: 'Restore the internet' },
  footer: 'Eng. Ahmad Ashraf, Riyadh',
  status: { live: 'Live now', trial: 'In trial', delivered: 'Delivered to clients', stopped: 'Stopped' },
  types: { social: 'Social', cv: 'CV', work: 'Work platform', code: 'Code', site: 'Website', article: 'Article', other: 'Link' },
  cases: [
    { id: 'truck', hook: 'When money changes the whole design', steps: [
      { kind: 'about', title: 'What is it?', features: ['Keeps working when the internet drops', 'Orders reach the kitchen instantly', 'Every truck has its own link and its own data', 'Every money movement is recorded and never erased'] },
      { kind: 'text', title: 'The problem', text: 'A drinks truck needs a simple cashier that works even offline, and its owner needs to trust the total at the end of the day.' },
      { kind: 'quiz', title: 'What would you decide?', skill: 'Risk management', question: 'Staff can change the payment method of a paid order without a trace, along with 12 other ways to cheat.', mine: 2, did: 'Every money movement became a line that can’t be erased, and an edit became a new entry under its author’s name. It cost a full phase before launch.', options: [
        o('Patch each gap on its own', 'A quick fix for the symptom. The cause is still there.', 'You launch on time, and each fix is small and clear.', 'All 12 gaps share one root: a paid order can be edited. Close these, and the thirteenth shows up at the client’s.', 'If 12 problems share one cause, is that 12 tasks or one?'),
        o('Leave it until after launch', 'Fine for a missing feature, not for people’s money.', 'You learn sooner whether the market wants this.', 'The first shortfall in the drawer makes the owner doubt the whole system, and trust in money is hard to win back.', 'Can I undo this decision after a client loses money?'),
        o('Change the design itself', 'More expensive now, cheaper over time.', 'The whole class of problem disappears, and every action leaves a trail.', 'A full phase of work before launch, while other features wait.', 'Money is the heart of this product. If owners don’t trust it, no other feature matters.')] },
      { kind: 'sim', title: 'Try it yourself' },
      { kind: 'lens', title: 'One product, three views', views: [
        { name: 'User', text: 'Staff take the order by plate number, and the kitchen sees it right away.' },
        { name: 'Product', text: 'The goal: a truck signs up and starts selling in 5 minutes. The basic plan is 99 SAR.' },
        { name: 'Code', text: 'Each truck’s data is separated inside the database itself, and prices always come from the server.' }] },
      { kind: 'text', title: 'Now', text: 'The first version was coded ahead of schedule. There are no paying customers yet, and the real test comes next.' }] },
    { id: 'muntaha', hook: 'A children’s product shaped by its users', steps: [
      { kind: 'about', title: 'What is it?', features: ['A 3D journey of the prophets, plus Quran, daily remembrance and prayer', 'Live classes, recorded on a private server', 'Games, quizzes and certificates', 'Progress for parents and a dashboard for teachers'] },
      { kind: 'text', title: 'The problem', text: 'Children’s classes needed one place for the child, the teacher and the parent.' },
      { kind: 'quiz', title: 'What would you decide?', skill: 'Root cause analysis', question: 'Suddenly every notification shows the same sentence.', mine: 2, did: 'I found a key that was erased at sign-out. I fixed it, and made every screen repair the device by itself, with nothing for parents to do.', options: [
        o('Reword the sentence', 'It looks fixed, and the fault is still running.', 'An update in minutes, and a quiet day.', 'The notification still doesn’t know what to say. You swap one generic line for another.', 'Are users annoyed by the wording, or by notifications that don’t help them?'),
        o('Ask parents to sign in again', 'You handed the problem to the user.', 'It may work right away for those who do it.', 'Some parents won’t, and the fault returns at the next sign-out.', 'How many steps am I asking of people to cover my own mistake?'),
        o('Look for the root cause', 'Slower at first, and it closes the matter.', 'You fix it once, for every device.', 'Investigation time with nothing to show, while you keep people reassured.', 'It hit everyone at once, so the cause was on our side, not theirs.')] },
      { kind: 'text', title: 'The result', text: '10 of the 15 registered children use it regularly, with 4 teachers.' }] },
    { id: 'crm', hook: 'The feature I finished, then switched off', steps: [
      { kind: 'about', title: 'What is it?', features: ['Every lead in one place', 'Follow-up reminders at the right time', 'Ready messages and replies for each stage', 'A booking page where clients pick their time'] },
      { kind: 'text', title: 'The problem', text: 'Following up with leads needed one system, without bothering them.' },
      { kind: 'quiz', title: 'What would you decide?', skill: 'Saying no at the right time', question: 'The automatic sender is ready, with over 140 tests. But it sends too many messages, and they annoy people.', mine: 2, did: 'I switched it off. Sending is manual, and the system only reminds. I moved its useful ideas into the CRM.', options: [
        o('Turn it on, we worked hard on it', 'That’s the sunk cost trap.', 'More messages with no effort, and the team’s work gets seen.', 'Every annoying message lowers the odds of a reply to the next one, and could cost you the number itself.', 'If this feature didn’t exist yet, would I build it today?'),
        o('Send fewer messages', 'A fair middle ground, if you can measure it.', 'You keep the work and reduce the annoyance.', 'You keep tuning without knowing where annoyance starts, and the message is still automatic.', 'Which number would tell me it worked, and which would make me stop it?'),
        o('Switch it off', 'Hard on the builder, kind to the receiver.', 'A cleaner relationship with clients, and a simpler system to maintain.', 'Finished work goes unused, with more manual effort each day.', 'Success is measured in useful conversations, not messages sent.')] },
      { kind: 'text', title: 'The result', text: 'A CRM, a sales centre and a booking page, without the noise.' }] },
    { id: 'odoo', hook: 'From understanding the store to training its people', steps: [
      { kind: 'about', title: 'What is it?', features: ['Inventory and transfers between branches', 'Full purchasing and sales cycle', 'User training on video', 'Support after go-live'] },
      { kind: 'text', title: 'The problem', text: 'Fashion and retail stores where stock and transfers weren’t clear.' },
      { kind: 'quiz', title: 'What would you decide?', skill: 'User adoption', question: 'The system is live, but support gets the same questions every day.', mine: 1, did: 'I recorded training videos for the repeated questions, and those questions dropped.', options: [
        o('Answer every question', 'Great service that doesn’t scale.', 'Clients are happy, and you see their problems up close.', 'Your time goes to the same answer, and every new client adds load.', 'If clients doubled, how would I keep up?'),
        o('Make training videos', 'One answer that serves everyone after.', 'Users find the fix when they need it, and support is free for the hard problems.', 'Time to prepare, and updates whenever the system changes.', 'A repeated question is missing information, not a weak user.'),
        o('Ask for a system change', 'It may be right, but not first.', 'If the screen is the cause, the problem disappears at its source.', 'More customisation means cost and harder upgrades, before you know the screen is to blame.', 'Do people not understand the step, or is the step itself wrong?')] },
      { kind: 'text', title: 'The result', text: '5 systems delivered end to end, and training videos that cut repeated support questions.' }] },
  ],
};

export const copy: Record<Lang, Copy> = { ar, en };
