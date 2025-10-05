# Resume JSON Template Prompt

Use this prompt when asking ChatGPT (или другой модели) сгенерировать JSON для шаблона `resume_template_times.docx`.

---

**Prompt для ChatGPT:**

```
Сформируй JSON для заполнения шаблона резюме. Строго соблюдай структуру ниже. Обязательные ключи: FullName, TitleLine, Location, Phone, Email, LinkedIn, Summary, Skills, Experience, Education, Certifications, Coursework, Languages, Interests. Поле GitHub опционально; если профиля нет, верни пустую строку. Поле `GitHubLine` заполняется автоматически, указывать его в JSON не нужно.

Требования:
- Все строки UTF-8, без HTML и Markdown.
- Не используй формат [текст](ссылка) или mailto:, оставляй чистые значения (например, "https://linkedin.com/...", "user@example.com").
- Массивы и объекты должны присутствовать даже если пустые значения ("" или []).
- Следи за корректным типом каждого поля.
- Отвечай только JSON, без пояснений.

Шаблон:
{
  "FullName": "string",
  "TitleLine": "string",
  "Location": "string",
  "Phone": "string",
  "Email": "string",
  "LinkedIn": "string",
  "GitHub": "string",

  "Summary": [
    "string"
  ],

  "Skills": [
    {
      "Label": "string",
      "Items": "строка со списком навыков через запятую"
    }
  ],

  "Experience": [
    {
      "Title": "string",
      "Company": "string",
      "Location": "string",
      "Dates": "string",
      "Highlights": [
        "string"
      ]
    }
  ],

  "Education": [
    {
      "Degree": "string",
      "Institution": "string",
      "Dates": "string"
    }
  ],

  "Certifications": [
    {
      "Name": "string",
      "Issuer": "string",
      "Year": "string"
    }
  ],

  "Coursework": [
    {
      "Title": "string",
      "Provider": "string",
      "Dates": "string"
    }
  ],

  "Languages": [
    {
      "Language": "string",
      "Level": "string"
    }
  ],

  "Interests": [
    "string"
  ]
}
```

---

**Пример готового JSON:**

```
{
  "FullName": "Oleksandr Nosul",
  "TitleLine": "QA Engineer | Manual and API Testing",
  "Location": "Trondheim, Norway (Hybrid)",
  "Phone": "+47 948 20 141",
  "Email": "yjcekm@gmail.com",
  "LinkedIn": "https://www.linkedin.com/in/nosuloleksandr/",
  "GitHub": "https://github.com/felipedev418",
  "Summary": [
    "Manual QA Engineer with 1+ year testing mission-critical applications in healthcare.",
    "Strong in regression and API testing with Postman, database validation in PostgreSQL and MongoDB, and log analysis in Google Cloud Platform.",
    "Agile and Scrum collaborator experienced in verifying implementations and running regression on release candidates.",
    "Building Python skills to contribute to basic test automation. Learning Norwegian A1."
  ],
  "Skills": [
    {"Label": "Testing", "Items": "Functional, Regression, Smoke, API, Integration, Data Validation"},
    {"Label": "Test Design and Documentation", "Items": "Test cases, Checklists, Bug reports, Acceptance criteria"},
    {"Label": "Tools", "Items": "Postman, Jira, Chrome DevTools, Google Cloud Platform logs"},
    {"Label": "Databases", "Items": "PostgreSQL, MongoDB, Basic SQL"},
    {"Label": "Methods", "Items": "Agile, Scrum, Cross functional collaboration"},
    {"Label": "Programming", "Items": "Python basics, Pytest basics, Requests basics, Git, Command line"},
    {"Label": "Mobile QA Readiness", "Items": "Android and iOS simulators, Network throttling, Permissions, Deeplinks, Log capture"}
  ],
  "Experience": [
    {
      "Title": "Manual QA Engineer",
      "Company": "Zazmic Inc.",
      "Location": "Remote",
      "Dates": "Jun 2023 – Present",
      "Highlights": [
        "Designed and executed test cases and checklists for a healthcare web platform with a focus on reliability and data safety.",
        "Performed API testing with Postman and validated service contracts and data exchange across components.",
        "Verified data integrity in PostgreSQL and MongoDB and investigated defects using Google Cloud Platform logs and Chrome DevTools.",
        "Collaborated with developers, designers, and product owners in Scrum, verified implementations, and performed regression on release candidates.",
        "Developing Python fundamentals to support basic API smoke and regression automation with Pytest and Requests."
      ]
    },
    {
      "Title": "Category Manager and Call Center Specialist",
      "Company": "Gold.ua",
      "Location": "Kyiv, Ukraine",
      "Dates": "Mar 2016 – Nov 2022",
      "Highlights": [
        "Drove quality control and process improvements and ensured high specification compliance.",
        "Resolved supplier issues and improved cross team communication for defect triage and release coordination.",
        "Optimized workflows under deadlines and strengthened analytical and stakeholder skills."
      ]
    }
  ],
  "Education": [
    {
      "Degree": "Master of Science in Physical Rehabilitation",
      "Institution": "Prydniprovska State Academy of Physical Culture and Sports",
      "Dates": "2012 – 2018"
    }
  ],
  "Certifications": [
    {
      "Name": "Certified Tester Foundation Level planned",
      "Issuer": "ISTQB",
      "Year": "2025"
    }
  ],
  "Coursework": [
    {"Title": "Manual Software Testing", "Provider": "Udemy", "Dates": "Feb 2024 – Apr 2024"},
    {"Title": "Foundations of Quality Assurance in Agile Projects", "Provider": "Coursera", "Dates": "Apr 2023 – Jun 2023"},
    {"Title": "IT Fundamentals for Ukrainian Switchers", "Provider": "EPAM University", "Dates": "Mar 2022 – Jul 2022"}
  ],
  "Languages": [
    {"Language": "English", "Level": "B2"},
    {"Language": "Norwegian", "Level": "A1"},
    {"Language": "Ukrainian", "Level": "Native"},
    {"Language": "Russian", "Level": "Native"}
  ],
  "Interests": [
    "Cycling",
    "Hiking Norwegian fjords",
    "Tech meetups",
    "Photography"
  ]
}
```

