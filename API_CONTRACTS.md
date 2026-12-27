## EduBot - API Contracts

الملف ده هو المرجع الموحد بين تيم الـ Frontend والـ Backend والـ AI.
هتلاقي هنا الـ APIs الموجودة حاليًا، شكل الداتا اللي بتتبعت وبتترجع، والـ Enums المستخدمة فيها.

---

## قواعد عامة

### شكل رد السيرفر

كل APIs الـ .NET بترجع نفس الشكل:

```json
{
  "isSuccess": true,
  "message": "Operation completed successfully.",
  "data": {},
  "errors": null
}
```

- `isSuccess`: هل العملية نجحت؟
- `message`: رسالة توضح نتيجة العملية.
- `data`: الداتا المطلوبة، أو `null` لو مفيش داتا.
- `errors`: تفاصيل الأخطاء، وبتكون `null` لو العملية نجحت.

### Authentication

أي Endpoint مكتوب عنده `Required (...)` لازم تبعت معاه الـ Token في الـ Headers:

```http
Authorization: Bearer <your_token>
```

### Enums

الـ Enums بتتبعت وبتترجع كـ Strings، مش أرقام.
لازم تستخدم نفس الاسم المكتوب بالظبط، زي `Grade12` أو `FirstTerm`.

---

## 1. .NET Backend

### Authentication

#### Login

تسجيل الدخول والحصول على JWT Token.

- **Endpoint:** `POST /api/auth/login`
- **Used By:** Admin / Teacher / Student Frontend
- **Authentication:** Not Required
  **Request:**

```json
{
  "email": "admin@edubot.com",
  "password": "password"
}
```

**Response:**

```json
{
  "isSuccess": true,
  "message": "Signed in successfully.",
  "data": {
    "token": "jwt-token"
  },
  "errors": null
}
```

---

### Classrooms

إدارة الفصول الدراسية.

#### GradeLevelEnum

المرحلة الدراسية للفصل.

```text
Grade1
Grade2
Grade3
Grade4
Grade5
Grade6
Grade7
Grade8
Grade9
Grade10
Grade11
Grade12
```

#### Create Classroom

إضافة فصل جديد. مينفعش يتكرر نفس اسم الفصل في نفس المرحلة الدراسية.

- **Endpoint:** `POST /api/classrooms`
- **Used By:** Admin Dashboard
- **Authentication:** Required (Admin Role)
  **Request:**

```json
{
  "gradeLevelEnum": "Grade12",
  "name": "A/1"
}
```

**Response:**

```json
{
  "isSuccess": true,
  "message": "Classroom Created Successfully.",
  "data": {
    "id": "01a2190f-2225-7c77-b2ea-5aeae7fe14ed",
    "gradeLevelEnum": "Grade12",
    "name": "A/1"
  },
  "errors": null
}
```

#### Get Classrooms

جلب كل الفصول، وممكن تختار مرحلة معينة باستخدام `gradeLevelEnum`.
النتائج بترجع مترتبة بالمرحلة الدراسية ثم اسم الفصل.

- **Endpoint:** `GET /api/classrooms`
- **Optional Query:** `?gradeLevelEnum=Grade12`
- **Used By:** Admin / Operator Dashboard
- **Authentication:** Required (Admin or Operator Role)
  **Response:**

```json
{
  "isSuccess": true,
  "message": "Classrooms Retrieved Successfully",
  "data": [
    {
      "id": "01a2190f-2225-7c77-b2ea-5aeae7fe14ed",
      "gradeLevelEnum": "Grade12",
      "name": "A/1"
    }
  ],
  "errors": null
}
```

#### Update Classroom

تعديل اسم الفصل أو المرحلة الدراسية باستخدام الـ `id`.

- **Endpoint:** `PUT /api/classrooms/{id}`
- **Used By:** Admin Dashboard
- **Authentication:** Required (Admin Role)
  **Request:**

```json
{
  "gradeLevelEnum": "Grade12",
  "name": "A/1"
}
```

**Response:**

