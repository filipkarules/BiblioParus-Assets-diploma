import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

export type Lang = "en" | "ru";

interface I18nContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    return (localStorage.getItem("bp_lang") as Lang) ?? "ru";
  });

  function setLang(l: Lang) {
    localStorage.setItem("bp_lang", l);
    setLangState(l);
  }

  function t(key: string): string {
    const dict = lang === "ru" ? ru : en;
    return (dict as Record<string, string>)[key] ?? key;
  }

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}

const en: Record<string, string> = {
  // Nav
  "nav.library": "Library",
  "nav.subjects": "Subjects",
  "nav.dashboard": "Dashboard",
  "nav.bookmarks": "Bookmarks",
  "nav.admin": "Admin",
  "nav.signIn": "Sign In",
  "nav.signUp": "Sign Up",
  "nav.profile": "Profile",
  "nav.settings": "Settings",
  "nav.logout": "Log out",

  // Footer
  "footer.tagline": "A digital sea library.",

  // Landing
  "landing.badge": "Navigate your academic journey",
  "landing.hero.title1": "Your Digital",
  "landing.hero.title2": "Sea Library",
  "landing.hero.subtitle": "Drop anchor at BiblioParus, where university students and professors share, discuss, and discover the best exam preparation materials. Chart your course to academic success.",
  "landing.cta.start": "Start Your Journey",
  "landing.cta.explore": "Explore Materials",
  "landing.stats.materials": "Materials",
  "landing.stats.users": "Active Users",
  "landing.stats.subjects": "Subjects",
  "landing.stats.rating": "Avg. Rating",
  "landing.trending.title": "Trending Charts",
  "landing.trending.viewAll": "View all",
  "landing.recent.title": "Freshly Docked",
  "landing.recent.viewAll": "View all",
  "landing.recent.by": "By",
  "landing.recent.noDesc": "No description provided.",
  "landing.chart.title": "Navigating by Subject",
  "landing.chart.subtitle": "Discover where our knowledge waters run deepest.",

  // Login
  "login.welcome": "Welcome back",
  "login.subtitle": "Enter your credentials to access your sea library",
  "login.email": "Email Address",
  "login.password": "Password",
  "login.forgot": "Forgot password?",
  "login.submit": "Set Sail",
  "login.noAccount": "Don't have an account?",
  "login.join": "Join the crew",
  "login.error": "Invalid credentials. Please check your email and password.",
  "login.hero.title": "Navigate through oceans of knowledge.",
  "login.hero.subtitle": "BiblioParus equips you with the best charts and instruments for your academic journey. Connect with peers, share insights, and conquer your exams.",
  "login.hero.materials": "Materials",
  "login.hero.universities": "Universities",

  // Register
  "register.title": "Create Account",
  "register.subtitle": "Join BiblioParus and start exploring",
  "register.role.label": "I am a...",
  "register.role.student": "Student",
  "register.role.teacher": "Teacher",
  "register.name": "Full Name",
  "register.email": "Email Address",
  "register.password": "Password",
  "register.university": "University",
  "register.submit": "Join Crew",
  "register.hasAccount": "Already have an account?",
  "register.signIn": "Sign in",
  "register.hero.title": "Start charting your course today.",
  "register.hero.subtitle": "Create an account to save materials, track your progress, and contribute to the largest digital sea library for academics.",
  "register.hero.feature1.title": "Unlimited Access",
  "register.hero.feature1.desc": "Browse thousands of verified exam materials.",
  "register.hero.feature2.title": "Expert Knowledge",
  "register.hero.feature2.desc": "Learn directly from professors and top students.",
  "register.success": "Welcome aboard!",
  "register.success.desc": "Your account has been created successfully.",
  "register.error": "Failed to create account. Please try again.",

  // Dashboard
  "dashboard.welcome": "Welcome aboard,",
  "dashboard.subtitle": "Here's your personal academic navigation center.",
  "dashboard.newMaterial": "New Material",
  "dashboard.stats.yourMaterials": "Your Materials",
  "dashboard.stats.saved": "Saved Items",
  "dashboard.stats.platform": "Platform Materials",
  "dashboard.recent.title": "Recent Platform Uploads",
  "dashboard.recent.viewAll": "View all",
  "dashboard.recent.empty": "No recent materials found.",
  "dashboard.bookmarks.title": "Your Bookmarks",
  "dashboard.bookmarks.viewAll": "View all",
  "dashboard.bookmarks.empty": "No bookmarks yet.",

  // Library (Materials)
  "library.title": "Library",
  "library.subtitle": "questions across all subjects — find, study, and discuss",
  "library.search": "Search questions...",
  "library.filter.allSubjects": "All Subjects",
  "library.filter.allLevels": "All Levels",
  "library.filter.easy": "Easy",
  "library.filter.medium": "Medium",
  "library.filter.hard": "Hard",
  "library.sort.newest": "Newest",
  "library.sort.popular": "Most Viewed",
  "library.sort.rating": "Top Rated",
  "library.col.question": "Question",
  "library.col.subject": "Subject",
  "library.col.difficulty": "Difficulty",
  "library.empty.title": "No questions found",
  "library.empty.subtitle": "Try adjusting your filters",
  "library.pagination.showing": "Showing",
  "library.pagination.of": "of",
  "library.pagination.prev": "Previous",
  "library.pagination.next": "Next",
  "library.difficulty.easy": "Easy",
  "library.difficulty.medium": "Medium",
  "library.difficulty.hard": "Hard",

  // Material Detail
  "detail.backToLibrary": "Library",
  "detail.views": "views",
  "detail.bookmark": "Bookmark",
  "detail.rate": "Rate this question:",
  "detail.rateSuccess": "star",
  "detail.rateSuccess.plural": "stars",
  "detail.discussion": "Discussion",
  "detail.discussion.comment": "comment",
  "detail.discussion.comments": "comments",
  "detail.signIn": "Sign in",
  "detail.signInPrompt": "to join the discussion.",
  "detail.commentPlaceholder": "Share your thoughts, ask a question, or add an explanation...",
  "detail.postComment": "Post Comment",
  "detail.reply": "Reply",
  "detail.replyPlaceholder": "Write a reply...",
  "detail.cancel": "Cancel",
  "detail.noComments": "No comments yet. Be the first to start the discussion!",
  "detail.notFound": "Question not found.",
  "detail.backLink": "Back to Library",
  "detail.noContent": "No content available.",
  "detail.ratedWith": "Rated",

  // Subjects
  "subjects.title": "Subjects",
  "subjects.subtitle": "Navigate the sea of knowledge —",
  "subjects.subjectsSuffix": "subjects available",
  "subjects.search": "Search subjects...",
  "subjects.empty.title": "No subjects found",
  "subjects.empty.subtitle": "Try a different search term",
  "subjects.question": "question",
  "subjects.questions": "questions",
  "subjects.browse": "Browse",

  // Common
  "common.teacher": "Teacher",
  "common.student": "Student",
  "common.new": "New",
};

