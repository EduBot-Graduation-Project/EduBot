## EduBot - API Contracts

الملف ده بنوثق فيه طريقة التواصل بين أجزاء المشروع، سواء عن طريق HTTP APIs أو Real-time Events، عشان كل تيم يعرف الداتا اللي بيستقبلها وبيبعتها.

## 1. .NET Backend

### Authentication

#### Login

- **Endpoint:** `POST /api/auth/login`
- **Description:** تسجيل الدخول والحصول على JWT Token.
- **Used By:** Frontend (Admin / Teacher / Student).
- **Authentication:** Not Required.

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

#### Create Classroom

- **Endpoint:** `POST /api/classrooms`
- **Description:** إضافة فصل جديد بالاسم والمرحلة الدراسية مع منع تكرار نفس الاسم في نفس المرحلة.
- **Used By:** Frontend (Admin Dashboard).
- **Authentication:** Required (Admin Role).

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

- **Endpoint:** `GET /api/classrooms`
- **Description:** استرجاع كل الفصول مترتبة بالمرحلة الدراسية والاسم، مع إمكانية الفلترة اختيارياً عن طريق `?gradeLevelEnum=Grade12`.
- **Used By:** Frontend (Admin Dashboard).
- **Authentication:** Required (Admin Role).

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
    },
    {
      "id": "01a2190f-5fab-70bb-a480-0483c9b3d2ed",
      "gradeLevelEnum": "Grade12",
      "name": "A/2"
    }
  ],
  "errors": null
}
```

#### Update Classroom

- **Endpoint:** `PUT /api/classrooms/{id}`
- **Description:** تعديل اسم الفصل أو مرحلته الدراسية عن طريق الـ `id` مع التأكد من عدم تكراره مع فصل تاني.
- **Used By:** Frontend (Admin Dashboard).
- **Authentication:** Required (Admin Role).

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

- **Endpoint:** `DELETE /api/classrooms/{id}`
- **Description:** حذف فصل معين عن طريق الـ `id` (بيترفض الحذف لو الفصل مربوط بيه طلبة في جدول `Students`).
- **Used By:** Frontend (Admin Dashboard).
- **Authentication:** Required (Admin Role).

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

#### Create Student

- **Endpoint:** `POST /api/students`
- **Description:** إضافة طالب جديد بالاسم والفصل (`classroomId`) مع التأكد من وجود الفصل وتوليد كود طالب تلقائي مميز بصيغة `STU-YY-XXXX`.
- **Used By:** Frontend (Admin Dashboard).
- **Authentication:** Required (Admin Role).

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

- **Endpoint:** `GET /api/students`
- **Description:** استرجاع كل الطلبة مع أسماء فصولهم مترتبة بالمرحلة الدراسية ثم اسم الطالب، مع إمكانية الفلترة اختيارياً عن طريق `?gradeLevelEnum=Grade12`.
- **Used By:** Frontend (Admin Dashboard).
- **Authentication:** Required (Admin Role).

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
    },
    {
      "id": "01a21912-9c55-7456-8e21-987654321def",
      "name": "Sara Ali",
      "studentCode": "STU-26-1934",
      "classroomId": "01a2190f-2225-7c77-b2ea-5aeae7fe14ed",
      "classroomName": "A/1"
    }
  ],
  "errors": null
}
```

#### Get Student

- **Endpoint:** `GET /api/students/{id}`
- **Description:** استرجاع بيانات طالب معين واسم فصله عن طريق الـ `id`.
- **Used By:** Frontend (Admin Dashboard).
- **Authentication:** Required (Admin Role).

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

- **Endpoint:** `PUT /api/students/{id}`
- **Description:** تعديل اسم الطالب أو نقله لفصل تاني عن طريق الـ `id` مع التأكد من وجود الطالب والفصل الجديد في الداتابيز.
- **Used By:** Frontend (Admin Dashboard).
- **Authentication:** Required (Admin Role).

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

- **Endpoint:** `DELETE /api/students/{id}`
- **Description:** حذف طالب معين عن طريق الـ `id` مع التأكد من وجوده.
- **Used By:** Frontend (Admin Dashboard).
- **Authentication:** Required (Admin Role).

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

#### Subjects

##### Create Subject

- **Endpoint:** `POST /api/subjects`
- **Description:** إضافة مادة دراسية جديدة عن طريق الاسم والوصف والمرحلة الدراسية والترم، مع منع تكرار نفس اسم المادة لنفس المرحلة والترم.
- **Used By:** Frontend (Admin Dashboard).
- **Authentication:** Required (Admin Role).

**Request:**

```json
{
  "name": "History",
  "description": "World History and Historical Events",
  "gradeLevelEnum": "Grade12",
  "termEnum": "<TermEnum value>"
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
    "termEnum": "<TermEnum value>"
  },
  "errors": null
}
```

##### Create Subject With Lessons

- **Endpoint:** `POST /api/subjects/with-lessons`
- **Description:** إضافة مادة دراسية جديدة ورفع ملفات الدروس الخاصة بيها (PDF فقط) في نفس الطلب، مع منع تكرار اسم المادة لنفس المرحلة والترم، وحفظ الملفات وترتيب الدروس تلقائياً حسب ترتيب الرفع (في حالة حدوث خطأ يتم حذف الملفات المرفوعة تلقائياً).
- **Used By:** Frontend (Admin Dashboard).
- **Authentication:** Required (Admin Role).