```json
{
  "isSuccess": true,
  "message": "Classroom Updated Successfully",
  "data": {
    "id": "01a2190f-2225-7c77-b2ea-5aeae7fe14ed",
    "gradeLevelEnum": "Grade12",
    "name": "A/1"
  },
  "errors": null
}
```

#### Delete Classroom

حذف فصل باستخدام الـ `id`. الحذف بيرفض لو فيه طلبة مرتبطين بالفصل.

- **Endpoint:** `DELETE /api/classrooms/{id}`
- **Used By:** Admin Dashboard
- **Authentication:** Required (Admin Role)
  **Response:**

```json
{
  "isSuccess": true,
  "message": "Classroom Removed Successfully",
  "data": null,
  "errors": null
}
```

---

### Students

إدارة الطلبة من الـ Admin Dashboard.

#### GradeLevelEnum

الفلتر ده بيستخدم نفس `GradeLevelEnum` الخاص بالمراحل الدراسية:

```text
Grade1, Grade2, Grade3, Grade4, Grade5, Grade6,
Grade7, Grade8, Grade9, Grade10, Grade11, Grade12
```

#### Create Student

إضافة طالب وربطه بفصل موجود عن طريق `classroomId`.
النظام بيولد كود الطالب تلقائيًا بالشكل `STU-YY-XXXX`.

- **Endpoint:** `POST /api/students`
- **Used By:** Admin Dashboard
- **Authentication:** Required (Admin Role)
  **Request:**

```json
{
  "name": "Ahmed Mohamed",
  "classroomId": "01a2190f-2225-7c77-b2ea-5aeae7fe14ed"
}
```

**Response:**

```json
{
  "isSuccess": true,
  "message": "Student Added Successfully",
  "data": {
    "id": "01a21912-8b44-7123-9f10-123456789abc",
    "name": "Ahmed Mohamed",
    "studentCode": "STU-26-0482"
  },
  "errors": null
}
```

#### Get Students

جلب كل الطلبة مع `classroomName` الخاص بكل طالب.
ممكن نفلتر حسب المرحلة الدراسية باستخدام `gradeLevelEnum`.

- **Endpoint:** `GET /api/students`
- **Optional Query:** `?gradeLevelEnum=Grade12`
- **Used By:** Admin Dashboard
- **Authentication:** Required (Admin Role)
  **Response:**

```json
{
  "isSuccess": true,
  "message": "Students Retrieved Successfully",
  "data": [
    {
      "id": "01a21912-8b44-7123-9f10-123456789abc",
      "name": "Ahmed Mohamed",
      "studentCode": "STU-26-0482",
      "classroomId": "01a2190f-2225-7c77-b2ea-5aeae7fe14ed",
      "classroomName": "A/1"
    }
  ],
  "errors": null
}
```

#### Get Student

جلب بيانات طالب واحد مع اسم الفصل الخاص بيه.

- **Endpoint:** `GET /api/students/{id}`
- **Used By:** Admin Dashboard
- **Authentication:** Required (Admin Role)
  **Response:**

```json
{
  "isSuccess": true,
  "message": "Student Retrieved Successfully",
  "data": {
    "id": "01a21912-8b44-7123-9f10-123456789abc",
    "name": "Ahmed Mohamed",
    "studentCode": "STU-26-0482",
    "classroomId": "01a2190f-2225-7c77-b2ea-5aeae7fe14ed",
    "classroomName": "A/1"
  },
  "errors": null
}
```

#### Update Student

تعديل اسم الطالب أو نقله لفصل تاني.

- **Endpoint:** `PUT /api/students/{id}`
- **Used By:** Admin Dashboard
- **Authentication:** Required (Admin Role)
  **Request:**

```json
{
  "name": "Ahmed Mohamed Hassan",
  "classroomId": "01a2190f-5fab-70bb-a480-0483c9b3d2ed"
}
```

**Response:**

```json
{
  "isSuccess": true,
  "message": "Student Data Updated Successfully",
  "data": {
    "id": "01a21912-8b44-7123-9f10-123456789abc",
    "name": "Ahmed Mohamed Hassan",
    "studentCode": "STU-26-0482",
    "classroomId": "01a2190f-5fab-70bb-a480-0483c9b3d2ed",
    "classroomName": "A/2"
  },
  "errors": null
}
```