const ru: Record<string, string> = {
  // Nav
  "nav.library": "Библиотека",
  "nav.subjects": "Предметы",
  "nav.dashboard": "Кабинет",
  "nav.bookmarks": "Закладки",
  "nav.admin": "Админ",
  "nav.signIn": "Войти",
  "nav.signUp": "Регистрация",
  "nav.profile": "Профиль",
  "nav.settings": "Настройки",
  "nav.logout": "Выйти",

  // Footer
  "footer.tagline": "Цифровая морская библиотека.",

  // Landing
  "landing.badge": "Навигация в мире знаний",
  "landing.hero.title1": "Ваша Цифровая",
  "landing.hero.title2": "Морская Библиотека",
  "landing.hero.subtitle": "Бросьте якорь в БиблиоПарус — здесь студенты и преподаватели делятся, обсуждают и находят лучшие материалы для подготовки к экзаменам. Прокладывайте курс к академическому успеху.",
  "landing.cta.start": "Начать путь",
  "landing.cta.explore": "Просмотр материалов",
  "landing.stats.materials": "Материалов",
  "landing.stats.users": "Активных пользователей",
  "landing.stats.subjects": "Предметов",
  "landing.stats.rating": "Средний рейтинг",
  "landing.trending.title": "В тренде",
  "landing.trending.viewAll": "Все",
  "landing.recent.title": "Новые поступления",
  "landing.recent.viewAll": "Все",
  "landing.recent.by": "Автор:",
  "landing.recent.noDesc": "Описание отсутствует.",
  "landing.chart.title": "Навигация по предметам",
  "landing.chart.subtitle": "Узнайте, где наши знания наиболее глубоки.",

  // Login
  "login.welcome": "С возвращением",
  "login.subtitle": "Введите данные для доступа к библиотеке",
  "login.email": "Электронная почта",
  "login.password": "Пароль",
  "login.forgot": "Забыли пароль?",
  "login.submit": "Войти",
  "login.noAccount": "Нет аккаунта?",
  "login.join": "Зарегистрироваться",
  "login.error": "Неверные данные. Проверьте почту и пароль.",
  "login.hero.title": "Плыви сквозь океаны знаний.",
  "login.hero.subtitle": "БиблиоПарус снабжает вас лучшими инструментами для учёбы. Общайтесь, делитесь знаниями, побеждайте на экзаменах.",
  "login.hero.materials": "Материалов",
  "login.hero.universities": "Университетов",

  // Register
  "register.title": "Создать аккаунт",
  "register.subtitle": "Присоединяйтесь к БиблиоПарус",
  "register.role.label": "Я являюсь...",
  "register.role.student": "Студентом",
  "register.role.teacher": "Преподавателем",
  "register.name": "Полное имя",
  "register.email": "Электронная почта",
  "register.password": "Пароль",
  "register.university": "Университет",
  "register.submit": "Зарегистрироваться",
  "register.hasAccount": "Уже есть аккаунт?",
  "register.signIn": "Войти",
  "register.hero.title": "Начните прокладывать курс сегодня.",
  "register.hero.subtitle": "Создайте аккаунт, чтобы сохранять материалы, отслеживать прогресс и участвовать в крупнейшей цифровой библиотеке.",
  "register.hero.feature1.title": "Безлимитный доступ",
  "register.hero.feature1.desc": "Тысячи проверенных материалов к экзаменам.",
  "register.hero.feature2.title": "Экспертные знания",
  "register.hero.feature2.desc": "Учитесь у преподавателей и лучших студентов.",
  "register.success": "Добро пожаловать на борт!",
  "register.success.desc": "Ваш аккаунт успешно создан.",
  "register.error": "Не удалось создать аккаунт. Попробуйте ещё раз.",

  // Dashboard
  "dashboard.welcome": "Добро пожаловать,",
  "dashboard.subtitle": "Ваш личный академический навигационный центр.",
  "dashboard.newMaterial": "Новый материал",
  "dashboard.stats.yourMaterials": "Ваши материалы",
  "dashboard.stats.saved": "Сохранено",
  "dashboard.stats.platform": "Материалов на платформе",
  "dashboard.recent.title": "Последние загрузки",
  "dashboard.recent.viewAll": "Все",
  "dashboard.recent.empty": "Материалы не найдены.",
  "dashboard.bookmarks.title": "Ваши закладки",
  "dashboard.bookmarks.viewAll": "Все",
  "dashboard.bookmarks.empty": "Закладок пока нет.",

  // Library (Materials)
  "library.title": "Библиотека",
  "library.subtitle": "вопросов по всем предметам — ищи, изучай, обсуждай",
  "library.search": "Поиск вопросов...",
  "library.filter.allSubjects": "Все предметы",
  "library.filter.allLevels": "Все уровни",
  "library.filter.easy": "Лёгкий",
  "library.filter.medium": "Средний",
  "library.filter.hard": "Сложный",
  "library.sort.newest": "Новые",
  "library.sort.popular": "Популярные",
  "library.sort.rating": "По рейтингу",
  "library.col.question": "Вопрос",
  "library.col.subject": "Предмет",
  "library.col.difficulty": "Сложность",
  "library.empty.title": "Вопросы не найдены",
  "library.empty.subtitle": "Попробуйте изменить фильтры",
  "library.pagination.showing": "Показано",
  "library.pagination.of": "из",
  "library.pagination.prev": "Назад",
  "library.pagination.next": "Вперёд",
  "library.difficulty.easy": "Лёгкий",
  "library.difficulty.medium": "Средний",
  "library.difficulty.hard": "Сложный",

  // Material Detail
  "detail.backToLibrary": "Библиотека",
  "detail.views": "просмотров",
  "detail.bookmark": "Закладка",
  "detail.rate": "Оцените вопрос:",
  "detail.rateSuccess": "звезда",
  "detail.rateSuccess.plural": "звёзд",
  "detail.discussion": "Обсуждение",
  "detail.discussion.comment": "комментарий",
  "detail.discussion.comments": "комментариев",
  "detail.signIn": "Войдите",
  "detail.signInPrompt": "чтобы участвовать в обсуждении.",
  "detail.commentPlaceholder": "Поделитесь мыслями, задайте вопрос или добавьте объяснение...",
  "detail.postComment": "Отправить",
  "detail.reply": "Ответить",
  "detail.replyPlaceholder": "Написать ответ...",
  "detail.cancel": "Отмена",
  "detail.noComments": "Пока нет комментариев. Начните обсуждение первым!",
  "detail.notFound": "Вопрос не найден.",
  "detail.backLink": "Вернуться в библиотеку",
  "detail.noContent": "Содержимое отсутствует.",
  "detail.ratedWith": "Оценено:",

  // Subjects
  "subjects.title": "Предметы",
  "subjects.subtitle": "Навигация в море знаний —",
  "subjects.subjectsSuffix": "доступных предметов",
  "subjects.search": "Поиск предметов...",
  "subjects.empty.title": "Предметы не найдены",
  "subjects.empty.subtitle": "Попробуйте другой поисковый запрос",
  "subjects.question": "вопрос",
  "subjects.questions": "вопросов",
  "subjects.browse": "Открыть",

  // Common
  "common.teacher": "Преподаватель",
  "common.student": "Студент",
  "common.new": "Новый",
};