**Request (`multipart/form-data` — Not JSON):**

> الريكوست ده بيتبعت كـ `FormData` (`multipart/form-data`) مش `application/json` عشان بيشيل ملفات Binary مع البيانات النصية.

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | String | Yes | اسم المادة الدراسية (بيتعمله Trim تلقائياً) |
| `description` | String | No | وصف المادة (لو مفيش وصف متبعتش الـ Key أصلاً أو سيبه فاضي، متبعتش كلمة `"null"`) |
| `gradeLevelEnum` | Enum | Yes | المرحلة الدراسية (مثال: `Grade12`) |
| `termEnum` | Enum | Yes | الترم الدراسي (مثال: `FirstTerm`) |
| `files` | File[] (`.pdf`) | Yes | ملف أو أكتر بصيغة PDF فقط (لازم يكون حجمه أكبر من 0) — لرفع أكتر من ملف، ابعت كل ملف بـ Key اسمه `files` |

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



#### Get Subjects

- **Endpoint:** `GET /api/subjects`
- **Description:** استرجاع كل المواد الدراسية مترتبة بالمرحلة الدراسية ثم الترم ثم اسم المادة، مع إمكانية الفلترة اختيارياً عن طريق `gradeLevelEnum` و `termEnum`.
- **Used By:** Frontend (Admin Dashboard).
- **Authentication:** Required (Admin Role).

**Query Parameters:**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `gradeLevelEnum` | Enum | No | فلترة المواد حسب المرحلة الدراسية |
| `termEnum` | Enum | No | فلترة المواد حسب الترم |

**Example:**

`GET /api/subjects?gradeLevelEnum=Grade12&termEnum=<TermEnum value>`

**Response:**

```json
{
  "isSuccess": true,
  "message": "Subjects Retrieved Successfully",
  "data": [
    {
      "id": "01a21920-2225-7c77-b2ea-5aeae7fe14ed",
      "name": "History",
      "description": "World History and Historical Events",
      "gradeLevelEnum": "Grade12",
      "termEnum": "<TermEnum value>"
    },
    {
      "id": "01a21920-5fab-70bb-a480-0483c9b3d2ed",
      "name": "Mathematics",
      "description": "Advanced Mathematics",
      "gradeLevelEnum": "Grade12",
      "termEnum": "<TermEnum value>"
    }
  ],
  "errors": null
}
```

#### Get Subject

- **Endpoint:** `GET /api/subjects/{id}`
- **Description:** استرجاع بيانات مادة دراسية معينة ومعاها قائمة الدروس التابعة ليها مترتبة حسب `orderIndex` عن طريق الـ `id`.
- **Used By:** Frontend (Admin Dashboard).
- **Authentication:** Required (Admin Role).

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
      },
      {
        "id": "01a232d6-c7a8-7e97-918d-b520fe5a182d",
        "title": "LEC.#2",
        "orderIndex": 2,
        "lessonStatusEnum": "Uploaded",
        "fileUrl": "lessons/01a232d6-c7a6-75df-8cd0-eedff1636d6c.pdf"
      }
    ]
  },
  "errors": null
}
```

#### Update Subject

- **Endpoint:** `PUT /api/subjects/{id}`
- **Description:** تعديل اسم المادة أو وصفها أو المرحلة الدراسية أو الترم عن طريق الـ `id`، مع التأكد من عدم وجود مادة تانية بنفس الاسم في نفس المرحلة والترم.
- **Used By:** Frontend (Admin Dashboard).
- **Authentication:** Required (Admin Role).

**Request:**

```json
{
  "name": "Modern History",
  "description": "Updated History Description",
  "gradeLevelEnum": "Grade12",
  "termEnum": "<TermEnum value>"
}
```

**Response:**

```json
{
  "isSuccess": true,
  "message": "Subject Updated Successfully",
  "data": {
    "id": "01a21920-2225-7c77-b2ea-5aeae7fe14ed",
    "name": "Modern History",
    "description": "Updated History Description",
    "gradeLevelEnum": "Grade12",
    "termEnum": "<TermEnum value>"
  },
  "errors": null
}
```

#### Delete Subject

- **Endpoint:** `DELETE /api/subjects/{id}`
- **Description:** حذف مادة دراسية معينة عن طريق الـ `id`، مع رفض الحذف لو المادة مرتبطة بأي Lessons.
- **Used By:** Frontend (Admin Dashboard).
- **Authentication:** Required (Admin Role).

**Response:**

```json
{
  "isSuccess": true,
  "message": "Subject Removed Successfully",
  "data": null,
  "errors": null
}
```

---

# 2. Python AI Service

APIs provided by the Python team will be documented here.

---

# 3. Real-time Communication

SignalR / WebSocket events between the Backend, Robot and Smartboard will be documented here.

---

**Note:** Every new API or Event should follow the same documentation style, including its purpose, consumer, input and output.