#### Delete Student

حذف طالب باستخدام الـ `id`.

- **Endpoint:** `DELETE /api/students/{id}`
- **Used By:** Admin Dashboard
- **Authentication:** Required (Admin Role)
  **Response:**

```json
{
  "isSuccess": true,
  "message": "Student Removed Successfully",
  "data": null,
  "errors": null
}
```

---

### Curriculum

الموديول ده مسؤول عن المواد والدروس.

#### Subjects

إدارة المواد الدراسية.

##### GradeLevelEnum

المرحلة الدراسية للمادة:

```text
Grade1, Grade2, Grade3, Grade4, Grade5, Grade6,
Grade7, Grade8, Grade9, Grade10, Grade11, Grade12
```

##### TermEnum

الترم الدراسي للمادة:

```text
FirstTerm
SecondTerm
```

##### Create Subject

إنشاء مادة جديدة من غير دروس.

- **Endpoint:** `POST /api/subjects`
- **Used By:** Admin Dashboard
- **Authentication:** Required (Admin Role)
  **Request:**

```json
{
  "name": "History",
  "description": "World History and Historical Events",
  "gradeLevelEnum": "Grade12",
  "termEnum": "FirstTerm"
}
```

**Response:**

```json
{
  "isSuccess": true,
  "message": "Subject Created Successfully",
  "data": {
    "id": "01a21920-2225-7c77-b2ea-5aeae7fe14ed",
    "name": "History",
    "description": "World History and Historical Events",
    "gradeLevelEnum": "Grade12",
    "termEnum": "FirstTerm"
  },
  "errors": null
}
```

##### Create Subject With Lessons

إنشاء مادة جديدة ورفع ملفات الدروس PDF في نفس الطلب.
ترتيب الدروس بيتحدد حسب ترتيب الملفات، وعنوان كل درس بيتاخد من اسم الملف.

- **Endpoint:** `POST /api/subjects/with-lessons`

- **Used By:** Admin Dashboard

- **Authentication:** Required (Admin Role)

- **Content-Type:** `multipart/form-data`
  الطلب هنا `FormData` مش JSON، عشان بنبعت ملفات.

| Field            | Type     | Required | Description                              |
| ---------------- | -------- | -------- | ---------------------------------------- |
| `name`           | Text     | Yes      | اسم المادة                               |
| `description`    | Text     | No       | وصف المادة. لو مفيش وصف، متبعتش الحقل    |
| `gradeLevelEnum` | Enum     | Yes      | مثال: `Grade12`                          |
| `termEnum`       | Enum     | Yes      | مثال: `FirstTerm`                        |
| `files`          | PDF File | Yes      | ملفات الدروس. استخدم نفس الـ key لكل ملف |

**Response:**

```json
{
  "isSuccess": true,
  "message": "Subject With All Lessons Created Successfully",
  "data": {
    "id": "01a232d6-c778-7ad3-b257-bb08a5c8b123",
    "name": "Report Writing",
    "description": null,
    "gradeLevelEnum": "Grade12",
    "termEnum": "FirstTerm"
  },
  "errors": null
}
```

##### Get Subjects

جلب المواد لعرضها في صفحة المواد الرئيسية، من غير تفاصيل الدروس.
ممكن نفلتر حسب المرحلة أو الترم أو الاتنين مع بعض.

- **Endpoint:** `GET /api/subjects`

- **Optional Query:** `gradeLevelEnum`, `termEnum`

- **Example:** `GET /api/subjects?gradeLevelEnum=Grade12&termEnum=FirstTerm`

- **Used By:** Admin / Operator Dashboard

- **Authentication:** Required (Admin or Operator Role)
  النتائج بترجع مترتبة حسب المرحلة، ثم الترم، ثم اسم المادة.

**Response:**

```json
{
  "isSuccess": true,
  "message": "Subjects Retrieved Successfully",
  "data": [
    {
      "id": "01a232d6-c778-7ad3-b257-bb08a5c8b123",
      "name": "Report Writing",
      "description": null,
      "gradeLevelEnum": "Grade12",
      "termEnum": "FirstTerm"
    }
  ],
  "errors": null
}
```

