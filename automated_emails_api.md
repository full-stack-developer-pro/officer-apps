# Automated Emails — Backend API Documentation

> Share this document directly with the backend developer.

---

## Base URL
```
https://sbg.ingenioushitech.com/api/automated-email
```

---

## 1. Get All Automated Email Templates

**Method:** `GET`  
**URL:** `/api/automated-email/getAll`  
**Auth:** Bearer Token required

### Response Example
```json
{
  "success": true,
  "message": "Automated emails retrieved successfully",
  "data": [
    {
      "_id": "6a3abc123def456789",
      "type": "lunch",
      "subject": "Lunch Break Reminder",
      "emailContent": "<p>Hi {officerName},</p><p>You haven't taken your lunch break yet.</p>",
      "officerNamePlaceholder": "{officerName}",
      "shiftHourTimings": [
        { "shiftHour": 8,  "sendBeforeEndShift": 2 },
        { "shiftHour": 9,  "sendBeforeEndShift": 3 },
        { "shiftHour": 10, "sendBeforeEndShift": 4 },
        { "shiftHour": 11, "sendBeforeEndShift": 5 },
        { "shiftHour": 12, "sendBeforeEndShift": 6 }
      ],
      "createdAt": "2026-06-18T00:00:00.000Z",
      "updatedAt": "2026-06-18T00:00:00.000Z"
    },
    {
      "_id": "6a3abc123def456790",
      "type": "break",
      "subject": "Break Reminder",
      "emailContent": "<p>Hi {officerName},</p><p>You haven't taken your break yet.</p>",
      "officerNamePlaceholder": "{officerName}",
      "createdAt": "2026-06-18T00:00:00.000Z",
      "updatedAt": "2026-06-18T00:00:00.000Z"
    }
  ]
}
```

> [!IMPORTANT]
> The `data` array contains both types (`lunch` and `break`). Frontend filters by `type` field.

---

## 2. Add Automated Email Template

**Method:** `POST`  
**URL:** `/api/automated-email/add`  
**Auth:** Bearer Token required  
**Content-Type:** `application/json`

### Payload — Lunch Break Email
```json
{
  "type": "lunch",
  "subject": "Lunch Break Reminder",
  "emailContent": "<p>Hi {officerName},</p><p>This is a reminder that you haven't taken your lunch break yet.</p><p>Please take your break before your shift ends.</p><p>Regards,<br>Management</p>",
  "officerNamePlaceholder": "{officerName}",
  "shiftHourTimings": [
    { "shiftHour": 8,  "sendBeforeEndShift": 2 },
    { "shiftHour": 9,  "sendBeforeEndShift": 3 },
    { "shiftHour": 10, "sendBeforeEndShift": 4 },
    { "shiftHour": 11, "sendBeforeEndShift": 5 },
    { "shiftHour": 12, "sendBeforeEndShift": 6 }
  ]
}
```

### Payload — Break Email
```json
{
  "type": "break",
  "subject": "Break Reminder",
  "emailContent": "<p>Hi {officerName},</p><p>This is a friendly reminder that you haven't taken your break yet.</p><p>Please ensure you take your scheduled break.</p><p>Regards,<br>Management</p>",
  "officerNamePlaceholder": "{officerName}"
}
```

> [!NOTE]
> `shiftHourTimings` is **only required** for `type: "lunch"`.  
> For `type: "break"`, the backend handles the send time statically — do NOT include `shiftHourTimings`.

### Success Response
```json
{
  "success": true,
  "message": "Automated email added successfully",
  "data": {
    "_id": "6a3abc123def456789",
    "type": "lunch",
    "subject": "Lunch Break Reminder",
    "emailContent": "<p>Hi {officerName},</p>...",
    "officerNamePlaceholder": "{officerName}",
    "shiftHourTimings": [...],
    "createdAt": "2026-06-18T00:00:00.000Z",
    "updatedAt": "2026-06-18T00:00:00.000Z"
  }
}
```

---

## 3. Update Automated Email Template

**Method:** `PUT`  
**URL:** `/api/automated-email/update/:id`  
**Auth:** Bearer Token required  
**Content-Type:** `application/json`

### URL Example
```
PUT /api/automated-email/update/6a3abc123def456789
```

### Payload — Lunch Break Email
```json
{
  "type": "lunch",
  "subject": "Updated Lunch Break Reminder",
  "emailContent": "<p>Hi {officerName},</p><p>Updated reminder content here.</p>",
  "officerNamePlaceholder": "{officerName}",
  "shiftHourTimings": [
    { "shiftHour": 8,  "sendBeforeEndShift": 2 },
    { "shiftHour": 9,  "sendBeforeEndShift": 3 },
    { "shiftHour": 10, "sendBeforeEndShift": 4 },
    { "shiftHour": 11, "sendBeforeEndShift": 5 },
    { "shiftHour": 12, "sendBeforeEndShift": 6 }
  ]
}
```

### Payload — Break Email
```json
{
  "type": "break",
  "subject": "Updated Break Reminder",
  "emailContent": "<p>Hi {officerName},</p><p>Updated break reminder content.</p>",
  "officerNamePlaceholder": "{officerName}"
}
```

### Success Response
```json
{
  "success": true,
  "message": "Automated email updated successfully",
  "data": {
    "_id": "6a3abc123def456789",
    "type": "lunch",
    "subject": "Updated Lunch Break Reminder",
    "emailContent": "<p>Hi {officerName},</p>...",
    "officerNamePlaceholder": "{officerName}",
    "shiftHourTimings": [...],
    "updatedAt": "2026-06-18T12:00:00.000Z"
  }
}
```

---

## Database Schema (MongoDB)

```js
const AutomatedEmailSchema = new Schema({
  type: {
    type: String,
    enum: ["lunch", "break"],
    required: true,
    unique: true   // only one template per type
  },
  subject: {
    type: String,
    required: true
  },
  emailContent: {
    type: String,
    required: true   // stored as HTML string (from rich text editor)
  },
  officerNamePlaceholder: {
    type: String,
    default: "{officerName}"
  },
  // Only for type: "lunch"
  shiftHourTimings: [
    {
      shiftHour: { type: Number },           // 8, 9, 10, 11, 12
      sendBeforeEndShift: { type: Number }   // hours before shift ends to send email
    }
  ]
}, { timestamps: true });
```

---

## How Backend Should Send Emails

When sending automated emails, replace `{officerName}` in the `emailContent` with the officer's actual name:

```js
const finalContent = template.emailContent.replace(
  /{officerName}/g,
  officer.firstName + " " + officer.lastName
);
```

---

## Field Summary

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `type` | `string` | ✅ | `"lunch"` or `"break"` |
| `subject` | `string` | ✅ | Email subject line |
| `emailContent` | `string` | ✅ | HTML string from rich text editor |
| `officerNamePlaceholder` | `string` | ✅ | Always `"{officerName}"` |
| `shiftHourTimings` | `array` | ✅ (lunch only) | Array of `{ shiftHour, sendBeforeEndShift }` |
| `shiftHourTimings[].shiftHour` | `number` | ✅ (lunch only) | `8`, `9`, `10`, `11`, or `12` |
| `shiftHourTimings[].sendBeforeEndShift` | `number` | ✅ (lunch only) | Hours before shift end to send email |
