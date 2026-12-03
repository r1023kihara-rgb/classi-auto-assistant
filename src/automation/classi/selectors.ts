export const CLASSI_URLS = {
  login: "https://id.classi.jp/",
  trainingTop: "https://training.classi.jp/student",
  trainingMonthly: (year: number, month: number) =>
    `https://training.classi.jp/student/task-training/${year}/${String(month).padStart(2, "0")}`,
  webtestExam: "https://platform.classi.jp/webtest/#/exam",
  groupTop: "https://platform.classi.jp/group2/",
  questionnaireList: "https://platform.classi.jp/questionnaire#/reply/list",
} as const;

export const CLASSI_SELECTORS = {
  login: {
    idInput: 'input[name="classi_id"], input[name="username"], input[type="text"], input#classi_id',
    nextButton: 'button:has-text("パスワード入力へ"), input[type="submit"][value*="パスワード"], button[type="submit"]',
    passwordInput: 'input[name="password"], input[type="password"]',
    submitButton: 'button:has-text("ログイン"), input[type="submit"][value*="ログイン"], button[type="submit"]',
    ssoButtons: 'a:has-text("Google"), a:has-text("Microsoft"), button:has-text("Google"), button:has-text("Microsoft")',
    errorBanner: '.error, .alert-danger, [role="alert"], .c-alert--error',
    captchaFrame: 'iframe[src*="recaptcha"], iframe[src*="hcaptcha"], iframe[src*="turnstile"]',
  },
  training: {
    taskRow: '.task-item, .training-item, tr[data-task-id], [class*="task"], li:has(a)',
    title: '.task-title, .title, a',
    subject: '.subject, .course-name, .label',
    dueDate: '.due-date, .deadline, .limit, time',
    unsubmittedBadge: ':text("未提出"), :text("未完了"), :text("未実施")',
  },
  webtest: {
    examRow: '.exam-item, .webtest-item, tr, [class*="exam"]',
    title: '.exam-title, .title, a',
    subject: '.subject, .group-name',
    dueDate: '.deadline, .period, .due-date',
    unansweredBadge: ':text("未解答"), :text("受験する"), :text("未提出")',
  },
  group: {
    postItem: '.group-post, .feed-item, [class*="post"], [class*="assignment"]',
    title: '.post-title, .title, a',
    groupName: '.group-name, .header-title',
    dueDate: '.deadline, .due-date, time',
  },
  questionnaire: {
    itemRow: '.questionnaire-item, tr, [class*="questionnaire"], li:has(a)',
    title: '.title, a',
    groupName: '.sender, .group-name',
    dueDate: '.deadline, .limit, time',
    unansweredBadge: ':text("未回答"), :text("回答する")',
  },
  taskDetail: {
    questionContainer: 'main, .question-container, .exam-question, form, body',
    choiceOption: 'label:has(input[type="radio"]), label:has(input[type="checkbox"]), .choice-item, [role="radio"]',
    textInput: 'textarea, input[type="text"]:not([name="search"])',
    submitButton: 'button:has-text("提出"), button:has-text("送信"), button:has-text("回答する"), button[type="submit"], input[type="submit"]',
    confirmSubmitButton: 'button:has-text("確定"), button:has-text("OK"), button:has-text("はい")',
  },
} as const;