##### Get Subject

جلب بيانات مادة واحدة ومعاها الدروس الخاصة بيها، مترتبة حسب `orderIndex`.

- **Endpoint:** `GET /api/subjects/{id}`

- **Used By:** Admin / Operator Dashboard

- **Authentication:** Required (Admin or Operator Role)

**Response:**

```json
{
  "isSuccess": true,
  "message": "Subject Retrieved Successfully",
  "data": {
    "id": "01a232d6-c778-7ad3-b257-bb08a5c8b123",
    "name": "Report Writing",
    "description": null,
    "gradeLevelEnum": "Grade12",
    "termEnum": "FirstTerm",
    "lessons": [
      {
        "id": "01a232d6-c790-7197-aa0f-43c04fd0a4ba",
        "title": "LEC.#1",
        "orderIndex": 1,
        "lessonStatusEnum": "Uploaded",
        "fileUrl": "lessons/01a232d6-c78b-721f-8a53-3196a0b151b3.pdf"
      }
    ]
  },
  "errors": null
}
```

#### Lessons

الدروس بتكون تابعة لمادة، وكل درس مرتبط بملف PDF.

##### LessonStatusEnum

حالة معالجة ملف الدرس:

| Value        | Meaning                          |
| ------------ | -------------------------------- |
| `Uploaded`   | الملف اترفع ولسه متعالجش بالـ AI |
| `Processing` | الملف بيتعالج حاليًا             |
| `Ready`      | الدرس جاهز                       |
| `Failed`     | حصلت مشكلة أثناء معالجة الملف    |

##### ChunkTypeEnum

نوع التشانك داخل الصفحة:

```text
Text
Equation
Diagram
Image
```

##### EmotionTypeEnum

تعبير الروبوت المصاحب للتشانك:

```text
Neutral
Curiosity
Surprise
Encouragement
```

##### Add Lesson

إضافة درس جديد (ملف PDF) لمادة موجودة بالفعل.

- **Endpoint:** `POST /api/lessons`
- **Used By:** Admin Dashboard
- **Authentication:** Required (Admin Role)
- **Content-Type:** `multipart/form-data`

| Field       | Type     | Required | Description          |
| ----------- | -------- | -------- | -------------------- |
| `subjectId` | Guid     | Yes      | الـ Id الخاص بالمادة |
| `file`      | PDF File | Yes      | ملف الدرس بصيغة PDF  |

**Response:**

```json
{
  "isSuccess": true,
  "message": "Lesson Added Successfully",
  "data": {
    "id": "01a232d6-c790-7197-aa0f-43c04fd0a4ba",
    "title": "LEC.#2",
    "orderIndex": 2,
    "lessonStatusEnum": "Uploaded",
    "fileUrl": "lessons/01a232d6-c78b-721f-8a53-3196a0b151b3.pdf"
  },
  "errors": null
}
```

##### Delete Lesson

حذف درس باستخدام الـ `id`. الحذف بيرفض لو الدرس بيتعالج حاليًا (`Processing`) أو مرتبط بحصة لسه مخلصتش.

- **Endpoint:** `DELETE /api/lessons/{id}`
- **Used By:** Admin Dashboard
- **Authentication:** Required (Admin Role)

**Response:**

```json
{
  "isSuccess": true,
  "message": "Lesson Deleted Successfully",
  "data": null,
  "errors": null
}
```

##### Process Lesson Result

استقبال نتيجة معالجة الدرس من الـ AI وحفظ الصفحات والتشانكات في الداتابيز، وتحديث حالة الدرس والحصص المستنياه لـ `Ready` (أو مسح الحصص وتحويل الدرس لـ `Failed` لو المعالجة فشلت).

- **Endpoint:** `POST /api/lessons/{id}/process-result`

- **Used By:** Python AI Service (Webhook)

- **Authentication:** Not Required

**Request (في حالة النجاح):**

```json
{
  "isSuccess": true,
  "message": "Lesson processed successfully.",
  "data": {
    "pages": [
      {
        "pageNumber": 1,
        "title": "Introduction",
        "chunks": [
          {
            "orderIndex": 1,
            "speechText": "أهلاً بكم في درس اليوم",
            "boardText": "Chapter 1: Intro",
            "chunkTypeEnum": "Text",
            "emotionTypeEnum": "Encouragement",
            "audioUrl": "speech/test-1.mp3",
            "imageUrl": null
          }
        ]
      }
    ]
  },
  "errors": null
}
```

**Request (في حالة الفشل):**

```json
{
  "isSuccess": false,
  "message": "Failed to process PDF file.",
  "data": null,
  "errors": null
}
```

**Response:**

```json
{
  "isSuccess": true,
  "message": "Lesson Processed Successfully",
  "data": null,
  "errors": null
}
```

---

### Sessions

إدارة الحصص الدراسية داخل الفصول.

#### SessionStateEnum

حالة الحصة الدراسية:

| Value        | Meaning                                        |
| ------------ | ---------------------------------------------- |
| `Preparing`  | الدرس لسه بيتعالج بالـ AI والحصة مستنياه يجهز  |
| `Ready`      | الدرس جاهز والحصة مستنية الأوبريتور يبدأ الشرح |
| `Explaining` | الروبوت بيشرح الدرس حاليًا                     |
| `Paused`     | الشرح متوقف مؤقتًا                             |
| `Completed`  | الحصة انتهت                                    |

#### Create Session

إنشاء حصة جديدة لفصل معين ودرس معين. بيرفض الإنشاء لو مرحلة الدرس مختلفة عن مرحلة الفصل، أو لو فيه حصة تانية لسه مخلصتش في نفس الفصل.
لو الدرس حالته `Ready` الحصة بتتعمل `Ready` علطول، ولو `Uploaded` الدرس بيتحول `Processing` والحصة بتتعمل `Preparing`.

- **Endpoint:** `POST /api/sessions`
- **Used By:** Operator Dashboard
- **Authentication:** Required (Operator Role)
  **Request:**

```json
{
  "classroomId": "01a2190f-2225-7c77-b2ea-5aeae7fe14ed",
  "lessonId": "01a232d6-c790-7197-aa0f-43c04fd0a4ba"
}
```

**Response:**

```json
{
  "isSuccess": true,
  "message": "Session Created Successfully",
  "data": {
    "sessionId": "01a24310-1122-7abc-9def-1234567890ab",
    "sessionStateEnum": "Preparing"
  },
  "errors": null
}
```

#### Get Active Sessions

جلب كل الحصص المفتوحة حاليا في الفصول واللي حالتها لسه مش `Completed`، عشان صفحة الأوبريتور تكمل من مكان ما وقفت لو حصل Refresh.

- **Endpoint:** `GET /api/sessions/active`
- **Used By:** Operator Dashboard
- **Authentication:** Required (Operator Role)

**Response:**

```json
{
  "isSuccess": true,
  "message": "Operation completed successfully.",
  "data": [
    {
      "sessionId": "01a24310-1122-7abc-9def-1234567890ab",
      "classroomId": "01a2190f-2225-7c77-b2ea-5aeae7fe14ed",
      "classroomName": "A/1",
      "lessonId": "01a232d6-c790-7197-aa0f-43c04fd0a4ba",
      "lessonTitle": "LEC.#1",
      "sessionStateEnum": "Preparing",
      "currentChunkOrder": 0
    }
  ],
  "errors": null
}
```

#### Get Session

جلب تفاصيل حصة معينة باستخدام الـ `id` الخاص بيها، شاملة بيانات الفصل، الدرس، الحالة الحالية، ورقم الـ Chunk اللي واقفة عنده.

- **Endpoint:** `GET /api/sessions/{id}`
- **Used By:** Operator Dashboard
- **Authentication:** Required (Operator Role)

**Response:**

```json
{
  "isSuccess": true,
  "message": "Session Retrieved Successfully",
  "data": {
    "sessionId": "01a24310-1122-7abc-9def-1234567890ab",
    "classroomId": "01a2190f-2225-7c77-b2ea-5aeae7fe14ed",
    "classroomName": "A/1",
    "lessonId": "01a232d6-c790-7197-aa0f-43c04fd0a4ba",
    "lessonTitle": "LEC.#1",
    "sessionStateEnum": "Ready",
    "currentChunkOrder": 0
  },
  "errors": null
}
```

#### Start Session

بدء شرح الحصة الدراسية باستخدام الـ `id`. العملية بترفض لو الحصة مش موجودة أو لو حالتها مش `Ready`. أول ما الحصة تبدأ، حالتها بتتحول لـ `Explaining` ورقم الـ Chunk الحالي بيبقى `1`، والسيرفر بيبعت Event لحظي (`SessionUpdated`) عبر SignalR.

- **Endpoint:** `POST /api/sessions/{id}/start`
- **Used By:** Operator Dashboard
- **Authentication:** Required (Operator Role)

**Response:**

```json
{
  "isSuccess": true,
  "message": "Session Started Successfully",
  "data": {
    "sessionId": "01a24310-1122-7abc-9def-1234567890ab",
    "classroomId": "01a2190f-2225-7c77-b2ea-5aeae7fe14ed",
    "classroomName": "A/1",
    "lessonId": "01a232d6-c790-7197-aa0f-43c04fd0a4ba",
    "lessonTitle": "LEC.#1",
    "sessionStateEnum": "Explaining",
    "currentChunkOrder": 1
  },
  "errors": null
}
```

---

### Dashboard

عرض ملخص إحصائيات النظام للوحة التحكم.

#### Get Dashboard Overview

جلب إجمالي عدد الطلبة، الفصول، الحصص المكتملة، آخر 5 حصص مكتملة، وتوزيع الحصص المكتملة على آخر 7 أيام (بتوقيت UTC).

- **Endpoint:** `GET /api/dashboard/overview`
- **Used By:** Admin Dashboard
- **Authentication:** Required (Admin Role)

**Response:**

```json
{
  "isSuccess": true,
  "message": "",
  "data": {
    "studentsCount": 0,
    "classroomCount": 0,
    "completedSessionsCount": 0,
    "lastFinishedSessionsList": [
      {
        "id": "01a24310-1122-7abc-9def-1234567890ab",
        "lessonTitle": "LEC.#1",
        "classroomName": "A/1",
        "completedAt": "2026-12-27 14:30:00 +00:00"
      }
    ],
    "sessionsChart": {
      "Monday": 0,
      "Tuesday": 0,
      "Wednesday": 0,
      "Thursday": 0,
      "Friday": 0,
      "Saturday": 0,
      "Sunday": 0
    }
  },
  "errors": null
}
```

---

## 2. Python AI Service

هنا هنوثق APIs الخاصة بالتواصل بين .NET و FastAPI لمعالجة ملفات PDF وإرجاع محتوى الدروس والـ Chunks.
تفاصيل الـ Request والـ Response هتتضاف لما نتفق عليها مع فريق الـ AI.

### 2.1 Process Lesson

`POST /ai/process-lesson`

Sends a lesson PDF to the AI Service for asynchronous processing.

**Request body**

```json
{
  "lessonId": "abc123",
  "fileUrl": "lessons/abc.pdf",
  "gradeLevelEnum": "Grade6",
  "callbackUrl": "http://localhost:5019/api/lessons/abc123/process-result"
}
```

| Field            | Description                                                                             |
| ---------------- | --------------------------------------------------------------------------------------- |
| `lessonId`       | Unique identifier of the lesson.                                                        |
| `fileUrl`        | Relative path of the PDF inside the shared storage folder, e.g. `lessons/<guid>.pdf`.   |
| `gradeLevelEnum` | `Grade1` ... `Grade12`. Used to adapt the explanation level.                            |
| `callbackUrl`    | Backend endpoint that receives the result. The AI Service posts to it exactly as given. |

**Response: `202 Accepted`**

```json
{
  "isSuccess": true,
  "message": "Lesson processing started in background.",
  "data": null,
  "errors": null
}
```

An invalid body (for example an unknown `gradeLevelEnum`) returns `422`.

### 2.2 Processing Workflow

1. The .NET Backend sends `POST /ai/process-lesson`.
2. The AI Service returns `202 Accepted` immediately.
3. The AI Service processes the PDF in the background.
4. When finished, the AI Service sends `POST` to `callbackUrl` with the result or an error.
5. The Backend updates the lesson status (`Processing`, `Ready`, `Failed`).

### 2.3 Callback (implemented by the .NET Backend)

`POST {callbackUrl}`

This endpoint belongs to the .NET Backend, not the AI Service. The AI Service retries up to 3 times if it does not respond.

**Success**

```json
{
  "isSuccess": true,
  "message": "Lesson processed successfully.",
  "data": {
    "pages": [
      {
        "pageNumber": 1,
        "title": "Page title",
        "chunks": [
          {
            "orderIndex": 1,
            "speechText": "Text the robot says (Egyptian Arabic)",
            "boardText": "Text shown on the board",
            "chunkTypeEnum": "Text",
            "emotionTypeEnum": "Neutral",
            "audioUrl": null,
            "imageUrl": "images/abc123/p1_img1.png"
          }
        ]
      }
    ]
  },
  "errors": null
}
```

**Failure**

```json
{
  "isSuccess": false,
  "message": "Failed to process lesson PDF.",
  "data": null,
  "errors": {
    "pdf": ["Could not extract readable text from the provided file."]
  }
}
```

Possible error keys: `file`, `pdf`, `llm`, `tts`, `server`.

### 2.4 Enums

| Enum              | Values                                              |
| ----------------- | --------------------------------------------------- |
| `ChunkTypeEnum`   | `Text`, `Equation`, `Diagram`, `Image`              |
| `EmotionTypeEnum` | `Neutral`, `Curiosity`, `Surprise`, `Encouragement` |
| `GradeLevelEnum`  | `Grade1` ... `Grade12`                              |

### 2.5 Shared Storage

All services read and write the same root folder (`Storage:RootPath` in the Backend, `EDUBOT_STORAGE_ROOT` in the AI Service):

```
<storage root>/
   lessons/<guid>.pdf        uploaded by the Backend
   images/<lessonId>/...     written by the AI Service
   audios/<lessonId>/...     written by the audio service
```

All paths in requests and responses are **relative** to the storage root, never absolute paths or URLs.

### 2.6 API Documentation

FastAPI provides interactive Swagger UI at `/docs`, which can be used to inspect and test the AI Service endpoints.

---

## 3. Real-time Communication

### Session Hub (`/session-hub`)

التواصل اللحظي بيتم عن طريق **SignalR** لتحديث حالة الحصص والـ Chunks في الـ Dashboard من غير Refresh.

### Connection Details

- **Hub URL:** `/session-hub`
- **Used By:** Operator Dashboard
- **Authentication:** JWT Token (بيتبعت في الـ Query String عن طريق `accessTokenFactory` في SignalR Client بالشكل `?access_token=<your_token>`)

---

ميثودز بيناديها الـ Frontend باستخدام `connection.invoke(...)` بعد فتح الاتصال مباشرة.

#### JoinActiveSessions

انضمام الأوبريتور لجروب `active-sessions` لاستقبال أي تحديثات لحظية على كل الحصص المفتوحة.

- **Method Name:** `JoinActiveSessions`
- **Parameters:** None
- **Group:** `active-sessions`

---

أحداث بيبعتها السيرفر تلقائيًا والـ Frontend بيستمع ليها باستخدام `connection.on(...)`.

#### SessionUpdated

بيتبعت لكل المتصلين في جروب `active-sessions` أول ما تتغير حالة أي حصة (مثل التحول من `Preparing` إلى `Ready`) أو يتغير رقم الـ Chunk الحالي.

- **Event Name:** `SessionUpdated`
- **Target Group:** `active-sessions`

**Payload:**

```json
{
  "sessionId": "01a24310-1122-7abc-9def-1234567890ab",
  "classroomId": "01a2190f-2225-7c77-b2ea-5aeae7fe14ed",
  "classroomName": "A/1",
  "lessonId": "01a232d6-c790-7197-aa0f-43c04fd0a4ba",
  "lessonTitle": "LEC.#1",
  "sessionStateEnum": "Ready",
  "currentChunkOrder": 0
}
```

### Classroom Hub (`/classroom-hub`)

الهاب ده مسؤول عن التواصل اللحظي أثناء شرح الحصة بين الباك إند، السبورة الذكية (Board)، والروبوت (Python).

#### Connection Details

- **Hub URL:** `/classroom-hub`
- **Used By:** Classroom Board Frontend, Python Robot Client
- **Authentication:** Not Required

---

#### Client-to-Server Methods (`invoke`)

ميثودز بيناديها الـ Client باستخدام `connection.invoke(...)`.

##### JoinClassroom

انضمام السبورة أو الروبوت لجروب الفصل لاستقبال محتوى الشرح (الـ Chunks) وإشعارات انتهاء الحصة. لازم تتنادى أول ما الاتصال يفتح.

- **Method Name:** `JoinClassroom`
- **Used By:** Classroom Board Frontend, Python Robot Client
- **Parameters:** `classroomId` (`Guid`)
- **Group:** `classroom-{classroomId}`

##### AudioFinished

إبلاغ السيرفر إن الروبوت خلص قراءة وتشغيل الصوت الخاص بالـ Chunk الحالي، عشان السيرفر يبعت الـ Chunk اللي بعده أو ينهي الحصة لو الدرس خلص.

- **Method Name:** `AudioFinished`
- **Used By:** Python Robot Client
- **Parameters:** `sessionId` (`Guid`)

---

#### Server-to-Client Events (`on`)

أحداث بيبعتها السيرفر تلقائيًا للجروب والـ Clients بيستمعوا ليها باستخدام `connection.on(...)`.

##### DeliverChunk

بيتبعت لكل المتصلين في جروب الفصل أول ما الحصة تبدأ (لأول Chunk) أو بعد ما الروبوت يبعت `AudioFinished` (لباقي الـ Chunks بالترتيب).

- **Event Name:** `DeliverChunk`
- **Target Group:** `classroom-{classroomId}`

**Payload:**

```json
{
  "boardText": "Chapter 1: Introduction to Physics",
  "audioUrl": "audios/01a232d6-c790-7197-aa0f-43c04fd0a4ba/chunk-1.mp3",
  "imageUrl": "images/01a232d6-c790-7197-aa0f-43c04fd0a4ba/p1_img1.png",
  "chunkTypeEnum": "Text",
  "emotionTypeEnum": "Encouragement",
  "sessionId": "01a24310-1122-7abc-9def-1234567890ab",
  "pageNumber": 1,
  "pageTitle": "Introduction"
}
```

_(ملحوظة: مسارات `audioUrl` و `imageUrl` بترجع كـ Relative Path أو نص فاضي `""` لو مفيش ملف؛ عشان تعرضها أو تشغلها ركّب عليها رابط السيرفر بالشكل `http://localhost:5019/edubot-storage/{path}`)._

##### SessionEnded

بيتبعت لكل المتصلين في جروب الفصل لما آخر Chunk في الدرس يخلص والروبوت يبعت `AudioFinished`، عشان السبورة تقفل العرض وترجع لشاشة الانتظار. (في نفس اللحظة السيرفر بيبعت `SessionUpdated` بحالة `Completed` على `/session-hub` للأوبريتور).

- **Event Name:** `SessionEnded`
- **Target Group:** `classroom-{classroomId}`

**Payload:**

```json
"01a24310-1122-7abc-9def-1234567890ab"
```

_(الـ Payload هنا هو `sessionId` كـ String)._

---

### ملاحظات

- أي API جديدة لازم تتضاف تحت الموديول المسؤول عنها.
- أي Enum يظهر في Request أو Response لازم يتوثق تحت الموديول اللي بيستخدمه.
- مش بنوثق Enum لمجرد إنه موجود في الكود؛ بنوثقه هنا لما يكون جزء من عقد التواصل بين أجزاء المشروع.
